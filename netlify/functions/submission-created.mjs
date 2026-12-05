// Netlify lance cette fonction toute seule à chaque formulaire envoyé (et vérifié, pas spam).
// - formulaire « avis » : rangé « en attente », visible sur le site seulement après validation dans /admin.html
// - formulaire « commande » (page Akal) : rangé « nouvelle » dans l'onglet Commandes de /admin.html
import { magasin, nettoyer, nettoyerCommande, telephoneOk, instagramOk } from '../lib/avis.mjs';
import { mailCommande, mailAvis, envoyer } from '../lib/mail.mjs';

export default async (req) => {
  const corps = await req.json().catch(() => ({}));
  const p = corps.payload || corps;
  const champs = p.data || {};
  const formulaire = p.form_name || champs['form-name'];
  if (champs['pot-de-miel']) return new Response('ignoré');

  if (formulaire === 'avis') {
    const avis = nettoyer(champs, p.id, p.created_at);
    if (!avis.nom || !avis.texte) return new Response('incomplet');
    await magasin('avis').setJSON(avis.id, avis);
    await envoyer(mailAvis(avis));
    return new Response('ok');
  }
  if (formulaire === 'commande') {
    const c = nettoyerCommande(champs, p.id, p.created_at);
    if (c.telephone && !telephoneOk(c.telephone)) c.telephone = '';
    if (c.instagram && !instagramOk(c.instagram.replace(/^@+/, ''))) c.instagram = '';
    if (!c.nom || (!c.instagram && !c.telephone)) return new Response('incomplet');
    if (c.produit === 'Other' && !c.message) return new Response('incomplet');
    await magasin('commandes').setJSON(c.id, c);
    await envoyer(mailCommande(c));
    return new Response('ok');
  }
  return new Response('ignoré');
};
