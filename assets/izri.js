// Windows of the iZRI group: shared by the home page (index.html) and the window pages (fenetre.html)
const FENETRES = [
  {
    id: 'akal', nom: 'iZRI.Akal', devise: 'Natural Treasures of the Land',
    court: 'iZRI saffron of Taznakht, hand-picked at dawn. Atlas roses soon.',
    image: 'assets/izri/ora.jpg', grande: 'assets/izri/ora-grand.jpg',
    logo: 'assets/izri/logo-ora.png', logoGrand: 'assets/izri/logo-ora-grand.png', variante: 'clair',
    lien: 'akal.html', entrer: 'Enter the shop',
    description: 'From the sacred saffron fields to the wild roses of the Atlas, we bring you the purest gifts of our ancestral lands. Each product carries the essence of centuries-old cultivation traditions, harvested with reverence and care.',
    points: ['Premium Moroccan saffron', 'Wild rose water and derivatives', 'Ethically sourced and handpicked', 'Direct from local cooperatives']
  },
  {
    id: 'idlissn', nom: 'iZRI.Idlissn', devise: 'Books · Stories of Tamazirt',
    court: 'The books of Youssef Jehbali, to read page by page.',
    image: 'assets/izri/adliss.jpg', logo: 'assets/izri/logo-idlissn.png',
    lien: 'idlissn.html', entrer: 'Enter the library'
  },
  {
    id: 'tiwllafin', nom: 'iZRI.Tiwllafin', devise: 'Visual Art & Photography',
    court: 'The soul of Amazigh culture through the lens.',
    image: 'assets/izri/pic.jpg', grande: 'assets/izri/pic-grand.jpg',
    logo: 'assets/izri/logo-pic.png', logoGrand: 'assets/izri/logo-pic-grand.png', variante: 'sombre',
    description: 'A visual journey through the soul of Amazigh culture. Our lens captures the poetry of everyday life, the dignity of our elders, and the timeless beauty of our landscapes. Black and white compositions meet contemporary perspectives.',
    points: ['Fine art photography collections', 'Documentary series on Amazigh life', 'Editorial and artistic collaborations', 'Exhibition curation']
  },
  {
    id: 'artisanal', nom: 'iZRI.Artisanat', devise: 'Handmade Heritage',
    court: 'Taznakht carpets and crafts handed down through generations.',
    image: 'assets/izri/artisanal.jpg', grande: 'assets/izri/artisanal-grand.jpg',
    logo: 'assets/izri/logo-artisanal.png', logoGrand: 'assets/izri/logo-artisanal-grand.png', variante: 'sombre',
    description: 'Every thread tells a story. From the iconic Taznakht carpets, where geometric symbols encode ancient wisdom, to curated vintage jackets that bridge generations — we celebrate craftsmanship as a living art form.',
    points: ['Authentic Taznakht carpets', 'Curated vintage collection', 'Artisan partnerships', 'Custom commissions']
  },
  {
    id: 'community', nom: 'iZRI.Community', devise: 'Dialogue & Connection',
    court: 'A gathering space for those who share our vision.',
    image: 'assets/izri/community.jpg', grande: 'assets/izri/community-grand.jpg',
    logo: 'assets/izri/logo-community.png', logoGrand: 'assets/izri/logo-community-grand.png', variante: 'clair',
    description: 'A gathering space for those who share our vision. Here, conversations become bridges between cultures, and stories become the fabric of our collective memory. Join us in building a community rooted in respect, curiosity, and shared heritage.',
    points: ['Cultural articles and essays', 'Community events and gatherings', 'Educational initiatives', 'Cross-cultural dialogues']
  }
];

const lienFenetre = f => f.lien || 'fenetre.html?f=' + f.id;

function carteFenetre(f, ici) {
  const a = document.createElement('a');
  a.className = 'fenetre' + (ici ? ' ici' : '');
  a.href = lienFenetre(f);
  a.innerHTML = `<div class="vue"></div><div class="cartouche"><img class="embleme" alt="">
    <h3></h3><p class="devise"></p><p class="desc"></p><span class="entrer"></span></div>`;
  a.querySelector('.vue').style.backgroundImage = `url('${f.image}')`;
  a.querySelector('.embleme').src = f.logo;
  a.querySelector('h3').textContent = f.nom;
  a.querySelector('.devise').textContent = f.devise;
  a.querySelector('.desc').textContent = f.court;
  a.querySelector('.entrer').textContent = f.entrer || 'Discover';
  return a;
}

// Fills every <div data-fenetres="id-of-current-window|*"> with the window cards
function remplirFenetres() {
  document.querySelectorAll('[data-fenetres]').forEach(z => {
    const ici = z.dataset.fenetres, sauf = z.dataset.sauf;
    FENETRES.filter(f => f.id !== sauf).forEach(f => z.appendChild(carteFenetre(f, f.id === ici)));
  });
}

const ICONES = {
  Instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
  Facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  Twitter: '<path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>'
};

// Social links of the group (an empty link hides the icon)
const RESEAUX = { Instagram: 'https://www.instagram.com/izri_grp/', Facebook: '', Twitter: '' };

function remplirPied() {
  const p = document.querySelector('footer.pied-accueil');
  if (!p) return;
  const liens = [['About', 'index.html#about'], ...FENETRES.map(f => [f.nom, lienFenetre(f)])]
    .map(([n, h]) => `<a href="${h}">${n}</a>`).join('');
  const reseaux = Object.entries(ICONES)
    .filter(([n]) => RESEAUX[n])
    .map(([n, svg]) => `<a href="${RESEAUX[n]}" target="_blank" rel="noopener" aria-label="${n}"><svg viewBox="0 0 24 24">${svg}</svg></a>`).join('');
  p.innerHTML = `<a href="index.html"><img class="logo" src="assets/logo-izri-clair.png" alt="iZRI"></a>
    <blockquote>"From the gaze of our ancestors to the vision of tomorrow — we carry the light of Tamazight across generations."</blockquote>
    <div class="ligne"></div>
    <nav class="liens">${liens}</nav>
    <div class="reseaux">${reseaux}</div>
    <div class="bas"><p>© ${new Date().getFullYear()} iZRI Cultural Group. All rights reserved.</p>
      <p class="racines">Rooted in South-East Morocco • Amazigh Heritage</p></div>`;
}
