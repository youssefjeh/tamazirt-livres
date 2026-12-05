// Decorated notification e-mails (new order / new review), sent with Resend (https://resend.com).
// Netlify environment variables:
//   RESEND_API_KEY  – API key from resend.com (required, otherwise no e-mail is sent)
//   NOTIF_EMAIL     – where the e-mails go (your inbox)
//   NOTIF_FROM      – sender, e.g. "iZRI <notifications@izri-grp.com>" (domain verified in Resend)
// Every e-mail has its own subject (name, product, short number), so Gmail shows each one separately.

const SITE = () => (process.env.URL || 'https://izri-grp.com').replace(/\/$/, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PAYS = new Intl.DisplayNames(['en'], { type: 'region' });
const nomPays = c => { try { return c ? PAYS.of(c) : ''; } catch { return c; } };
const court = id => String(id || '').slice(-5).toUpperCase();
const heure = d => new Date(d || Date.now()).toLocaleString('en-GB', { timeZone: 'Africa/Casablanca', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const SABLE = '#f4efe6', CREME = '#faf6ef', SAFRAN = '#c9a24d', ARGILE = '#b08463', CHARBON = '#1a1a1a', TERRE = '#a8451f';
const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const SANS = "'DM Sans', Helvetica, Arial, sans-serif";

// Row of small Amazigh triangles (pure HTML, works in every mail app)
const frise = couleur => `<div style="text-align:center;color:${couleur};font:10px/12px ${SANS};letter-spacing:3px;white-space:nowrap;overflow:hidden">▼▲▼▲▼▲▼▲▼▲▼▲▼▲▼▲▼▲▼▲▼▲▼▲▼▲</div>`;

function ligne(label, valeur) {
  if (!String(valeur ?? '').trim()) return '';
  return `<tr>
    <td style="padding:9px 0;border-bottom:1px dashed #e3d6bf;width:38%;vertical-align:top;font:11px/18px ${SANS};letter-spacing:.14em;text-transform:uppercase;color:${ARGILE}">${esc(label)}</td>
    <td style="padding:9px 0;border-bottom:1px dashed #e3d6bf;vertical-align:top;font:16px/22px ${SANS};color:${CHARBON}">${valeur}</td>
  </tr>`;
}

const bouton = (texte, lien, plein) => lien ? `<a href="${esc(lien)}" style="display:inline-block;margin:6px 6px 0 0;padding:12px 20px;font:12px/14px ${SANS};letter-spacing:.16em;text-transform:uppercase;text-decoration:none;border:1px solid ${SAFRAN};${plein ? `background:${SAFRAN};color:${CHARBON}` : `color:${CHARBON};background:#fff`}">${esc(texte)}</a>` : '';

function gabarit({ surtitre, titre, accroche, lignes, boutons, pied }) {
  const s = SITE();
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:${SABLE}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${SABLE}"><tr><td align="center" style="padding:28px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${CREME};border:1px solid #e3d6bf">
    <tr><td style="background:${CHARBON};padding:22px 24px 16px;text-align:center">
      <img src="${s}/assets/logo-izri-clair.png" width="120" alt="iZRI" style="display:inline-block;width:120px;height:auto;border:0">
      <div style="margin-top:10px">${frise(SAFRAN)}</div>
    </td></tr>
    <tr><td style="padding:28px 28px 8px">
      <div style="font:11px/16px ${SANS};letter-spacing:.3em;text-transform:uppercase;color:${SAFRAN}">${esc(surtitre)}</div>
      <div style="margin:6px 0 4px;font:30px/36px ${SERIF};color:${CHARBON}">${titre}</div>
      <div style="font:15px/22px ${SANS};color:#5c5246">${accroche}</div>
    </td></tr>
    <tr><td style="padding:8px 28px 4px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${lignes}</table>
    </td></tr>
    <tr><td style="padding:16px 28px 26px">${boutons}</td></tr>
    <tr><td style="background:${SABLE};padding:14px 24px;text-align:center;border-top:1px solid #e3d6bf">
      ${frise(TERRE)}
      <div style="margin-top:8px;font:12px/18px ${SANS};letter-spacing:.12em;color:${ARGILE}">ⵣ ${esc(pied)}</div>
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}

export function mailCommande(c) {
  const s = SITE();
  const tel = c.telephone.replace(/[^\d+]/g, '');
  const wa = tel.replace(/^\+/, '').replace(/^0/, '212');
  const adresse = [c.adresse, c.ville, nomPays(c.pays)].filter(Boolean).map(esc).join(', ');
  const lignes = [
    ligne('Product', `<b style="font-weight:500">${esc(c.produit === 'Other' ? 'Other' : c.produit)}</b> × ${c.quantite}`),
    ligne('Name', esc(c.nom)),
    ligne('Phone', tel && `<a href="tel:${esc(tel)}" style="color:${CHARBON}">${esc(c.telephone)}</a>`),
    ligne('Instagram', c.instagram && `<a href="https://instagram.com/${esc(c.instagram)}" style="color:${CHARBON}">@${esc(c.instagram)}</a>`),
    ligne('Delivery address', adresse),
    ligne('Request', esc(c.message).replace(/\n/g, '<br>')),
    ligne('Received', esc(heure(c.date)) + ` · #${court(c.id)}`)
  ].join('');
  const boutons = bouton('Open the admin', s + '/admin.html', true)
    + bouton('WhatsApp', tel && 'https://wa.me/' + wa)
    + bouton('Instagram', c.instagram && 'https://ig.me/m/' + c.instagram);
  return {
    subject: `🛒 New order #${court(c.id)} · ${c.nom} · ${c.produit === 'Other' ? 'Other' : c.produit} × ${c.quantite}`,
    html: gabarit({
      surtitre: 'iZRI.Akal · New order', titre: `Azul! <i style="color:${SAFRAN}">${esc(c.nom)}</i> ordered`,
      accroche: 'A new order just arrived on the site. Contact the customer to confirm the price and delivery.',
      lignes, boutons, pied: 'iZRI.Akal · Taznakht'
    })
  };
}

const NOMS_FENETRES = { izri: 'iZRI', idlissn: 'iZRI.Idlissn', tiwllafin: 'iZRI.Tiwllafin', akal: 'iZRI.Akal', artisanal: 'iZRI.Artisanat', community: 'iZRI.Community' };
export function mailAvis(a) {
  const etoiles = `<span style="color:${SAFRAN};font-size:20px;letter-spacing:2px">${'★'.repeat(a.note)}</span><span style="color:#ddd0b8;font-size:20px;letter-spacing:2px">${'★'.repeat(5 - a.note)}</span>`;
  const lignes = [
    ligne('Rating', etoiles),
    ligne('Page', esc(NOMS_FENETRES[a.fenetre] || a.fenetre)),
    ligne('Name', esc(a.nom)),
    ligne('From', [a.ville, nomPays(a.pays)].filter(Boolean).map(esc).join(', ')),
    ligne('E-mail', a.email && `<a href="mailto:${esc(a.email)}" style="color:${CHARBON}">${esc(a.email)}</a>`),
    ligne('Received', esc(heure(a.date)))
  ].join('');
  const citation = `<tr><td colspan="2" style="padding:16px 0 4px"><div style="border-left:3px solid ${SAFRAN};padding:4px 0 4px 16px;font:italic 20px/28px ${SERIF};color:${CHARBON}">“${esc(a.texte).replace(/\n/g, '<br>')}”</div></td></tr>`;
  return {
    subject: `⭐ New review from ${a.nom} · ${'★'.repeat(a.note)} · ${NOMS_FENETRES[a.fenetre] || a.fenetre} #${court(a.id)}`,
    html: gabarit({
      surtitre: 'Reviews · Waiting for you', titre: `A new voice: <i style="color:${SAFRAN}">${esc(a.nom)}</i>`,
      accroche: 'This review is hidden until you approve it in the admin page.',
      lignes: citation + lignes, boutons: bouton('Approve or hide', SITE() + '/admin.html', true), pied: 'iZRI · Where Vision Meets Heritage'
    })
  };
}

// Sends the e-mail; never blocks saving the order if something goes wrong.
export async function envoyer({ subject, html }) {
  const cle = process.env.RESEND_API_KEY, a = process.env.NOTIF_EMAIL;
  if (!cle || !a) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.NOTIF_FROM || 'iZRI <onboarding@resend.dev>', to: [a], subject, html })
    });
    if (!r.ok) console.error('mail', r.status, await r.text());
    return r.ok;
  } catch (e) { console.error('mail', e); return false; }
}
