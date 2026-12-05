// Outils partagés par les fonctions des avis et des commandes (netlify/functions).
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

export const FENETRES = ['izri', 'idlissn', 'tiwllafin', 'akal', 'artisanal', 'community'];

// Tous les avis sont rangés dans le magasin « avis » de Netlify Blobs, un avis par clé.
// Les commandes (formulaire « commande » de la page Akal) sont dans le magasin « commandes ».
export const magasin = (nom = 'avis') => getStore({ name: nom === 'commandes' ? 'commandes' : 'avis', consistency: 'strong' });

const court = (v, max) => String(v ?? '').trim().slice(0, max);
// Pays : code ISO à 2 lettres (MA, FR…), le nom est affiché dans la langue du lecteur
const codePays = v => /^[A-Z]{2}$/.test(String(v || '').trim()) ? String(v).trim() : '';

// Transforme les champs du formulaire en avis propre (statut « attente » : pas encore publié).
export function nettoyer(champs, id, date) {
  const note = Math.min(5, Math.max(1, parseInt(champs.note, 10) || 5));
  const fenetre = FENETRES.includes(champs.fenetre) ? champs.fenetre : 'izri';
  return {
    id: court(id, 80) || crypto.randomUUID(),
    fenetre,
    nom: court(champs.name || champs.nom, 60),
    ville: court(champs.ville, 80),
    pays: codePays(champs.pays),
    note,
    texte: court(champs.texte, 800),
    email: court(champs.email, 120),
    date: date || new Date().toISOString(),
    statut: 'attente'
  };
}

// Commande envoyée depuis la page Akal (statut « nouvelle » jusqu'à ce que tu la marques traitée).
// Phone: digits, spaces, + - . ( ) and 8 to 15 digits; Instagram: letters, digits, . and _
export const telephoneOk = t => /^[+\d\s().-]+$/.test(t) && /^\d{8,15}$/.test(t.replace(/\D/g, ''));
export const instagramOk = i => /^[A-Za-z0-9._]{1,30}$/.test(i);
export const PRODUITS = ['Saffron 1 g', 'Saffron 2 g', 'Saffron 5 g', 'Other'];
export function nettoyerCommande(champs, id, date) {
  const produit = PRODUITS.includes(champs.produit) ? champs.produit : 'Other';
  return {
    id: court(id, 80) || crypto.randomUUID(),
    nom: court(champs.name || champs.nom, 60),
    instagram: court(champs.instagram, 40).replace(/^@+/, '').replace(/[^A-Za-z0-9._]/g, ''),
    telephone: court(champs.telephone, 30),
    ville: court(champs.ville, 80),
    pays: codePays(champs.pays),
    adresse: court(champs.adresse, 200),
    produit,
    quantite: Math.min(50, Math.max(1, parseInt(champs.quantite, 10) || 1)),
    message: court(champs.message, 600),
    date: date || new Date().toISOString(),
    statut: 'nouvelle'
  };
}

export async function tousLesAvis(nom = 'avis') {
  const s = magasin(nom);
  const { blobs } = await s.list();
  const l = await Promise.all(blobs.map(b => s.get(b.key, { type: 'json' })));
  return l.filter(Boolean).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export const json = (donnees, statut = 200, entetes = {}) =>
  new Response(JSON.stringify(donnees), { status: statut, headers: { 'Content-Type': 'application/json; charset=utf-8', ...entetes } });

// Mot de passe admin : variable d'environnement ADMIN_MOT_DE_PASSE réglée dans Netlify (jamais dans le code).
export function motDePasseOk(req) {
  const attendu = process.env.ADMIN_MOT_DE_PASSE || '';
  const donne = req.headers.get('x-admin-mot-de-passe') || '';
  if (attendu.length < 8 || !donne) return false;
  const h = v => createHash('sha256').update(v).digest();
  return timingSafeEqual(h(attendu), h(donne));
}
