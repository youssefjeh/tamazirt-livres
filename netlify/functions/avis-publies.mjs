// Liste publique : seulement les avis validés, sans les e-mails. Utilisée par assets/avis.js.
import { tousLesAvis, json } from '../lib/avis.mjs';

export default async () => {
  const l = (await tousLesAvis())
    .filter(a => a.statut === 'publie')
    .map(({ fenetre, nom, ville, pays, note, texte, date }) => ({ fenetre, nom, ville, pays, note, texte, date }));
  return json(l, 200, { 'Cache-Control': 'no-cache' });
};

export const config = { path: '/api/avis' };
