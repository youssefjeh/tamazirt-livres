// ---------- Avis / reviews of the iZRI windows ----------
// Add real reviews here (never invented ones). One list per window id.
//   { nom: 'Fatima', ville: 'Agadir', note: 5, texte: '…', date: '2026-12' }
const AVIS = {
  izri: [],          // general reviews about iZRI (home page)
  idlissn: [],
  tiwllafin: [],
  akal: [],
  artisanal: [],
  community: []
};

// Examples, shown only when the page address ends with ?exemple (to preview the layout locally)
const AVIS_EXEMPLES = [
  { nom: 'Example name', ville: 'City', note: 5, texte: 'This is only an example of how a real review will look once you add it.' },
  { nom: 'Example name', ville: 'City', note: 4, texte: 'A second example review, a little longer, to see how two lines of text look inside the card.' },
  { nom: 'Example name', ville: 'City', note: 5, texte: 'Third example.' }
];
const avecExemples = /[?&]exemple\b/.test(location.search);

function etoiles(n) {
  return '<span class="etoiles" aria-label="' + n + ' out of 5">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>';
}

function carteAvis(a, fenetre) {
  const d = document.createElement('figure');
  d.className = 'avis-carte';
  d.innerHTML = etoiles(a.note || 5) + '<blockquote></blockquote><figcaption><b></b><span></span></figcaption>';
  d.querySelector('blockquote').textContent = '“' + a.texte + '”';
  d.querySelector('b').textContent = a.nom;
  const lieu = [a.ville, a.pays && typeof nomPays === 'function' ? nomPays(a.pays) : ''].filter(Boolean).join(', ');
  d.querySelector('figcaption span').textContent = [lieu, fenetre].filter(Boolean).join(' · ');
  return d;
}

// Reviews approved in the admin page (/admin.html) come from Netlify: /api/avis
const AVIS_EN_LIGNE = {};
let avisCharges = null;
function chargerAvisEnLigne() {
  if (!avisCharges) avisCharges = fetch('/api/avis')
    .then(r => r.ok ? r.json() : [])
    .then(l => { (Array.isArray(l) ? l : []).forEach(a => (AVIS_EN_LIGNE[a.fenetre] ||= []).push(a)); })
    .catch(() => {});
  return avisCharges;
}

function listeAvis(id) {
  const l = (AVIS_EN_LIGNE[id] || []).concat(AVIS[id] || []);
  return l.length ? l : (avecExemples ? AVIS_EXEMPLES : []);
}

// <section class="avis" data-avis="window-id"> inside a window page
function remplirAvis() {
  afficherAvis();
  chargerAvisEnLigne().then(afficherAvis);
}
function afficherAvis() {
  document.querySelectorAll('section.avis[data-avis]').forEach(sec => {
    const id = sec.dataset.avis;
    const l = listeAvis(id);
    const z = sec.querySelector('.avis-liste');
    z.innerHTML = ''; sec.querySelector('.avis-moyenne').innerHTML = '';
    if (l.length) {
      const moy = l.reduce((s, a) => s + (a.note || 5), 0) / l.length;
      sec.querySelector('.avis-moyenne').innerHTML = etoiles(Math.round(moy)) +
        ` <span>${moy.toFixed(1)} / 5 · ${l.length} review${l.length > 1 ? 's' : ''}</span>`;
      l.forEach(a => z.appendChild(carteAvis(a)));
    } else {
      z.innerHTML = '<p class="avis-vide">Your words matter to us. Share your experience with iZRI.</p>';
    }
    const champ = sec.querySelector('input[name="fenetre"]');
    if (champ) champ.value = id;
    brancherFormulaire(sec.querySelector('form'));
  });
}

// Home page: general iZRI reviews + the latest reviews of every window, and the review form
function remplirAvisAccueil() {
  afficherAvisAccueil();
  chargerAvisEnLigne().then(afficherAvisAccueil);
}
function afficherAvisAccueil() {
  const sec = document.querySelector('section.avis-accueil');
  if (!sec) return;
  const tous = listeAvis('izri').map(a => [a, null]);
  FENETRES.forEach(f => listeAvis(f.id).forEach(a => tous.push([a, f])));
  tous.sort((x, y) => (y[0].date || '').localeCompare(x[0].date || ''));
  const z = sec.querySelector('.avis-liste');
  z.innerHTML = '';
  if (!tous.length) z.innerHTML = '<p class="avis-vide">Your words matter to us. Share your experience with iZRI.</p>';
  tous.slice(0, 6).forEach(([a, f]) => {
    const c = carteAvis(a, f ? f.nom : '');
    if (!f) { z.appendChild(c); return; }
    const lien = document.createElement('a'); lien.href = lienFenetre(f) + '#avis'; lien.className = 'avis-lien';
    lien.appendChild(c); z.appendChild(lien);
  });
  brancherFormulaire(sec.querySelector('form'));
}

// Netlify Forms: the form is sent to Netlify. Nothing is published automatically:
// the review waits in the admin page (/admin.html) until you publish it.
function brancherFormulaire(form) {
  if (!form || form.dataset.branche) return;
  form.dataset.branche = '1';
  if (typeof brancherLieu === 'function' && form.pays) brancherLieu(form.pays, form.ville);
  const msg = form.querySelector('.avis-message');
  form.addEventListener('submit', e => {
    e.preventDefault();
    // Local preview (lancer-site.bat) cannot send. With « netlify dev » (port 8888) the form works for real.
    const local = (['localhost', '127.0.0.1'].includes(location.hostname) && location.port !== '8888') || location.protocol === 'file:';
    if (local) { msg.textContent = 'Preview: the form will send reviews once the site is online (Netlify).'; msg.className = 'avis-message info'; return; }
    const corps = new URLSearchParams(new FormData(form)).toString();
    msg.textContent = 'Sending…'; msg.className = 'avis-message';
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: corps })
      .then(r => { if (!r.ok) throw 0; form.reset(); msg.textContent = 'Thank you! Your review will appear on the page after we read it.'; msg.className = 'avis-message ok'; })
      .catch(() => { msg.textContent = 'Sorry, it did not work. Please try again, or write to us on Instagram.'; msg.className = 'avis-message erreur'; });
  });
}
