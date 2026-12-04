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

// sel = <select name="pays">, champ = <input name="ville" list="...">
function brancherLieu(sel, champ) {
  if (!sel || !champ) return;
  sel.setAttribute('translate', 'no');
  let liste = document.getElementById(champ.getAttribute('list'));
  if (!liste) { liste = document.createElement('datalist'); liste.id = 'villes-' + Math.random().toString(36).slice(2); champ.after(liste); champ.setAttribute('list', liste.id); }
  const majVilles = () => chargerVilles(sel.value).then(l => {
    if (sel.dataset.villesDe === sel.value) return;
    sel.dataset.villesDe = sel.value;
    liste.innerHTML = '';
    const f = document.createDocumentFragment();
    l.forEach(v => { const o = document.createElement('option'); o.value = v; f.appendChild(o); });
    liste.appendChild(f);
  });
  remplirPays(sel);
  sel.addEventListener('change', () => { champ.value = ''; majVilles(); });
  champ.addEventListener('focus', majVilles, { once: true });
  document.addEventListener('langue', () => remplirPays(sel));
  majVilles();
}
