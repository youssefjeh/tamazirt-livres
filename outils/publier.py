#!/usr/bin/env python3
"""Publie automatiquement les PDF déposés dans le dossier a-publier/.

Pour chaque PDF de a-publier/ :
  - le titre du livre = le nom du fichier (ex. « TAMAZIRT - L'homme et sa terre.pdf ») ;
    pour un autre auteur : « Titre -- Auteur.pdf » ;
  - le PDF est rangé dans pdf/<id>.pdf (gardé dans le dépôt, jamais mis en ligne) ;
  - il est converti avec pdf_vers_livre.py (texte, chapitres, images, couverture) et ajouté à livres/index.json.

    python3 outils/publier.py              # convertit les PDF de a-publier/
    python3 outils/publier.py --refaire ID # reconvertit pdf/ID.pdf (ex. après avoir ajouté des bandeaux sur les yeux)

Sur ton ordinateur, outils/serveur.py le lance tout seul dès qu'un PDF arrive.
C'est aussi ce que lance GitHub (.github/workflows/publier-livres.yml) à chaque push.
"""
import json, os, re, subprocess, sys, unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
AUTEUR = 'Youssef Jehbali'
DEPOT, ARCHIVE, INDEX = RACINE / 'a-publier', RACINE / 'pdf', RACINE / 'livres' / 'index.json'


def slug(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')[:60].strip('-') or 'livre'


def convertir(pdf, id_, titre, auteur):
    print(f'\n=== {titre} ({id_}) ===', flush=True)
    subprocess.run([sys.executable, str(RACINE / 'outils' / 'pdf_vers_livre.py'), str(pdf),
                    '--id', id_, '--titre', titre, '--auteur', auteur], check=True,
                   env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})


def nouveaux():
    faits = []
    for pdf in sorted(p for p in DEPOT.glob('*') if p.suffix.lower() == '.pdf'):
        nom = re.sub(r'[_]+', ' ', pdf.stem).strip()
        titre, _, auteur = nom.partition(' -- ')
        titre, auteur = titre.strip(), (auteur.strip() or AUTEUR)
        id_ = slug(titre)
        ARCHIVE.mkdir(exist_ok=True)
        dest = ARCHIVE / (id_ + '.pdf')
        pdf.replace(dest)
        try:
            convertir(dest, id_, titre, auteur)
            faits.append(titre)
        except subprocess.CalledProcessError:
            print(f'ÉCHEC pour « {titre} » : le PDF est peut-être scanné (images seulement).')
    return faits


def refaire(id_):
    pdf = ARCHIVE / (id_ + '.pdf')
    if not pdf.exists():
        print(f'{id_} : pas de PDF dans pdf/, rien à refaire.'); return []
    livres = json.loads(INDEX.read_text('utf-8')) if INDEX.exists() else []
    e = next((l for l in livres if l['id'] == id_), {})
    convertir(pdf, id_, e.get('titre', id_), e.get('auteur', AUTEUR))
    return [e.get('titre', id_)]


if __name__ == '__main__':
    args = sys.argv[1:]
    faits = refaire(args[1]) if args[:1] == ['--refaire'] and len(args) > 1 else nouveaux()
    print('\nLivres publiés :', ', '.join(faits) if faits else 'aucun')
    (RACINE / '.livres-publies.txt').write_text(', '.join(faits), 'utf-8')
