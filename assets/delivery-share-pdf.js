(() => {
  const dialog = document.createElement('dialog');
  dialog.id = 'axisDeliveryShare';
  dialog.dataset.workspaceGenerated = '';
  dialog.setAttribute('aria-labelledby', 'axisShareTitle');
  const icon = (paths, attributes = '') => `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" ${attributes}>${paths}</svg>`;
  const emailIcon = icon('<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3 6 9 7 9-7"/>');
  const whatsAppIcon = icon('<path d="M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.7-4.5A9 9 0 1 1 21 11.5M8 7c0 5 4 9 8 9l1-3-3-1-1 1-3-3 1-1-1-3z"/>');
  const viewIcon = icon('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>');
  const downloadIcon = icon('<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>');
  const metaIcon = icon('<path d="M2 16c0-5 2-10 5-10 3.5 0 6 12 11 12 2.5 0 4-2 4-5s-2-7-5-7c-4 0-6.5 12-11 12-2.5 0-4-1-4-2Z"/>');
  const deviceShareIcon = icon('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>');
  dialog.innerHTML = `<form>
    <header class="axis-share-title"><div class="axis-share-heading"><span class="axis-share-heading-icon">${deviceShareIcon}</span><h2 id="axisShareTitle">Share File</h2></div><button type="button" data-close aria-label="Close">×</button></header>
    <div class="axis-share-channels" role="group" aria-label="Sharing channel"><button type="button" data-channel="email" aria-pressed="true"><span class="axis-share-channel-icon">${emailIcon}</span> Email</button><button type="button" data-channel="whatsapp" aria-pressed="false"><span class="axis-share-channel-icon">${whatsAppIcon}</span>WhatsApp</button></div>
    <div class="axis-share-fields">
    <h3 data-share-channel-title></h3>
    <div class="axis-share-formats" role="group" aria-label="File format">
      <button type="button" data-format="pdf" aria-pressed="true"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 2h9l5 5v15H5z M14 2v6h5 M8 12h8 M8 16h7"/></svg></span>PDF</button>
      <button type="button" data-format="xlsx" aria-pressed="false"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 2h9l5 5v15H5z M14 2v6h5 M8 11h8v7H8z M8 14h8 M12 11v7"/></svg></span>Excel</button>
      <button type="button" data-format="docx" aria-pressed="false"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 2h9l5 5v15H5z M14 2v6h5 M8 12l2 6 2-4 2 4 2-6"/></svg></span>Word</button>
    </div>
    <strong data-mobile-filename hidden></strong>
    <label data-recipient>Recipient email<input type="email" name="recipient" autocomplete="email" required></label>
    <label data-whatsapp-recipient hidden><span data-phone-label>Customer WhatsApp number</span><input type="tel" name="whatsappRecipient" autocomplete="tel" placeholder="+968 XXXXXXXX" required disabled></label>
    <label>Message<textarea name="message" rows="4" placeholder="Type a message..." required></textarea></label>
    <span class="axis-share-file-label">File</span>
    <div class="axis-share-file"><span class="axis-share-pdf-mark" aria-hidden="true">PDF</span><div><strong data-filename></strong><small data-size></small></div></div>
    <p data-description></p>
    <div class="axis-share-mobile-file-actions" hidden>
      <button type="button" data-preview aria-expanded="false">${viewIcon} View</button>
      <a data-mobile-download download aria-disabled="true">${downloadIcon} Download</a>
    </div>
    <p data-whatsapp-official hidden>Automatic sending from the company number is not active.</p>
    <button type="button" data-copy-message hidden>Copy WhatsApp Message</button>
    <p data-status role="status"></p>
    </div>
    <footer><button type="button" class="ek-axis-cancel" data-close>Cancel</button><button type="button" data-open-whatsapp hidden><span aria-hidden="true">${deviceShareIcon}</span> <span data-chat-label>Open WhatsApp</span></button><button type="submit"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18v14H3zM3 6l9 7 9-7" data-email-icon/><path d="M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.7-4.5A9 9 0 1 1 21 11.5M8 7c0 5 4 9 8 9l1-3-3-1-1 1-3-3 1-1-1-3z" data-whatsapp-icon hidden/></svg><span data-meta-icon aria-hidden="true" hidden>${metaIcon}</span><span data-send-label>Send Email</span></button><button type="button" data-open-whatsapp-web hidden>${whatsAppIcon}<span>WhatsApp Web</span></button></footer>
  </form><section class="axis-share-preview" hidden aria-label="PDF preview"><div class="axis-share-tools"><button type="button" data-back aria-label="Back to sharing">‹</button><button type="button" data-page="-1" aria-label="Previous page">‹</button><span data-page-count>1 / 1</span><button type="button" data-page="1" aria-label="Next page">›</button><button type="button" data-zoom="-25" aria-label="Zoom out">−</button><output>100%</output><button type="button" data-fit aria-label="Fit page">Fit Page</button><button type="button" data-zoom="25" aria-label="Zoom in">+</button><button type="button" data-expand aria-label="Expand preview" aria-pressed="false">⛶</button></div><div class="axis-share-paper"><img alt="PDF preview"></div><a download><span class="axis-share-download-icon" aria-hidden="true">${downloadIcon}</span><span class="axis-share-download-arrow" aria-hidden="true">↓ </span><span data-preview-download-label>Download PDF</span></a></section>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const form = find('form');
  const input = form.elements.recipient;
  const phone = form.elements.whatsappRecipient;
  const message = form.elements.message;
  const drafts = {};
  const gmailClientId = document.querySelector('meta[name="axis-gmail-client-id"]')?.content.trim();
  const gmailScope = 'https://www.googleapis.com/auth/gmail.compose';

  if (gmailClientId) {
    const gmailScript = document.createElement('script');
    gmailScript.src = 'https://accounts.google.com/gsi/client';
    gmailScript.async = true;
    document.head.append(gmailScript);
  }
  function subject() {
    return (record.kind === 'fuel' ? 'Fuel Record' : 'Delivery Record') + ' | ' + getReference(record);
  }
  function defaultMessage(email) {
    const label = record.kind === 'fuel' ? 'fuel record' : 'delivery record';
    const sentence = 'Please find attached ' + label + ' ' + getReference(record) + ' for your reference.';
    return email ? ['Dear Customer,', sentence, 'Kind regards,\n' + company[0]].join('\n\n')
      : ['Hello, ' + sentence + ' Thank you.', company[0]].join('\n');
  }
  const preview = find('.axis-share-preview');
  const mobile = matchMedia('(max-width:767px), (max-width:1024px) and (pointer:coarse)');
  const paper = find('.axis-share-paper');
  let channel, file, url, record, nav, navMarker, zoom;
  let images = [], pageIndex = 0;

  function showPage(index) {
    pageIndex = Math.max(0, Math.min(index, images.length - 1));
    find('[data-page-count]').textContent = (pageIndex + 1) + ' / ' + images.length;
    find('[data-page="-1"]').disabled = pageIndex === 0;
    find('[data-page="1"]').disabled = pageIndex === images.length - 1;
    preview.querySelector('img').src = images[pageIndex];
    paper.scrollTop = paper.scrollLeft = 0;
  }

  function restoreNavigation() {
    if (navMarker?.isConnected) navMarker.replaceWith(nav);
    nav = navMarker = null;
  }
  function syncNavigation() {
    if (!dialog.open || !mobile.matches) {
      restoreNavigation();
    } else if (!nav) {
      nav = document.getElementById('axisMobileNav');
      if (!nav) return;
      navMarker = document.createComment('Mobile navigation position');
      nav.before(navMarker);
      dialog.append(nav);
    }
  }
  const mobileFileActions = find('.axis-share-mobile-file-actions');
  let pdfFile, format = 'pdf', officeUrl, previewBrand;
  let pdfImages = [];
  const formatNames = {pdf: 'PDF', xlsx: 'Excel', docx: 'Word'};
  const formats = {
    pdf: 'application/pdf',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  };
  function syncShareLayout() {
    find('[data-phone-label]').textContent = mobile.matches ? 'Recipient' : 'Customer WhatsApp number (Send Meta / WhatsApp Web)';
    find('[data-mobile-filename]').hidden = !mobile.matches;
    find('[data-chat-label]').textContent = 'Share File';
    setZoom(zoom ?? 100);
    if (pdfFile) updatePreview();
    if (channel) updateShareActions();
    mobileFileActions.hidden = !mobile.matches;
    syncNavigation();
  }
  mobile.addEventListener('change', syncShareLayout);
  const androidShare = window.Capacitor?.getPlatform() === 'android' &&
    window.Capacitor.isPluginAvailable('Share') && window.Capacitor.isPluginAvailable('Filesystem');

  syncShareLayout();

  function showPreview(show) {
    dialog.classList.toggle('axis-preview-open', show);
    find('[data-preview]').setAttribute('aria-expanded', String(show));
    if (!show) {
      dialog.classList.remove('axis-preview-expanded');
      find('[data-expand]').setAttribute('aria-pressed', 'false');
    }
  }

  function setZoom(value) {
    zoom = Math.max(75, Math.min(200, value));
    paper.style.setProperty('--axis-pdf-zoom', zoom + '%');
    paper.style.setProperty('--axis-pdf-scale', zoom / 100);
    find('[data-fit]').textContent = zoom === 100 ? 'Fit Page' : zoom + '%';
    find('output').textContent = zoom + '%';
  }

  function select(next) {
    if (channel) drafts[channel] = message.value;
    channel = next;
    dialog.dataset.shareChannel = channel;
    const email = channel === 'email';
    find('[data-share-channel-title]').textContent = email ? 'Email' : 'WhatsApp';
    message.value = drafts[channel] ?? defaultMessage(email);
    for (const button of dialog.querySelectorAll('[data-channel]')) {
      button.setAttribute('aria-pressed', String(button.dataset.channel === channel));
    }
    find('[data-whatsapp-recipient]').hidden = email;
    phone.disabled = email;
    find('[data-open-whatsapp]').hidden = email;

    updateShareActions();
    if (!email && window.refreshAxisWhatsApp) {
      void window.refreshAxisWhatsApp().then(() => {
        if (!dialog.open || channel !== 'whatsapp') return;
        updateShareActions();
      });
    }
    find('[data-status]').textContent = email
      ? emailInstructions()
      : mobile.matches ? 'If WhatsApp leaves out the message, use Copy WhatsApp Message before sharing the file, then paste it in WhatsApp.'
      : 'For manual sending, download the file, open WhatsApp and attach it to the prepared message.';
  }

  function canShareFiles(files) {
    return androidShare || Boolean(navigator.share && navigator.canShare?.({files}));
  }

  async function shareFile({files, title, text}) {
    if (!androidShare) return navigator.share({files, title, text});

    const { Filesystem, Share } = window.Capacitor.Plugins;
    const file = files[0];
    const name = file.name.replace(/[^a-z0-9_. -]/gi, '_');
    const path = 'shares/' + crypto.randomUUID() + '/' + name;
    const encoded = encodeMime(new Uint8Array(await file.arrayBuffer())).replace(/[\r\n]/g, '');
    const { uri } = await Filesystem.writeFile({path, data:encoded, directory:'CACHE', recursive:true});
    await Share.share({files:[uri], title, text});
  }

  function usePhoneEmailShare() {
    return androidShare || (mobile.matches && !gmailClientId);
  }

  function emailInstructions() {
    return usePhoneEmailShare()
      ? 'Choose Gmail from the share menu, then enter the recipient.'
      : 'Create a draft in Gmail with the file attached.';
  }

  function updateShareActions() {
    const email = channel === 'email';
    const direct = !email && window.canTestAxisWhatsApp?.();
    phone.required = Boolean(direct);
    find('[data-whatsapp-official]').hidden = email || Boolean(direct);
    const desktopWhatsApp = !email && !mobile.matches && !androidShare;
    find('[data-open-whatsapp-web]').hidden = !desktopWhatsApp;
    find('[data-copy-message]').hidden = email;
    const shareOnPhone = email && usePhoneEmailShare();
    find('[data-recipient]').hidden = !email || shareOnPhone;
    input.disabled = !email || shareOnPhone;
    find('[data-send-label]').textContent = email
      ? (shareOnPhone ? 'Share File' : 'Create Gmail Draft')
      : direct ? (desktopWhatsApp ? 'Send Meta' : 'Send') : 'Share';
    find('[data-email-icon]').toggleAttribute('hidden', !email);
    find('[data-whatsapp-icon]').toggleAttribute('hidden', email || Boolean(direct));
    find('[data-meta-icon]').hidden = !direct;
    find('[type="submit"] > svg').toggleAttribute('hidden', Boolean(direct));
    find('[type="submit"]').disabled = !file;
  }

  function updatePreview() {
    images = mobile.matches || format === 'pdf' ? pdfImages : draw(record, previewBrand, format);
    const name = formatNames[format];
    find('[data-preview-download-label]').textContent = mobile.matches && format !== 'pdf' ? 'Download' : 'Download ' + name;
    const label = (mobile.matches && format !== 'pdf' ? 'Record' : name) + ' preview';
    preview.setAttribute('aria-label', label);
    preview.querySelector('img').alt = label;
    showPage(0);
  }

  function selectFormat(next) {
    if (!pdfFile) return;
    const status = find('[data-status]');
    try {
      const selected = next === 'pdf' ? pdfFile : createOfficeFile(next, record, pdfFile.name.slice(0, -4));
      if (officeUrl) URL.revokeObjectURL(officeUrl);
      officeUrl = next === 'pdf' ? null : URL.createObjectURL(selected);
      file = selected;
      format = next;
      const link = find('[data-mobile-download]');
      link.href = officeUrl || url;
      link.download = selected.name;
      const previewLink = preview.querySelector('a');
      previewLink.href = link.href;
      previewLink.download = link.download;
      const label = formatNames[next];
      find('[data-filename]').textContent = selected.name;
      find('[data-size]').textContent = label + ' · ' + Math.ceil(selected.size / 1024) + ' KB';
      find('.axis-share-pdf-mark').textContent = {pdf: 'PDF', xlsx: 'XLSX', docx: 'DOCX'}[next];
      find('.axis-share-pdf-mark').dataset.fileFormat = next;
      if (!mobile.matches) {
        setZoom(100);
        updatePreview();
      } else {
        find('[data-preview-download-label]').textContent = next === 'pdf' ? 'Download PDF' : 'Download';
      }
      find('[data-mobile-filename]').textContent = selected.name;
      dialog.querySelectorAll('[data-format]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.format === next));
      });
      status.textContent = '';
      updateShareActions();
    } catch {
      status.textContent = 'This file format could not be prepared.';
    }
  }

  function createOfficeFile(extension, data, name) {
    const fuel = data.kind === 'fuel';
    const title = fuel ? 'Fuel Record' : 'Delivery Record';
    const reference = getReference(data);
    const subtitle = fuel ? 'Vehicle, trip, documents and fuel purchase' : 'Delivery details and proof of receipt';
    const status = [fuel ? (data.refueled ? 'REFUELED' : 'NO REFUELING') : data.status, data.date].filter(Boolean).join('  |  ');
    const sections = [];
    recordContent(data,
      (label, pairs) => sections.push({label, pairs}),
      (label, headers, entries) => sections.push({label, headers, entries}),
      (notes, total) => sections.push({notes, total}));
    const xml = value => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'}[char]));
    const value = input => String(input ?? '').trim() || '—';
    const ns = 'http://schemas.openxmlformats.org/';
    const rel = ns + 'officeDocument/2006/relationships';
    const pack = ns + 'package/2006/relationships';
    const relationships = entries => `<Relationships xmlns="${pack}">${entries.map(([id,type,target]) => `<Relationship Id="${id}" Type="${rel}/${type}" Target="${target}"/>`).join('')}</Relationships>`;
    const zip = XLSX.CFB.utils.cfb_new();
    function add(path, content) {
      XLSX.CFB.utils.cfb_add(zip, path, typeof content === 'string' ? new TextEncoder().encode(content) : content);
    }
    function contentTypes(parts) {
      add('[Content_Types].xml', `<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/>${parts.map(([path,type]) => `<Override PartName="/${path}" ContentType="application/vnd.openxmlformats-${type === 'drawing' ? 'officedocument.drawing' : 'officedocument.'+type}+xml"/>`).join('')}</Types>`);
    }
    const drawing = ns + 'drawingml/2006/';
    const picture = `<pic:pic xmlns:pic="${drawing}picture"><pic:nvPicPr><pic:cNvPr id="0" name="EK Axis"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="2260600" cy="457200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>`;
    const signatures = ['Prepared By', 'Received By'];
    if (extension === 'docx') {
      const w = ns + 'wordprocessingml/2006/main';
      const wp = drawing + 'wordprocessingDrawing';
      const wrap = (tag, inner) => `<w:${tag} xmlns:w="${w}" xmlns:r="${rel}" xmlns:a="${drawing}main" xmlns:wp="${wp}">${inner}</w:${tag}>`;
      const run = (text, size, color, bold) => `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>${bold ? '<w:b/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${size}"/></w:rPr>${String(text).split(/\r?\n/).map(line => `<w:t xml:space="preserve">${xml(line)}</w:t>`).join('<w:br/>')}</w:r>`;
      const p = (text, {size=20,color='182C3B',bold=false,align='left',after=85,rule='',ruleSide='bottom',ruleSize=4,before=0,fill='',keep=false} = {}) => `<w:p><w:pPr>${keep ? '<w:keepNext/>' : ''}${rule ? `<w:pBdr><w:${ruleSide} w:val="single" w:sz="${ruleSize}" w:space="3" w:color="${rule}"/></w:pBdr>` : ''}${fill ? `<w:shd w:fill="${fill}"/>` : ''}<w:spacing w:before="${before}" w:after="${after}"/><w:jc w:val="${align}"/></w:pPr>${run(text,size,color,bold)}</w:p>`;
      const table = (rows, widths, {repeatHeader=false, striped=false} = {}) => `<w:tbl><w:tblPr><w:tblW w:w="10380" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(width => `<w:gridCol w:w="${width}"/>`).join('')}</w:tblGrid>${rows.map((row,i) => `<w:tr><w:trPr>${repeatHeader && !i ? '<w:tblHeader/>' : ''}</w:trPr>${row.map((cell,j) => `<w:tc><w:tcPr><w:tcW w:w="${widths[j]}" w:type="dxa"/>${striped ? `<w:shd w:fill="${!i ? 'E5EEF3' : i % 2 ? 'F5F8FA' : 'FFFFFF'}"/>` : ''}</w:tcPr>${cell || '<w:p/>'}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`;
      const logo = `<w:p><w:r><w:drawing><wp:inline><wp:extent cx="2260600" cy="457200"/><wp:docPr id="1" name="EK Axis logo"/><a:graphic><a:graphicData uri="${drawing}picture">${picture}</a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
      const header = table([[logo + p('Business Management Platform',{size:18,after:0}),company.map((line,i) => p(line,{size:18,bold:!i,align:'right',after:0})).join('')]], [5190,5190]) + p('',{size:8,rule:'00A9C2',ruleSize:12,after:150,keep:true});
      const footer = '<w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="4" w:space="5" w:color="D7E4EB"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="10380"/></w:tabs><w:spacing w:before="0" w:after="0"/></w:pPr>' +
        run('EK Axis  |  ' + title,18,'496170',false) + '<w:r><w:tab/></w:r>' +
        '<w:fldSimple w:instr="PAGE"/>' + run(' / ',18,'496170',false) + '<w:fldSimple w:instr="NUMPAGES"/></w:p>';
      let body = header + table([[p(title,{size:48,bold:true,after:25}) + p(subtitle),p('REFERENCE NO.',{size:16,bold:true,fill:'E9F2F6',after:0}) + p(reference,{size:26,bold:true,fill:'E9F2F6',after:0})]], [7460,2920]);
      body += p('',{size:2,after:180,keep:true});
      body += p(status,{bold:true,fill:'E8F6F7',color:'006575',after:150});
      // Reserve space for the header, footer, signatures and fixed page margins.
      const estimatedHeight = sections.reduce((height, section) => {
        if (section.pairs) {
          for (let i = 0; i < section.pairs.length; i += 2) {
            const lengths = section.pairs.slice(i, i + 2).map(([, input]) => printedLines(input, 42));
            height += 18 + 13 * Math.max(...lengths);
          }
          return height + 25;
        }
        if (section.headers) {
          const characters = section.headers.length === 4 ? 23 : 41;
          return height + 25 + [section.headers, ...section.entries].reduce(
            (total, row) => total + 8 + 13 * Math.max(...row.map(input => printedLines(input, characters))), 0);
        }
        return height + 25 + 13 * printedLines(section.notes, 75);
      }, 295);
      const extraSpace = Math.max(0, 748 - estimatedHeight);
      const sectionGap = Math.floor(Math.min(46, extraSpace / (sections.length + 1)) * 20);
      for (const section of sections) {
        if (section.label) body += p(section.label,{size:25,bold:true,rule:'D7E4EB',keep:true,before:sectionGap});
        if (section.pairs) {
          const rows = [];
          for (let i = 0; i < section.pairs.length; i += 2) {
            const pair = section.pairs.slice(i,i+2).map(([key,input]) => p(key,{size:16,bold:true,color:'496170',after:12}) + p(value(input)));
            rows.push([pair[0],pair[1]]);
          }
          body += table(rows,[5190,5190]);
        } else if (section.headers) {
          const widths = section.headers.length === 4 ? [3340,2340,2340,2360] : [4400,5980];
          body += table([section.headers.map(h => p(h,{bold:true})), ...section.entries.map(row => row.map(v => p(value(v))))],widths,{repeatHeader:true,striped:true});
        } else {
          body += p('Notes: ' + value(section.notes),{before:sectionGap}) + p('Invoice total: ' + section.total,{bold:true,align:'right'});
        }
      }
      body += p('',{before:sectionGap}) + table([signatures.map(label => p(label,{bold:true,keep:true}) + p('________________________') + p('Name / role: __________________',{size:16}))],[5190,5190]);
      body += '<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="520" w:right="763" w:bottom="720" w:left="763" w:header="450" w:footer="420" w:gutter="0"/></w:sectPr>';
      contentTypes([['word/document.xml','wordprocessingml.document.main'],['word/footer1.xml','wordprocessingml.footer']]);
      add('_rels/.rels',relationships([['rIdDocument','officeDocument','word/document.xml']]));
      add('word/document.xml',wrap('document','<w:body>'+body+'</w:body>'));
      add('word/_rels/document.xml.rels',relationships([['rIdLogo','image','media/logo.png'],['rIdFooter','footer','footer1.xml']]));
      add('word/footer1.xml',wrap('ftr',footer));
      add('word/media/logo.png',officeBrand);
    } else {
      const sheet = ns + 'spreadsheetml/2006/main';
      const xdr = drawing + 'spreadsheetDrawing';
      const rows = [], merges = [];
      const cell = (col,text,style=0) => ({col,text,style});
      function measure(col, input) {
        const shown = value(input);
        const match = /^(OMR )?(-?[\d,]+(?:\.\d+)?)( km| L| \/ L)?$/.exec(shown);
        if (!match || (!match[1] && !match[3] && typeof input !== 'number')) return cell(col,shown);
        const style = match[3] === ' / L' ? 11 : match[3] === ' km' ? 9 : match[3] === ' L' ? 10 : match[1] ? 8 : 0;
        return cell(col,Number(match[2].replace(/,/g,'')),style);
      }
      function row(cells,height=19) { rows.push({cells,height}); }
      function merged(col,end,text,style,height) {
        const index = rows.length + 1;
        row([cell(col,text,style)],height);
        merges.push(col + index + ':' + end + index);
      }
      const columns = ['A','B','C','D','E','F'];
      const divider = style => columns.map(col => cell(col,'',style));
      company.forEach((line,i) => row([
        ...(i === 3 ? [cell('A','Business Management Platform',2)] : []),
        cell('D',line,i === 0 ? 14 : 15)
      ],i === 0 ? 19 : 15));
      merges.push(...[1,2,3,4].map(i => 'D'+i+':F'+i));
      merges.push('A4:C4');
      row(divider(13),8);
      merged('A','F',title,3,34);
      row([cell('A',subtitle),cell('D','REFERENCE NO.  '+reference,4)],24);
      merges.push('A7:C7','D7:F7');
      row([],12);
      merged('A','F',status,4,23);
      const firstSectionRow = rows.length;
      for (const section of sections) {
        if (section.label) {
          merged('A','F',section.label,5,22);
          row(divider(16),4);
        }
        if (section.pairs) {
          for (let i=0;i<section.pairs.length;i+=2) {
            const [left,right] = section.pairs.slice(i,i+2);
            row([cell('A',left[0],2), ...(right ? [cell('D',right[0],2)] : [])],16);
            const index = rows.length+1;
            merges.push('A'+index+':C'+index,'D'+index+':F'+index);
            const height = Math.min(390, Math.max(22, 15 * Math.ceil(Math.max(value(left[1]).length,value(right?.[1]).length)/38)));
            row([measure('A',left[1]), ...(right ? [measure('D',right[1])] : [])],height);
          }
        } else if (section.headers) {
          const starts = section.headers.length === 4 ? ['A','C','D','E'] : ['A','C'];
          const spans = section.headers.length === 4 ? [['A','B'],['E','F']] : [['A','B'],['C','F']];
          [section.headers,...section.entries].forEach((entry,i) => {
            const index=rows.length+1;
            merges.push(...spans.map(([a,b])=>a+index+':'+b+index));
            row(entry.map((v,j)=>cell(starts[j],typeof v === 'number' ? v : value(v),i===0 ? 6 : i%2 ? 7 : 0)),Math.min(390,Math.max(22,15*Math.ceil(Math.max(...entry.map(v=>value(v).length))/26))));
          });
        } else {
          merged('A','F','Notes: '+value(section.notes),0,Math.min(390,Math.max(22,15*Math.ceil(value(section.notes).length/70))));
          merged('A','F','Invoice total: '+section.total,1,22);
        }
      }
      const signatureGapRow = rows.length;
      row([],12);
      row(signatures.map((label,i)=>cell(i ? 'D':'A',label,1)));
      row([cell('A','________________________'),cell('D','________________________')]);
      row([cell('A','Name / role: __________________',2),cell('D','Name / role: __________________',2)]);
      const printRows = rows.length;
      const stretchRows = rows.slice(firstSectionRow, signatureGapRow).filter(row => row.height >= 16);
      stretchRows.push(rows[signatureGapRow]);
      const freeHeight = Math.max(0, 720 - rows.reduce((sum, row) => sum + row.height, 0));
      const rowPadding = Math.min(18, Math.floor(freeHeight / stretchRows.length));
      for (const row of stretchRows) row.height += rowPadding;
      row(divider(16),8);
      merged('A','F','EK Axis  |  ' + title,12,18);
      const formats = [
        ['182C3B',11,false,0],['182C3B',11,true,0],['496170',9,true,0],['182C3B',24,true,0],
        ['006575',11,true,2],['182C3B',13,true,0],['182C3B',10,true,3],['182C3B',10,false,4],
        ...Array.from({length:4},()=>['182C3B',11,false,0]), ['496170',9,false,0], ['182C3B',11,false,0],
        ['182C3B',10,true,0], ['182C3B',9,false,0], ['182C3B',11,false,0]
      ];
      const fills=['E8F6F7','E5EEF3','F5F8FA'];
      const styleXml = `<styleSheet xmlns="${sheet}"><numFmts count="4">${['"OMR " #,##0.000','#,##0.00 "km"','#,##0.00 "L"','"OMR " #,##0.000 " / L"'].map((code,i)=>`<numFmt numFmtId="${164+i}" formatCode="${xml(code)}"/>`).join('')}</numFmts><fonts count="${formats.length}">${formats.map(([color,size,bold])=>`<font>${bold?'<b/>':''}<sz val="${size}"/><color rgb="FF${color}"/><name val="Arial"/></font>`).join('')}</fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fills.map(color=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${color}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFD7E4EB"/></bottom><diagonal/></border><border><left/><right/><top/><bottom style="medium"><color rgb="FF00A9C2"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${formats.length}">${formats.map(([, , ,fill],i)=>`<xf numFmtId="${i>=8 && i<=11 ? 156+i : 0}" applyNumberFormat="1" fontId="${i}" fillId="${fill}" borderId="${i===13 ? 2 : i===16 ? 1 : 0}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"${i===14 || i===15 ? ' horizontal="right"' : ''}/></xf>`).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
      const dataXml = rows.map(({cells,height},i)=>`<row r="${i+1}" ht="${height}" customHeight="1">${cells.map(({col,text,style})=>`<c r="${col}${i+1}" s="${style}" ${typeof text==='number'&&Number.isFinite(text)?`t="n"><v>${text}</v>`:`t="inlineStr"><is><t xml:space="preserve">${xml(text)}</t></is>`}</c>`).join('')}</row>`).join('');
      const worksheet = `<worksheet xmlns="${sheet}" xmlns:r="${rel}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><cols><col min="1" max="6" width="15" customWidth="1"/></cols><sheetData>${dataXml}</sheetData><mergeCells count="${merges.length}">${merges.map(ref=>`<mergeCell ref="${ref}"/>`).join('')}</mergeCells><printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.36" bottom="0.6" header="0.3" footer="0.25"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>${xml('&L&5&KD7E4EB' + '—'.repeat(100) + '\n&9&K496170EK Axis  |  ' + title + '&R\n&9&K496170&P / &N')}</oddFooter></headerFooter><drawing r:id="rIdDrawing"/></worksheet>`;
      const image = picture.replaceAll('pic:','xdr:').replace('id="0"','id="1"');
      const anchor = `<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>19050</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>19050</xdr:rowOff></xdr:from><xdr:ext cx="2260600" cy="457200"/>${image}<xdr:clientData/></xdr:oneCellAnchor>`;
      contentTypes([['xl/workbook.xml','spreadsheetml.sheet.main'],['xl/worksheets/sheet1.xml','spreadsheetml.worksheet'],['xl/styles.xml','spreadsheetml.styles'],['xl/drawings/drawing1.xml','drawing']]);
      add('_rels/.rels',relationships([['rIdBook','officeDocument','xl/workbook.xml']]));
      add('xl/workbook.xml',`<workbook xmlns="${sheet}" xmlns:r="${rel}"><bookViews><workbookView/></bookViews><sheets><sheet name="Record" sheetId="1" r:id="rIdSheet"/></sheets><definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">Record!$A$1:$F$${printRows}</definedName></definedNames></workbook>`);
      add('xl/_rels/workbook.xml.rels',relationships([['rIdSheet','worksheet','worksheets/sheet1.xml'],['rIdStyles','styles','styles.xml']]));
      add('xl/worksheets/sheet1.xml',worksheet);
      add('xl/styles.xml',styleXml);
      add('xl/worksheets/_rels/sheet1.xml.rels',relationships([['rIdDrawing','drawing','../drawings/drawing1.xml']]));
      add('xl/drawings/drawing1.xml',`<xdr:wsDr xmlns:xdr="${xdr}" xmlns:a="${drawing}main" xmlns:r="${rel}">${anchor}</xdr:wsDr>`);
      add('xl/drawings/_rels/drawing1.xml.rels',relationships([['rIdLogo','image','../media/logo.png']]));
      add('xl/media/logo.png',officeBrand);
    }
    const bytes = XLSX.CFB.write(zip, {fileType:'zip',type:'array'});
    return new File([new Uint8Array(bytes)], name + '.' + extension, {type:formats[extension]});
  }

  let officeBrand;
  const brandUrl = new URL('pdf-brand.png', document.currentScript.src);
  const company = ["AlNajjar Int'l Trading Cont. LLC", 'Oman, Muscat', '+968 96729625', 'ekramykh@gmail.com'];
  const amount = value => value == null || value === '' || !Number.isFinite(Number(value))
    ? '—' : Number(value).toLocaleString('en-US', {minimumFractionDigits:3, maximumFractionDigits:3});
  const km = value => value == null || value === '' || !Number.isFinite(Number(value))
    ? '—' : Number(value).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' km';
  const money = value => value == null || value === '' ? '—' : 'OMR ' + amount(value);
  function getReference(record) {
    const raw = String(record.reference ?? '').trim();
    return record.kind === 'fuel' && /^\d+$/.test(raw) ? 'FUEL-' + raw.padStart(5, '0') : raw || '—';
  }

  function recordContent(record, fields, table, notes) {
    const fuel = record.kind === 'fuel';
    if (fuel) {
      const documents = record.documents ?? [];
      const branches = [...new Set(documents.map(row => row.branch).filter(Boolean))];
      fields('Vehicle and driver', [['Vehicle', record.vehicle], ['Driver', record.driver], ['Record date', record.date], ['Branch', branches.join(' / ')]]);
      fields('Fuel purchase', [
        ['Station', record.station], ['Receipt reference', record.receipt],
        ['Liters filled', record.liters ? Number(record.liters).toFixed(2) + ' L' : '—'], ['Total paid', money(record.amount)],
        ['Price per liter', amount(record.amount) !== '—' && Number(record.liters) > 0 ? money(Number(record.amount) / Number(record.liters)) + ' / L' : '—'],
        ['Refueling odometer readings', record.meterFrom || record.meterTo ? km(record.meterFrom) + ' to ' + km(record.meterTo) : '—']
      ]);
      (record.trips ?? []).forEach((trip, index, trips) => fields(trips.length > 1 ? 'Trip ' + (index + 1) + ' details' : 'Trip details', [
        ['Recorded stops', trip.route], ['Trip distance', km(trip.km)],
        ['Starting odometer', km(trip.startingKm)], ['Ending odometer', km(trip.endKm)]
      ]));
      const cells = documents.map(row => [
        [...new Set([row.salesOrderDescription, row.invoiceDescription, row.deliveryDescription].filter(Boolean))].join(' / '),
        ...['salesOrder', 'invoice', 'delivery'].map(key => row[key + 'Number'] ? row[key + 'Number'] + ' / ' + amount(row[key + 'Amount']) : '—')
      ]);
      if (cells.length) table('Linked documents  |  References and amounts in OMR', ['Description', 'Sales order', 'Invoice', 'Delivery note'], cells, [167, 117, 117, 118]);
      notes(record.notes, money(documents.reduce((sum, row) => sum + (Number(row.invoiceAmount) || 0), 0)));
    } else {
      fields('Customer and delivery', [
        ['Customer', record.customer], ['Destination', record.destination], ['Driver', record.driver], ['Vehicle', record.vehicle],
        ['Scheduled date', record.date], ['Delivered on', record.deliveredDate]
      ]);
      table('Linked documents', ['Type', 'Reference'], [['Sales order', record.salesOrder], ['Invoice', record.invoice], ['Delivery note', record.deliveryNote]], [220, 299]);
      const fee = Number(record.feeDue) || 0;
      const paid = Number(record.feePaid) || 0;
      fields('Delivery fees and collection', [
        ['Delivery fee', money(record.feeDue)], ['Delivery fee paid', money(record.feePaid)],
        ['Delivery fee outstanding', record.feeDue == null ? '—' : money(Math.max(0, fee - paid))],
        ['Goods amount collected', money(record.goodsCollected)]
      ]);
      if (record.hasProof) fields('Proof of delivery', [['Proof', 'Available in EK Axis']]);
    }
  }

  function printedLines(value, width) {
    return String(value ?? '').split(/\r?\n/).reduce((count, line) => count + Math.max(1, Math.ceil(line.length / width)), 0);
  }

  function draw(record, brand, format = 'pdf', sectionGap = 0) {
    const ink = '#182c3b', muted = '#496170', cyan = '#00a9c2', rule = '#d7e4eb';
    const fuel = record.kind === 'fuel';
    const title = fuel ? 'Fuel Record' : 'Delivery Record';
    const pages = [];
    let ctx, y, sectionCount = 0;
    const rectangle = (x, top, width, height, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, top, width, height);
    };
    function text(value, x, top, size = 10, color = ink, bold = false, align = 'left') {
      ctx.font = (bold ? 'bold ' : '') + size + 'px Arial, sans-serif';
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.fillText(value, x, top);
    }
    function wrap(value, width, size = 10) {
      ctx.font = size + 'px Arial, sans-serif';
      const lines = [];
      let line = '';
      for (const token of (String(value ?? '').trim() || '—').split(/\s+/)) {
        if (line && ctx.measureText(line + ' ' + token).width > width) {
          lines.push(line);
          line = '';
        }
        if (ctx.measureText(token).width <= width) {
          line += (line ? ' ' : '') + token;
          continue;
        }
        for (const character of token) {
          if (line && ctx.measureText(line + character).width > width) {
            lines.push(line);
            line = '';
          }
          line += character;
        }
      }
      return [...lines, line];
    }
    function page() {
      const canvas = document.createElement('canvas');
      canvas.width = 1190;
      canvas.height = 1684;
      pages.push(canvas);
      ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      rectangle(0, 0, 595, 842, '#fff');
      if (format === 'xlsx') {
        rectangle(12, 8, 557, 17, '#e5eef3');
        rectangle(12, 25, 22, 768, '#e5eef3');
        for (let column = 0; column < 6; column++) {
          const x = 38 + column * 86.5;
          text(String.fromCharCode(65 + column), x + 43, 20, 9, muted, false, 'center');
        }
        for (let row = 0; row < 36; row++) {
          const top = 25 + row * 21;
          text(String(row + 1), 30, top + 14, 8, muted, false, 'right');
          rectangle(12, top, 22, 1, rule);
          rectangle(38, top, 519, 1, '#f3f6f8');
        }
      }
      const headerOffset = format === 'xlsx' ? 10 : 0;
      ctx.drawImage(brand, 37, 26 + headerOffset, format === 'docx' ? 160 : 178, format === 'docx' ? 32 : 36);
      text('Business Management Platform', 38, 75, 9);
      company.forEach((line, i) => text(line, 557, 43 + i * 12, i ? 9 : 10, ink, !i, 'right'));
      rectangle(38, 88, 519, 2, cyan);
      text(title, 38, 127, format === 'docx' ? 24 : 27, ink, true);
      text(fuel ? 'Vehicle, trip, documents and fuel purchase' : 'Delivery details and proof of receipt', 38, 149);
      rectangle(411, 104, 146, 49, '#e9f2f6');
      text('REFERENCE NO.', 422, 121, 8, muted, true);
      const ref = getReference(record);
      const refSize = Math.min(15, 15 * 124 / Math.max(124, ctx.measureText(ref).width * 15 / 8));
      text(ref, 422, 141, refSize, ink, true);
      rectangle(38, 166, 519, 23, '#e8f6f7');
      text([fuel ? (record.refueled ? 'REFUELED' : 'NO REFUELING') : record.status, record.date].filter(Boolean).join('  |  '), 48, 181, 10, '#006575', true);
      y = 213;
    }
    function ensure(height) {
      if (y + height > 783) page();
    }
    function heading(label) {
      text(label, 38, y, 13, ink, true);
      rectangle(38, y + 8, 519, 1, rule);
      y += 26;
    }
    function fields(label, entries) {
      sectionCount++;
      y += sectionGap;
      ensure(66);
      heading(label);
      for (let i = 0; i < entries.length; i += 2) {
        const pair = entries.slice(i, i + 2).map(([key, value]) => [key, wrap(value, 249)]);
        const height = 22 + 13 * Math.max(...pair.map(([, lines]) => lines.length));
        if (y + height > 783) {
          page();
          heading(label + ' (continued)');
        }
        pair.forEach(([key, lines], j) => {
          const x = 38 + j * 261;
          text(key, x, y, 8, muted, true);
          lines.forEach((line, index) => text(line, x, y + 14 + index * 13));
        });
        y += height;
      }
      y += 9;
    }
    function table(label, headers, rows, widths) {
      sectionCount++;
      y += sectionGap;
      function tableHeader() {
        text(label, 38, y, 13, ink, true);
        y += 10;
        rectangle(38, y, 519, 25, '#e5eef3');
        let x = 48;
        headers.forEach((column, index) => {
          text(column, x, y + 16, 9, ink, true);
          x += widths[index];
        });
        y += 25;
      }
      ensure(67);
      tableHeader();
      rows.forEach((row, index) => {
        const cells = row.map((value, column) => wrap(value, widths[column] - 15, 9));
        const lineCount = Math.max(...cells.map(lines => lines.length));
        for (let start = 0; start < lineCount;) {
          if (y + 25 > 783) {
            page();
            tableHeader();
          }
          const count = Math.min(lineCount - start, Math.floor((783 - y - 12) / 13));
          const height = 12 + 13 * count;
          if (index % 2 === 0) rectangle(38, y, 519, height, '#f5f8fa');
          let x = 48;
          cells.forEach((lines, column) => {
            lines.slice(start, start + count).forEach((line, i) => text(line, x, y + 16 + 13 * i, 9));
            x += widths[column];
          });
          start += count;
          y += height;
        }
      });
      y += 17;
    }
    page();
    recordContent(record, fields, table, (value, invoiceTotal) => {
      sectionCount++;
      y += sectionGap;
      const lines = wrap(value, 289);
      ensure(15 + lines.length * 13);
      lines.forEach((line, i) => text((i ? '' : 'Notes: ') + line, 38, y + i * 13));
      text('Invoice total: ' + invoiceTotal, 557, y, 10, ink, true, 'right');
      y += 13 * lines.length + 5;
    });
    if (!sectionGap && pages.length === 1 && sectionCount && y < 712) {
      return draw(record, brand, format, Math.min(46, (724 - y) / sectionCount));
    }
    ensure(42);
    y = Math.max(y, 742);
    for (const [x, label] of [[38, 'Prepared By'], [310, 'Received By']]) {
      text(label, x, y + 8, 9, ink, true);
      rectangle(x, y + 25, 209, 1, muted);
      text('Name / role: __________________', x, y + 38, 8);
    }
    pages.forEach((canvas, index) => {
      ctx = canvas.getContext('2d');
      rectangle(38, 784, 519, 1, rule);
      text('EK Axis  |  ' + title, 38, 801, 9, muted);
      text((index + 1) + ' / ' + pages.length, 557, 801, 9, muted, false, 'right');
    });
    return pages.map(canvas => canvas.toDataURL('image/png'));
  }

  window.openAxisDeliveryShare = async data => {
    if (dialog.open) return;
    record = data;
    const type = data.kind === 'fuel' ? 'Fuel Record' : 'Delivery Record';
    const reference = getReference(data);
    const name = type + ' - ' + reference.replace(/[^a-z0-9_-]/gi, '_') + '.pdf';
    find('[data-description]').textContent = 'Share the ' + type + ' PDF (' + reference + ') with your customer.';
    find('[data-filename]').textContent = name;
    find('[data-mobile-filename]').textContent = name;
    format = 'pdf';
    dialog.querySelectorAll('[data-format]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.format === 'pdf'));
    });
    find('[data-size]').textContent = 'Preparing PDF…';
    find('.axis-share-pdf-mark').textContent = 'PDF';
    find('.axis-share-pdf-mark').dataset.fileFormat = 'pdf';
    find('[data-preview-download-label]').textContent = 'Download PDF';
    input.value = '';
    phone.value = '';
    preview.hidden = true;
    showPreview(false);
    setZoom(100);
    find('[data-preview]').disabled = true;
    find('[type="submit"]').disabled = true;
    channel = null;
    delete drafts.email;
    delete drafts.whatsapp;
    select('email');
    dialog.showModal();
    syncNavigation();
    try {
      const brand = new Image();
      brand.src = brandUrl.href;
      await brand.decode();
      if (!officeBrand) {
        const canvas = document.createElement('canvas');
        canvas.width = brand.naturalWidth;
        canvas.height = brand.naturalHeight;
        canvas.getContext('2d').drawImage(brand, 0, 0);
        officeBrand = Uint8Array.from(atob(canvas.toDataURL('image/png').split(',')[1]), c => c.charCodeAt(0));
      }
      const rendered = draw(data, brand);
      const pdf = await PDFLib.PDFDocument.create();
      for (const image of rendered) {
        const page = pdf.addPage([595, 842]);
        page.drawImage(await pdf.embedPng(image), {x:0, y:0, width:595, height:842});
      }
      const bytes = await pdf.save();
      if (!dialog.open || record !== data) return;
      file = pdfFile = new File([bytes], name, {type:'application/pdf'});
      url = URL.createObjectURL(file);
      pdfImages = rendered;
      previewBrand = brand;
      updatePreview();
      const link = preview.querySelector('a');
      link.href = url;
      link.download = name;
      const mobileDownload = find('[data-mobile-download]');
      mobileDownload.href = url;
      mobileDownload.download = name;
      mobileDownload.removeAttribute('aria-disabled');
      find('[data-size]').textContent = 'PDF · ' + Math.ceil(file.size / 1024) + ' KB';
      preview.hidden = false;
      find('[data-preview]').disabled = false;
      find('[type="submit"]').disabled = false;
    } catch {
      if (dialog.open && record === data) find('[data-status]').textContent = 'The PDF could not be prepared.';
    }
  };

  dialog.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (nav?.contains(button)) {
      const closeRecord = record?.closeRecord;
      dialog.close();
      restoreNavigation();
      closeRecord?.();
      return;
    }
    if (button.hasAttribute('data-close')) dialog.close();
    if (button.dataset.channel) select(button.dataset.channel);
    if (button.dataset.format) selectFormat(button.dataset.format);
    if (button.hasAttribute('data-open-whatsapp')) {
      const status = find('[data-status]');
      if (!file) {
        status.textContent = 'Wait for the file to finish preparing.';
        return;
      }
      const files = [file];
      const fallback = 'File sharing is unavailable here. Download the file and attach it in WhatsApp.';
      if (!canShareFiles(files)) {
        status.textContent = fallback;
        return;
      }
      try {
        await shareFile({files, text:message.value.trim()});
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = fallback;
      }
    }
    if (button.hasAttribute('data-open-whatsapp-web')) {
      const number = phone.value.trim().replace(/[ ().-]/g, '');
      const status = find('[data-status]');
      if (!/^\+[1-9]\d{7,14}$/.test(number)) {
        status.textContent = 'Enter the customer’s WhatsApp number with its country code.';
        phone.focus();
        return;
      }
      const chat = new URL('https://web.whatsapp.com/send');
      chat.searchParams.set('phone', number.slice(1));
      chat.searchParams.set('text', message.value.trim());
      window.open(chat.href, '_blank', 'noopener,noreferrer');
      status.textContent = 'Download the selected file and attach it in WhatsApp Web before sending.';
    }
    if (button.hasAttribute('data-copy-message')) {
      Promise.resolve().then(() => navigator.clipboard.writeText(message.value)).then(
        () => find('[data-status]').textContent = 'Message copied. Paste it in WhatsApp if needed.',
        () => { message.select(); find('[data-status]').textContent = 'Copy the selected message and paste it in WhatsApp.'; }
      );
    }
    if (button.hasAttribute('data-preview')) {
      showPreview(true);
      preview.setAttribute('aria-label', format === 'pdf' ? 'PDF preview' : 'Record preview');
    }
    if (button.hasAttribute('data-back')) showPreview(false);
    if (button.dataset.page) showPage(pageIndex + Number(button.dataset.page));
    if (button.hasAttribute('data-fit')) {
      setZoom(100);
      paper.scrollTop = paper.scrollLeft = 0;
    }
    if (button.dataset.zoom) setZoom(zoom + Number(button.dataset.zoom));
    if (button.hasAttribute('data-expand')) button.setAttribute('aria-pressed', String(dialog.classList.toggle('axis-preview-expanded')));
  });
  dialog.addEventListener('close', () => {
    restoreNavigation();
    if (url) URL.revokeObjectURL(url);
    if (officeUrl) URL.revokeObjectURL(officeUrl);
    pdfFile = officeUrl = file = url = record = previewBrand = null;
    images = pdfImages = [];
    preview.querySelector('img').removeAttribute('src');
    preview.querySelector('a').removeAttribute('href');
    const mobileDownload = find('[data-mobile-download]');
    mobileDownload.removeAttribute('href');
    mobileDownload.setAttribute('aria-disabled', 'true');
  });
  function encodeMime(bytes) {
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 8192) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
    }
    return btoa(binary).match(/.{1,76}/g)?.join('\r\n') ?? '';
  }

  async function createGmailDraft(attachment, recipient, title, body, token) {
    const boundary = 'axis-' + crypto.randomUUID();
    const utf8 = new TextEncoder();
    const encodedSubject = btoa(String.fromCharCode(...utf8.encode(title)));
    const filename = attachment.name.replace(/[^\w .-]/g, '_');
    const content = [
      'To: ' + recipient, 'Subject: =?UTF-8?B?' + encodedSubject + '?=',
      'MIME-Version: 1.0', 'Content-Type: multipart/mixed; boundary="' + boundary + '"', '',
      '--' + boundary, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
      encodeMime(utf8.encode(body)), '--' + boundary,
      'Content-Type: ' + attachment.type + '; name="' + filename + '"',
      'Content-Disposition: attachment; filename="' + filename + '"', 'Content-Transfer-Encoding: base64', '',
      encodeMime(new Uint8Array(await attachment.arrayBuffer())), '--' + boundary + '--', ''
    ].join('\r\n');
    const raw = encodeMime(utf8.encode(content)).replace(/[\r\n=]/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
      method: 'POST',
      headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'},
      body: JSON.stringify({message: {raw}})
    });
    if (!response.ok) throw Error('Gmail draft request failed');
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!file) return;
    const body = message.value.trim();
    if (channel === 'email' && usePhoneEmailShare()) {
      const status = find('[data-status]');
      const payload = {files:[file], title:subject(), text:body};
      const fallback = 'File sharing is unavailable here. Download the file and attach it in Gmail.';
      if (!canShareFiles(payload.files)) {
        status.textContent = fallback;
        return;
      }
      try {
        await shareFile(payload);
        status.textContent = emailInstructions();
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = fallback;
      }
      return;
    }
    if (channel === 'email') {
      const recipient = input.value.trim();
      if (!input.checkValidity() || /[\r\n]/.test(recipient)) return;
      const status = find('[data-status]');
      const oauth = window.google?.accounts?.oauth2;
      if (!gmailClientId || !oauth) {
        status.textContent = gmailClientId ? 'Google sign-in is unavailable. Try again shortly.' : 'Gmail is awaiting configuration for this test site.';
        return;
      }
      const attachment = file;
      const title = subject();
      const button = find('[type="submit"]');
      const finish = text => {
        if (file !== attachment) return;
        button.disabled = false;
        status.textContent = text;
      };
      try {
        const client = oauth.initTokenClient({
          client_id: gmailClientId, scope: gmailScope, include_granted_scopes: false,
          error_callback: () => finish('Google sign-in did not complete.'),
          callback: async result => {
            if (file !== attachment) return;
            if (!result.access_token) return finish('Gmail access was not granted.');
            try {
              await createGmailDraft(attachment, recipient, title, body, result.access_token);
              finish('Draft created in the Gmail account you selected. Review and send it from Drafts.');
            } catch {
              finish('Gmail could not create the draft. Verify that Gmail access is enabled and try again.');
            }
          }
        });
        button.disabled = true;
        client.requestAccessToken({prompt:'select_account'});
      } catch {
        finish('Google sign-in could not start.');
      }
      return;
    }
    if (!find('[data-meta-icon]').hidden) {
      const status = find('[data-status]');
      const button = find('[type="submit"]');
      if (button.disabled) return;
      const number = phone.value.trim().replace(/[ ().-]/g, '');
      if (!/^\+[1-9]\d{7,14}$/.test(number)) {
        status.textContent = 'Enter the WhatsApp number with its country code, for example +968 followed by eight digits.';
        phone.focus();
        return;
      }
      const attachment = file;
      if (attachment.size > 2097152 || !body || [...body].length > 1024) {
        status.textContent = 'Use a file up to 2 MB and a message up to 1024 characters.';
        return;
      }
      button.disabled = true;
      status.textContent = 'Sending file and message…';
      try {
        const pdf = encodeMime(new Uint8Array(await attachment.arrayBuffer())).replace(/[\r\n]/g, '');
        await window.testAxisWhatsApp({filename:attachment.name, caption:body, pdf, recipient:number});
        if (file === attachment && channel === 'whatsapp') status.textContent = 'Meta accepted the message. Check WhatsApp for delivery.';
      } catch (error) {
        if (file === attachment && channel === 'whatsapp') status.textContent = error.message;
      } finally {
        if (file === attachment) button.disabled = false;
      }
      return;
    }
    const payload = {files:[file], text:body};
    if (canShareFiles(payload.files)) {
      try {
        await shareFile(payload);
      } catch (error) {
        if (error.name !== 'AbortError') find('[data-status]').textContent = 'Sharing failed. Download the selected file and copy the message into WhatsApp.';
      }
    } else {
      find('[data-status]').textContent = 'File sharing is unavailable on this device. Download the selected file and copy the message into WhatsApp.';
    }
  });
})();
