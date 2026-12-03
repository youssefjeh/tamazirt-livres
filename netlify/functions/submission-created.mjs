// Netlify lance cette fonction toute seule à chaque avis envoyé (et vérifié, pas spam) par le formulaire « avis ».
// L'avis est rangé « en attente » : il n'apparaît sur le site qu'après validation dans la page admin.
import { magasin, nettoyer } from '../lib/avis.mjs';

export default async (req) => {
  const corps = await req.json().catch(() => ({}));
  const p = corps.payload || corps;
  if ((p.form_name || p.data?.['form-name']) !== 'avis') return new Response('ignoré');
  const champs = p.data || {};
  if (champs['pot-de-miel']) return new Response('ignoré');
  const avis = nettoyer(champs, p.id, p.created_at);
  if (!avis.nom || !avis.texte) return new Response('incomplet');
  await magasin().setJSON(avis.id, avis);
  return new Response('ok');
};
