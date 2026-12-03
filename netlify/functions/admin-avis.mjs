// Page admin : lire tous les avis, les publier, les masquer ou les supprimer. Protégée par mot de passe.
import { magasin, tousLesAvis, json, motDePasseOk } from '../lib/avis.mjs';

export default async (req) => {
  if (!process.env.ADMIN_MOT_DE_PASSE) return json({ erreur: 'config' }, 503);
  if (!motDePasseOk(req)) {
    await new Promise(r => setTimeout(r, 1500)); // ralentit ceux qui essaient de deviner
    return json({ erreur: 'mot de passe' }, 401);
  }
  const pasDeCache = { 'Cache-Control': 'no-store' };
  if (req.method === 'GET') return json(await tousLesAvis(), 200, pasDeCache);
  if (req.method !== 'POST') return json({ erreur: 'méthode' }, 405);

  const { action, id } = await req.json().catch(() => ({}));
  const s = magasin();
  const avis = id && await s.get(String(id), { type: 'json' });
  if (!avis) return json({ erreur: 'introuvable' }, 404);
  if (action === 'supprimer') await s.delete(avis.id);
  else if (action === 'publier' || action === 'masquer') {
    avis.statut = action === 'publier' ? 'publie' : 'attente';
    await s.setJSON(avis.id, avis);
  } else return json({ erreur: 'action' }, 400);
  return json({ ok: true }, 200, pasDeCache);
};

export const config = { path: '/api/admin' };
