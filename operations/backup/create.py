#!/usr/bin/env python3
"""Create an encrypted backup of the EK Axis Supabase project."""
import argparse
from datetime import datetime, timezone
import json
import os
import re
from pathlib import Path
import shutil
import subprocess
import tempfile
from types import SimpleNamespace
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import HTTPRedirectHandler, Request, build_opener

from bundle import digest, seal


PROJECT = "lfmuxtnurxaanixxflwc"
PRODUCTION_PROJECT = "mykwxfifrjohhjhomegf"
DATABASE = (
    "host=aws-0-ap-northeast-2.pooler.supabase.com port=5432 "
    f"user=postgres.{PROJECT} dbname=postgres sslmode=require"
)
API = f"https://{PROJECT}.supabase.co"
STORAGE_QUERY = """
SELECT jsonb_build_object(
  'buckets', COALESCE((SELECT jsonb_agg(to_jsonb(b) ORDER BY b.id)
                       FROM storage.buckets b), '[]'::jsonb),
  'objects', COALESCE((SELECT jsonb_agg(to_jsonb(o) ORDER BY o.bucket_id,o.name)
                       FROM storage.objects o), '[]'::jsonb)
)
"""


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def storage_inventory(database, read_only=False):
    query = f"BEGIN READ ONLY; {STORAGE_QUERY}; ROLLBACK;" if read_only else STORAGE_QUERY
    result = subprocess.check_output(
        ["psql", "-X", "-qAt", "-w", "-v", "ON_ERROR_STOP=1", "-d", database,
         "-c", query], encoding="utf-8",
        env={**os.environ, "PGCLIENTENCODING": "UTF8"},
    )
    return json.loads(result)


def storage_headers(key):
    if re.fullmatch(r"sb_secret_[A-Za-z0-9_-]+", key):
        return {"apikey": key}
    if re.fullmatch(r"[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+){2}", key):
        return {"apikey": key, "Authorization": f"Bearer {key}"}
    raise ValueError("Invalid storage key format. Copy exactly one key.")


def collect_objects(directory, storage, headers, api):
    opener = build_opener(NoRedirect())
    objects = []
    for index, item in enumerate(storage["objects"]):
        name = item["name"]
        if name.split("/")[-1] == ".emptyFolderPlaceholder":
            continue
        bucket = quote(item["bucket_id"], safe="")
        object_name = "/".join(quote(part, safe="") for part in name.split("/"))
        request = Request(
            f"{api}/storage/v1/object/authenticated/{bucket}/{object_name}",
            headers=headers,
        )
        relative = f"objects/{index:08d}"
        path = directory / relative
        try:
            with opener.open(request, timeout=60) as response, path.open("xb") as output:
                shutil.copyfileobj(response, output)
        except HTTPError as error:
            raise RuntimeError(f"Storage download {index} failed (HTTP {error.code}).") from None
        except (URLError, ValueError, OSError):
            raise RuntimeError(f"Storage download {index} could not be completed.") from None
        size = path.stat().st_size
        expected_size = (item.get("metadata") or {}).get("size")
        if expected_size is not None and size != int(expected_size):
            raise ValueError(f"Downloaded size differs for object {index}")
        objects.append({
            "bucket": item["bucket_id"], "name": name, "file": relative,
            "size": size, "sha256": digest(path),
        })
    return objects


def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--recipient", required=True, type=Path)
    parser.add_argument("--repo", required=True, type=Path)
    parser.add_argument("--production-pooler")
    args = parser.parse_args()
    production = args.production_pooler is not None
    project, database, api = PROJECT, DATABASE, API
    environment = "production" if production else "staging"
    if production:
        host = args.production_pooler
        if not re.fullmatch(r"[a-z0-9-]+\.pooler\.supabase\.com", host):
            parser.error("Enter only the production Session pooler hostname.")
        project = PRODUCTION_PROJECT
        database = (
            f"host={host} port=5432 user=postgres.{project} dbname=postgres "
            "sslmode=require"
        )
        api = f"https://{project}.supabase.co"
    destination = args.destination.resolve()
    recipient = args.recipient.resolve(strict=True)
    key_name = f"EKAXIS_{environment.upper()}_STORAGE_KEY"
    key = os.environ.get(key_name, "").strip()
    if not key:
        parser.error(f"Set {key_name} for the {environment} project.")
    try:
        headers = storage_headers(key)
    except ValueError as error:
        parser.error(str(error))
    if destination.exists():
        parser.error("The destination already exists.")

    git = ["git", "-C", str(args.repo.resolve(strict=True))]
    revision = subprocess.check_output([*git, "rev-parse", "HEAD"], text=True).strip()
    started = datetime.now(timezone.utc).isoformat()
    with tempfile.TemporaryDirectory(dir=None if production else destination.parent) as temp:
        directory = Path(temp)
        (directory / "objects").mkdir()
        before = storage_inventory(database, read_only=production)
        database_dump = directory / "database.dump"
        subprocess.run(
            ["pg_dump", "-w", "--format=custom", "--dbname", database,
             "--file", database_dump], check=True,
        )
        subprocess.run(
            ["pg_restore", "--list", database_dump], check=True, stdout=subprocess.DEVNULL,
        )
        objects = collect_objects(directory, before, headers, api)
        if before != storage_inventory(database, read_only=production):
            raise RuntimeError("Storage changed during export. Retry the backup.")
        source = directory / "source.bundle"
        subprocess.run([*git, "bundle", "create", source, "HEAD"], check=True)
        refs = subprocess.check_output(
            ["git", "bundle", "list-heads", source], text=True,
        ).splitlines()
        if f"{revision} HEAD" not in refs:
            raise RuntimeError("Git HEAD changed during export. Retry the backup.")
        write_json(directory / "files.json", {
            "buckets": before["buckets"], "objects": objects,
            "storage_metadata": before["objects"],
        })
        write_json(directory / "inventory.json", {
            "project": project, "git_commit": revision, "started_at": started,
            "finished_at": datetime.now(timezone.utc).isoformat(),
            "object_count": len(objects),
        })
        seal(SimpleNamespace(source=directory, destination=destination, recipient=recipient))
    print(f"Encrypted {environment} backup created: {destination}")


if __name__ == "__main__":
    main()
