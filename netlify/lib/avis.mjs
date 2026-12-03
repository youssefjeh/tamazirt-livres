// Outils partagés par les fonctions des avis (netlify/functions).
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

export const FENETRES = ['izri', 'idlissn', 'tiwllafin', 'akal', 'artisanal', 'community'];

// Tous les avis sont rangés dans le magasin « avis » de Netlify Blobs, un avis par clé.
export const magasin = () => getStore({ name: 'avis', consistency: 'strong' });

const court = (v, max) => String(v ?? '').trim().slice(0, max);

// Transforme les champs du formulaire en avis propre (statut « attente » : pas encore publié).
export function nettoyer(champs, id, date) {
  const note = Math.min(5, Math.max(1, parseInt(champs.note, 10) || 5));
  const fenetre = FENETRES.includes(champs.fenetre) ? champs.fenetre : 'izri';
  return {
    id: court(id, 80) || crypto.randomUUID(),
    fenetre,
    nom: court(champs.name || champs.nom, 60),
    ville: court(champs.ville, 60),
    note,
    texte: court(champs.texte, 800),
    email: court(champs.email, 120),
    date: date || new Date().toISOString(),
    statut: 'attente'
  };
}

export async function tousLesAvis() {
  const s = magasin();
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
