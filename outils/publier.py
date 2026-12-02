#!/usr/bin/env python3
"""Publie automatiquement les PDF déposés dans le dossier a-publier/.

Pour chaque PDF de a-publier/ :
  - le titre du livre = le nom du fichier (ex. « TAMAZIRT - L'homme et sa terre.pdf ») ;
    pour un autre auteur : « Titre -- Auteur.pdf » ;
  - le PDF est rangé dans pdf/<id>.pdf (gardé dans le dépôt, jamais mis en ligne) ;
  - il est converti avec pdf_vers_livre.py (texte, chapitres, images, couverture) et ajouté à livres/index.json.

    python3 outils/publier.py              # convertit les PDF de a-publier/
    python3 outils/publier.py --refaire ID # reconvertit pdf/ID.pdf (ex. après avoir ajouté des bandeaux sur les yeux)
    python3 outils/publier.py --retirer ID # retire le livre du site (liste, texte, images et PDF)

Retirer un livre, encore plus simple : supprime son PDF dans pdf/ ; le livre disparaît du site
(au prochain lancement de publier.py, ou tout de suite si outils/serveur.py tourne).
Seuls les livres ajoutés depuis a-publier/ sont concernés (TAMAZIRT n'a pas de PDF dans pdf/ et reste).

Sur ton ordinateur, outils/serveur.py le lance tout seul dès qu'un PDF arrive.
C'est aussi ce que lance GitHub (.github/workflows/publier-livres.yml) à chaque push.
"""
import json, os, re, shutil, subprocess, sys, unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
AUTEUR = 'Youssef Jehbali'
DEPOT, ARCHIVE, INDEX = RACINE / 'a-publier', RACINE / 'pdf', RACINE / 'livres' / 'index.json'


AR_LATIN = dict(zip('ابتثجحخدذرزسشصضطظعغفقكلمنهويىةءأإآؤئ',
                    ['a', 'b', 't', 'th', 'j', 'h', 'kh', 'd', 'dh', 'r', 'z', 's', 'sh', 's', 'd', 't', 'z', 'a', 'gh', 'f',
                     'q', 'k', 'l', 'm', 'n', 'h', 'w', 'y', 'a', 'a', '', 'a', 'i', 'a', 'o', 'i']))


def slug(t):
    t = ''.join(AR_LATIN.get(c, c) for c in t)          # titre arabe -> lettres latines (ex. hkayat-mn-alatls)
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')[:60].strip('-') or 'livre'


def lire_index():
    return json.loads(INDEX.read_text('utf-8')) if INDEX.exists() else []


def ecrire_index(livres):
    INDEX.write_text(json.dumps(livres, ensure_ascii=False, indent=1), 'utf-8')


def convertir(pdf, id_, titre, auteur):
    print(f'\n=== {titre} ({id_}) ===', flush=True)
    subprocess.run([sys.executable, str(RACINE / 'outils' / 'pdf_vers_livre.py'), str(pdf),
                    '--id', id_, '--titre', titre, '--auteur', auteur], check=True,
                   env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
    livres = lire_index()          # on note d'où vient le livre : supprimer ce PDF le retirera du site
    for l in livres:
        if l['id'] == id_: l['pdf'] = 'pdf/' + id_ + '.pdf'
    ecrire_index(livres)


def retirer(id_, garder_pdf=False):
    livres = lire_index()
    reste = [l for l in livres if l['id'] != id_]
    if len(reste) == len(livres) and not (RACINE / 'livres' / id_).exists():
        print(f'{id_} : livre introuvable.'); return []
    titre = next((l['titre'] for l in livres if l['id'] == id_), id_)
    ecrire_index(reste)
    shutil.rmtree(RACINE / 'livres' / id_, ignore_errors=True)
    if not garder_pdf:
        (ARCHIVE / (id_ + '.pdf')).unlink(missing_ok=True)
    print(f'Retiré : {titre}', flush=True)
    return [titre]


def synchroniser():
    """Retire les livres dont le PDF a été supprimé de pdf/."""
    faits = []
    for l in lire_index():
        if l.get('pdf') and not (RACINE / l['pdf']).exists():
            faits += retirer(l['id'], garder_pdf=True)
    return faits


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
    if args[:1] == ['--refaire'] and len(args) > 1:
        faits = refaire(args[1])
    elif args[:1] == ['--retirer'] and len(args) > 1:
        faits = retirer(args[1]); print('\nLivres retirés :', ', '.join(faits) if faits else 'aucun'); sys.exit()
    else:
        retires = synchroniser()
        faits = nouveaux()
    print('\nLivres publiés :', ', '.join(faits) if faits else 'aucun')
    (RACINE / '.livres-publies.txt').write_text(', '.join(faits), 'utf-8')
