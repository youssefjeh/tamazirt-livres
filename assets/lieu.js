// ---------- Lieu : Pays → Ville (formulaires de commande et d'avis) ----------
// Noms des pays : traduits par le navigateur (Intl.DisplayNames) en anglais, français ou arabe.
// Villes : une liste par pays dans assets/villes/<CODE>.json, chargée seulement quand le pays est choisi.
// Source des villes : GeoNames (www.geonames.org, licence CC BY 4.0), villes de plus de 1000 habitants.
// Le visiteur peut aussi écrire une ville qui n'est pas dans la liste.
const PAYS_CODES = ["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HN","HR","HT","HU","ID","IE","IL","IM","IN","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","XK","YE","YT","ZA","ZM","ZW"];
const VILLES_CACHE = {};

function nomPays(code, l) {
  try { return new Intl.DisplayNames([l || (typeof langue !== 'undefined' ? langue : 'en')], { type: 'region' }).of(code) || code; }
  catch (e) { return code; }
}

function remplirPays(sel) {
  const l = typeof langue !== 'undefined' ? langue : 'en';
  const actuel = sel.value || sel.dataset.defaut || 'MA';
  const tries = PAYS_CODES.map(c => [c, nomPays(c, l)]).sort((a, b) => a[1].localeCompare(b[1], l));
  sel.innerHTML = '';
  // Maroc en premier, puis tous les pays par ordre alphabétique
  [['MA', nomPays('MA', l)], ...tries.filter(([c]) => c !== 'MA')].forEach(([c, n]) => sel.add(new Option(n, c)));
  sel.value = actuel;
}

function chargerVilles(code) {
  if (!VILLES_CACHE[code]) VILLES_CACHE[code] = fetch('assets/villes/' + code + '.json')
    .then(r => r.ok ? r.json() : []).catch(() => []);
  return VILLES_CACHE[code];
}

// Listes des pays et des villes : notre propre menu (aux couleurs du site), pas celui du navigateur.
const sansAccents = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Menu décoré sous un champ texte. trouver(q) rend la liste des textes à proposer, choisir(texte) est appelé au clic / Entrée.
function menuDecore(champ, trouver, choisir, aOuverture) {
  champ.setAttribute('autocomplete', 'izri-' + (champ.name || 'pays')); // un nom inconnu : Chrome n'ouvre pas son propre menu par-dessus
  champ.setAttribute('role', 'combobox');
  champ.setAttribute('aria-autocomplete', 'list');
  champ.setAttribute('aria-expanded', 'false');
  const boite = document.createElement('div');
  boite.className = 'lieu-boite';
  champ.parentNode.insertBefore(boite, champ);
  boite.appendChild(champ);
  const menu = document.createElement('ul');
  menu.className = 'lieu-menu'; menu.setAttribute('role', 'listbox'); menu.setAttribute('translate', 'no'); menu.hidden = true;
  boite.appendChild(menu);
  let choix = -1;
  const fermer = () => { menu.hidden = true; choix = -1; champ.setAttribute('aria-expanded', 'false'); };
  const marquer = i => {
    const items = menu.children;
    if (choix >= 0 && items[choix]) items[choix].classList.remove('actif');
    choix = i;
    if (items[i]) { items[i].classList.add('actif'); items[i].scrollIntoView({ block: 'nearest' }); }
  };
  const prendre = v => { fermer(); choisir(v); };
  const ouvrir = (tout) => {
    const l = trouver(tout ? '' : sansAccents(champ.value.trim()));
    menu.innerHTML = ''; choix = -1;
    if (!l.length) { fermer(); return; }
    l.forEach(v => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option'); li.textContent = v;
      li.addEventListener('mousedown', e => { e.preventDefault(); prendre(v); });
      menu.appendChild(li);
    });
    menu.hidden = false; champ.setAttribute('aria-expanded', 'true');
  };
  const avant = aOuverture || (() => Promise.resolve());
  champ.addEventListener('focus', () => avant().then(() => ouvrir(champ.dataset.tout === '1')));
  champ.addEventListener('click', () => { if (menu.hidden) avant().then(() => ouvrir(champ.dataset.tout === '1')); });
  champ.addEventListener('input', () => { champ.dataset.tout = ''; avant().then(() => ouvrir(false)); });
  champ.addEventListener('blur', () => setTimeout(() => { fermer(); champ.dispatchEvent(new Event('fini')); }, 120));
  champ.addEventListener('keydown', e => {
    const n = menu.children.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (menu.hidden) ouvrir(champ.dataset.tout === '1'); else marquer(Math.min(n - 1, choix + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marquer(Math.max(0, choix - 1)); }
    else if (e.key === 'Enter' && !menu.hidden && choix >= 0) { e.preventDefault(); prendre(menu.children[choix].textContent); }
    else if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); e.stopPropagation(); fermer(); }
  });
}

// Filtre : d'abord ce qui commence par le texte, puis ce qui le contient (dans l'ordre de la liste)
function filtrer(liste, q, max) {
  const debut = [], dedans = [];
  for (const [v, n] of liste) {
    if (!q || n.startsWith(q)) debut.push(v); else if (n.includes(q)) dedans.push(v);
    if (debut.length >= max) break;
  }
  return debut.concat(dedans).slice(0, max);
}

// sel = <select name="pays"> (caché, garde le code du pays pour le formulaire), champ = <input name="ville">
function brancherLieu(sel, champ) {
  if (!sel || !champ) return;
  sel.setAttribute('translate', 'no');
  champ.removeAttribute('list');
  remplirPays(sel);

  // --- Pays : champ texte décoré à la place du menu du navigateur ---
  sel.style.display = 'none'; sel.tabIndex = -1;
  const champPays = document.createElement('input');
  champPays.type = 'text'; champPays.className = 'champ-pays'; champPays.setAttribute('translate', 'no');
  champPays.setAttribute('aria-label', 'Country'); champPays.dataset.tout = '1';
  sel.after(champPays);
  const nomActuel = () => sel.selectedOptions[0] ? sel.selectedOptions[0].text : '';
  const afficherPays = () => { champPays.value = nomActuel(); champPays.dataset.tout = '1'; };
  const listePays = () => [...sel.options].map(o => [o.text, sansAccents(o.text)]);
  menuDecore(champPays, q => filtrer(listePays(), q, 250), nom => {
    const o = [...sel.options].find(x => x.text === nom);
    if (o && o.value !== sel.value) { sel.value = o.value; sel.dispatchEvent(new Event('change')); }
    afficherPays();
  });
  champPays.addEventListener('focus', () => champPays.select());
  champPays.addEventListener('fini', afficherPays); // texte incomplet : on remet le pays choisi
  afficherPays();

  // --- Ville : liste du pays choisi, mais on peut aussi écrire une autre ville ---
  let villes = [];
  const charger = () => chargerVilles(sel.value).then(l => { villes = l.map(v => [v, sansAccents(v)]); });
  menuDecore(champ, q => filtrer(villes, q, 60), v => { champ.value = v; }, charger);

  sel.addEventListener('change', () => { champ.value = ''; charger(); });
  sel.form && sel.form.addEventListener('reset', () => setTimeout(() => { remplirPays(sel); afficherPays(); }));
  document.addEventListener('langue', () => { remplirPays(sel); afficherPays(); });
  charger();
}
