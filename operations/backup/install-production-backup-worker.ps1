$ErrorActionPreference = 'Stop'
$taskName = 'EKAxis Production Backup Request Worker'
$source = $PSScriptRoot
$folder = Join-Path $env:LOCALAPPDATA 'EKAxis-Production-Backup-Runner'
$config = Join-Path $folder 'request-worker.xml'
$launcher = Join-Path $folder 'run-production-request-worker.ps1'
$worker = Join-Path $source 'production-backup-worker.cjs'
$node = (Get-Command node.exe -CommandType Application).Source

Get-ScheduledTask -TaskName 'EKAxis Production Backup' -TaskPath '\' | Out-Null
if (-not (Test-Path -LiteralPath $worker -PathType Leaf)) {
    throw 'Production request worker source was not found.'
}
if (Get-ScheduledTask -TaskName $taskName -TaskPath '\' -ErrorAction SilentlyContinue) {
    throw 'The production request worker task already exists.'
}
if ((Test-Path -LiteralPath $config) -or (Test-Path -LiteralPath $launcher)) {
    throw 'Production request worker files already exist.'
}

$key = (Read-Host 'Paste the Production publishable key').Trim()
if ($key -cnotmatch '^sb_publishable_[A-Za-z0-9_-]+$') {
    throw 'Use the Production publishable key.'
}
$password = Read-Host 'Production backup worker password' -AsSecureString
if ($password.Length -eq 0) { throw 'The password is empty.' }

New-Item -ItemType Directory -Path $folder -Force | Out-Null
[pscustomobject]@{
    PublicKey = $key
    Credential = [pscredential]::new('ekaxis-backup-worker@example.com', $password)
    Node = $node
    Worker = $worker
} | Export-Clixml -LiteralPath $config

@'
$ErrorActionPreference = 'Stop'
$log = Join-Path $PSScriptRoot 'request-worker.log'
try {
    $config = Import-Clixml -LiteralPath (Join-Path $PSScriptRoot 'request-worker.xml')
    $env:EKAXIS_PRODUCTION_ANON_KEY = $config.PublicKey
    $env:EKAXIS_BACKUP_WORKER_EMAIL = $config.Credential.UserName
    $OutputEncoding = [System.Text.UTF8Encoding]::new($false)
    Add-Content -LiteralPath $log -Value ("START " + (Get-Date -Format o))
    $ErrorActionPreference = 'Continue'
    $config.Credential.GetNetworkCredential().Password |
        & $config.Node $config.Worker 2>&1 |
        ForEach-Object { Add-Content -LiteralPath $log -Value ([string]$_) }
    $result = $LASTEXITCODE
    exit $result
} catch {
    Add-Content -LiteralPath $log -Value ("FAILED: " + $_.Exception.Message)
    exit 1
}
'@ | Set-Content -LiteralPath $launcher -Encoding UTF8

$user = [Security.Principal.WindowsIdentity]::GetCurrent().Name
$action = New-ScheduledTaskAction -Execute (Join-Path $PSHOME 'powershell.exe') `
    -Argument ('-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "{0}"' -f $launcher)
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $user
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) `
    -MultipleInstances IgnoreNew -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)

try {
    Register-ScheduledTask -TaskName $taskName -TaskPath '\' -Action $action `
        -Trigger $trigger -Principal $principal -Settings $settings | Out-Null
} catch {
    Remove-Item -LiteralPath $config, $launcher -Force
    throw
}
Start-ScheduledTask -TaskName $taskName -TaskPath '\'
Write-Host 'Production request worker registered and start requested.'
