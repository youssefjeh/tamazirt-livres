// Page admin : avis (publier, masquer, supprimer) et commandes (traiter, rouvrir, supprimer).
// Protégée par mot de passe. ?type=commandes pour les commandes, sinon les avis.
import { magasin, tousLesAvis, json, motDePasseOk } from '../lib/avis.mjs';

const STATUTS = {
  avis: { publier: 'publie', masquer: 'attente' },
  commandes: { traiter: 'traitee', rouvrir: 'nouvelle' }
};

export default async (req) => {
  if (!process.env.ADMIN_MOT_DE_PASSE) return json({ erreur: 'config' }, 503);
  if (!motDePasseOk(req)) {
    await new Promise(r => setTimeout(r, 1500)); // ralentit ceux qui essaient de deviner
    return json({ erreur: 'mot de passe' }, 401);
  }
  const type = new URL(req.url).searchParams.get('type') === 'commandes' ? 'commandes' : 'avis';
  const pasDeCache = { 'Cache-Control': 'no-store' };
  if (req.method === 'GET') return json(await tousLesAvis(type), 200, pasDeCache);
  if (req.method !== 'POST') return json({ erreur: 'méthode' }, 405);

  const { action, id } = await req.json().catch(() => ({}));
  const s = magasin(type);
  const element = id && await s.get(String(id), { type: 'json' });
  if (!element) return json({ erreur: 'introuvable' }, 404);
  if (action === 'supprimer') await s.delete(element.id);
  else if (STATUTS[type][action]) {
    element.statut = STATUTS[type][action];
    await s.setJSON(element.id, element);
  } else return json({ erreur: 'action' }, 400);
  return json({ ok: true }, 200, pasDeCache);
};

export const config = { path: '/api/admin' };
