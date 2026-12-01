# Bibliothèque de lecture

Site statique (HTML + CSS + JS, aucune base de données) : une bibliothèque et une liseuse
qui découpe le texte en petites pages adaptées à l'écran (téléphone, tablette, ordinateur).

## Contenu
- `index.html` : la bibliothèque (liste des livres, progression de lecture).
- `lire.html?livre=<id>` : la liseuse (pages, glisser/toucher les bords/flèches du clavier,
  chapitres, taille du texte, thèmes clair/sépia/sombre, reprise à la dernière page lue).
- `livres/index.json` : la liste des livres.
- `livres/<id>/livre.json` : le texte d'un livre (chapitres -> paragraphes).
- `outils/pdf_vers_livre.py` : convertit un PDF en `livre.json`.

## Ajouter un livre depuis un PDF
    python3 outils/pdf_vers_livre.py mon-livre.pdf --id mon-livre --titre "Mon livre" --auteur "Mon nom"
Il faut : `pip install pypdf pillow`. Les images du PDF sont placées à leur endroit dans le texte, et la première image sert de couverture.
Relis ensuite `livres/mon-livre/livre.json` : on peut y corriger un paragraphe ou un titre à la main.
Couverture optionnelle : mets une image dans `livres/mon-livre/` et ajoute `"couverture": "cover.jpg"` dans `livres/index.json`.

## Tester en local
    python3 -m http.server 8000     # puis ouvrir http://localhost:8000

## Héberger
N'importe quel hébergeur de fichiers statiques : GitHub Pages, Netlify, Cloudflare Pages,
Vercel, ou un simple serveur (nginx/Apache). Il suffit d'envoyer tout le dossier.
