  window.canTestAxisWhatsApp = () => client?.supabaseUrl?.replace(/\/$/, '') === FUEL_PRODUCTION_URL && window.hasFuelPermission('manage_users');
  window.testAxisWhatsApp = async (documentData) => {
    if (!window.canTestAxisWhatsApp()) throw Error('Staging administrator required.');
    const {data, error} = await client.functions.invoke('whatsapp-document-test', {body:{...documentData,action:'send-record-test'}});
    if (error) {
      let detail;
      try { detail = await error.context.clone().json(); } catch {}
      if (Number(detail?.code) === 190) {
        throw Error('Meta rejected the staging access token (190). Renew the token before using Send.');
      }
      throw Error(detail?.error ? detail.error + (detail.code ? ' (' + detail.code + ')' : '') : 'WhatsApp test request failed.');
    }
    if (!data?.accepted) throw Error('Meta did not confirm acceptance.');
  };
