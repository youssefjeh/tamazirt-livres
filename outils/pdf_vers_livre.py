#!/usr/bin/env python3
"""Convertit un PDF (texte, pas scanné) en livre pour la liseuse.

Usage :
    python3 outils/pdf_vers_livre.py mon-livre.pdf --id mon-livre --titre "Mon livre" --auteur "Youssef"

Crée livres/<id>/livre.json et ajoute le livre à livres/index.json.
Les chapitres sont repérés par une ligne qui commence par « Chapitre », « Partie »,
ou qui ne contient qu'un chiffre romain (I, II, III…). Change le motif avec --chapitre.
Les images du PDF sont extraites dans livres/<id>/img/ et placées à leur endroit dans le texte
(la première image de la première page sert de couverture). Option --sans-images pour les ignorer.
Besoin de : pip install pypdf pillow   (pdftotext est utilisé pour le texte s'il est installé)
"""
import argparse, hashlib, json, re, shutil, subprocess, sys
from collections import Counter, defaultdict
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
MOTIF_DEFAUT = (r'^\s*(chapitre|chap\.|partie|prologue|[ée]pilogue|introduction|avant-propos|pr[ée]face|postface|'
                r'conclusion|remerciements|sommaire|table des mati[èe]res)\b.*$|^\s*(?-i:[IVXLC]{1,7})\.?\s*$')
# Titre « nu » (sans texte après le numéro) : le vrai titre est sur la ligne suivante
TITRE_NU = re.compile(r'^\s*((chapitre|chap\.|partie)\s*([0-9]+|[IVXLC]+|premier|première|un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)?'
                      r'|prologue|[ée]pilogue|introduction|avant-propos|pr[ée]face|postface|conclusion|(?-i:[IVXLC]{1,7}))\s*[.:—–-]?\s*$', re.I)
IGNORER = re.compile(r'^\s*(sommaire|table des mati[èe]res)\b', re.I)


def nettoyer_titre(t):
    return re.sub(r'\s*[.…·_]{3,}\s*\d*\s*$', '', t).strip()   # points de conduite + n° de page du sommaire


def extraire_pages(pdf):
    if shutil.which('pdftotext'):
        out = subprocess.run(['pdftotext', '-enc', 'UTF-8', str(pdf), '-'], capture_output=True, check=True).stdout
        return out.decode('utf-8', 'replace').split('\f')
    from pypdf import PdfReader
    return [p.extract_text() or '' for p in PdfReader(str(pdf)).pages]


IMG = re.compile(r'^\[\[IMG:([^|\]]+)\|(\d+)\|(\d+)\]\]$')


def extraire_images(pdf, dossier_img, taille_max=1400):
    """Pour chaque page : liste de (fraction du texte de la page située au-dessus de l'image, nom, l, h)."""
    from pypdf import PdfReader
    lecteur = PdfReader(str(pdf))
    trouvees, vues = [], defaultdict(set)          # vues : empreinte -> pages (pour ignorer logos/ornements répétés)
    for num, page in enumerate(lecteur.pages):
        textes, places = [], {}
        def op_avant(op, args, cm, tm):
            if op == b'Do' and args:
                places.setdefault(str(args[0]).lstrip('/'), (cm[5] + max(cm[3], 0), abs(cm[3])))
        def txt(t, cm, tm, font, size):
            if t.strip():
                textes.append((len(t.strip()), cm[3] * tm[5] + cm[5]))
        try:
            page.extract_text(visitor_operand_before=op_avant, visitor_text=txt)
            images = list(page.images)
        except Exception as e:
            print(f'  (page {num + 1} : images illisibles, ignorées : {e})'); trouvees.append([]); continue
        total = sum(n for n, _ in textes) or 1
        res = []
        for k, im in enumerate(images):
            try:
                pil = im.image
            except Exception:
                continue
            if pil is None or pil.width < 120 or pil.height < 120:
                continue                                    # trop petite : décoration
            empreinte = hashlib.md5(im.data).hexdigest()
            vues[empreinte].add(num)
            cle = Path(im.name).stem
            haut, _ = places.get(cle, (None, 0))
            frac = 0.0 if haut is None else sum(n for n, y in textes if y > haut) / total
            if pil.mode in ('RGBA', 'LA', 'P'):
                pil = pil.convert('RGBA'); fond = __import__('PIL.Image', fromlist=['Image']).new('RGB', pil.size, 'white')
                fond.paste(pil, mask=pil.split()[-1]); pil = fond
            elif pil.mode != 'RGB':
                pil = pil.convert('RGB')
            pil.thumbnail((taille_max, taille_max))
            nom = f'p{num + 1:03d}-{k + 1}.jpg'
            pil.save(dossier_img / nom, 'JPEG', quality=82, optimize=True)
            res.append((frac, nom, pil.width, pil.height, empreinte))
        trouvees.append(res)
    repetees = {e for e, pg in vues.items() if len(pg) >= 3}
    for res in trouvees:
        for r in [r for r in res if r[4] in repetees]:
            (dossier_img / r[1]).unlink(missing_ok=True); res.remove(r)
    return [[r[:4] for r in res] for res in trouvees]


def inserer_images(pages, images):
    """Ajoute une ligne [[IMG:nom|l|h]] dans le texte de chaque page, à la hauteur de l'image."""
    out = []
    for i, texte in enumerate(pages):
        imgs = sorted(images[i]) if i < len(images) else []
        if not imgs: out.append(texte); continue
        lignes = texte.splitlines()
        total = sum(len(l.strip()) for l in lignes) or 1
        nouv, acc, j = [], 0, 0
        fin_phrase = True
        for l in lignes:
            # on attend la fin d'une phrase pour ne pas couper un paragraphe au milieu
            while j < len(imgs) and acc >= imgs[j][0] * total - 1 and fin_phrase:
                nouv += ['', '[[IMG:%s|%d|%d]]' % imgs[j][1:], '']; j += 1
            nouv.append(l); acc += len(l.strip())
            fin_phrase = not l.strip() or bool(re.search(r'[.!?»…]\s*$', l.strip()))
        nouv += sum((['', '[[IMG:%s|%d|%d]]' % im[1:], ''] for im in imgs[j:]), [])
        out.append('\n'.join(nouv))
    return out


def nettoyer(pages, motif):
    """Retire numéros de page et en-têtes/pieds répétés."""
    bords = Counter()
    for p in pages:
        lignes = [l.strip() for l in p.splitlines() if l.strip()]
        for l in lignes[:1] + lignes[-1:]:
            bords[re.sub(r'\d+', '#', l)] += 1
    repetes = {k for k, n in bords.items() if n >= max(3, len(pages) // 4)}
    lignes = []
    for p in pages:
        for l in p.splitlines():
            s = l.strip()
            if re.fullmatch(r'[-–—\s]*\d{1,4}[-–—\s]*', s) or (re.sub(r'\d+', '#', s) in repetes and not motif.match(s)):
                continue
            lignes.append(l.rstrip())
        lignes.append('')
    return lignes


MOTS_OUTILS = set('de du des la le les un une et à en par pour que qui dans sur avec même au aux ou ne se sa son ses'.split())


def est_intertitre(s, ligne_suiv, suiv):
    """Une ligne courte est un intertitre si le texte qui suit commence une nouvelle phrase
    (ou si c'est la suite courte du même titre), et si elle ne finit pas par un petit mot (« de », « par »…)."""
    suite_titre = bool(ligne_suiv) and ligne_suiv[:1].islower() and len(ligne_suiv) < 30 and not re.search(r'[.,;:!?»…]$', ligne_suiv)
    if suiv[:1].islower() and not suite_titre:
        return False
    dernier = s.split()[-1].lower() if s.split() else ''
    return dernier not in MOTS_OUTILS or '—' in s


def en_paragraphes(lignes, motif):
    """Regroupe les lignes en paragraphes. Une ligne isolée (titre) ou un titre de chapitre
    devient son propre paragraphe. Nouveau paragraphe après une ligne courte qui finit
    une phrase (la dernière ligne d'un paragraphe est rarement pleine)."""
    longueurs = sorted(len(l.strip()) for l in lignes if len(l.strip()) > 20)
    pleine = longueurs[int(len(longueurs) * 0.8)] if longueurs else 60
    paras, cur, titre_attendu = [], [], False
    def couper():
        nonlocal cur
        if cur: paras.append(cur); cur = []
    for i, l in enumerate(lignes):
        s = l.strip()
        if not s:
            couper(); continue
        suiv = next((x.strip() for x in lignes[i + 1:i + 3] if x.strip()), '')
        if paras and paras[-1][0].startswith('## ') and not cur and s[:1].islower() and len(s) < 30 \
                and not re.search(r'[.,;:!?»…]$', s) and lignes[i - 1].strip():
            paras[-1][0] += ' ' + s; continue                     # intertitre sur deux lignes
        if IMG.match(s):
            couper(); paras.append([s]); titre_attendu = False; continue
        if len(s) < 80 and s[:1].isupper() and motif.match(s):
            couper(); paras.append([s]); titre_attendu = True; continue
        if titre_attendu and not cur and paras and s[:1].islower() and len(s) < 40 and not re.search(r'[.,;]$', paras[-1][-1]):
            paras[-1].append(s); continue                          # titre coupé sur deux lignes
        if titre_attendu and not cur and len(s) < pleine * 0.85 and not re.search(r'[.,;]$', s):
            paras.append([s]); titre_attendu = False; continue   # titre du chapitre sous « Chapitre N »
        titre_attendu = False
        # intertitre : ligne courte isolée, sans ponctuation finale, au début d'un paragraphe
        if (not cur and s[:1].isupper() and len(s) < min(60, pleine * 0.7) and not re.search(r'[.,;:!?»…]$', s)
                and not IMG.match(s) and est_intertitre(s, lignes[i + 1].strip() if i + 1 < len(lignes) else '', suiv)):
            paras.append(['## ' + s]); continue
        if cur and l[:1] in (' ', '\t') and len(l) - len(l.lstrip()) >= 2:
            couper()
        cur.append(s)
        if re.search(r'[.!?»…:"]\s*$', s) and len(s) < pleine * 0.85:
            couper()
    couper()
    out = []
    for p in paras:
        txt = ''
        for s in p:
            if txt.endswith('-') and s[:1].islower():
                txt = txt[:-1] + s            # mot coupé en fin de ligne
            else:
                txt = (txt + ' ' + s).strip()
        out.append(re.sub(r'\s+', ' ', txt))
    return out


def main():
    a = argparse.ArgumentParser()
    a.add_argument('pdf'); a.add_argument('--id', required=True); a.add_argument('--titre', required=True)
    a.add_argument('--auteur', default=''); a.add_argument('--chapitre', default=MOTIF_DEFAUT)
    a.add_argument('--couleur', default=''); a.add_argument('--sans-images', action='store_true')
    o = a.parse_args()
    dossier = RACINE / 'livres' / o.id
    dossier.mkdir(parents=True, exist_ok=True)
    pages = extraire_pages(o.pdf)
    if o.auteur:   # signature de l'auteur répétée sur certaines pages
        pages = ['\n'.join(l for l in pg.splitlines() if not (len(l.strip()) < 60 and l.strip().lower().startswith(o.auteur.lower())))
                 for pg in pages]
    couverture = None
    if not o.sans_images:
        dossier_img = dossier / 'img'
        shutil.rmtree(dossier_img, ignore_errors=True); dossier_img.mkdir()
        try:
            images = extraire_images(o.pdf, dossier_img)
        except ImportError:
            sys.exit('Pour les images, installe : pip install pypdf pillow   (ou relance avec --sans-images)')
        if images and images[0]:
            couverture = 'img/' + images[0][0][1]
            if len(pages[0].strip()) < 300: images[0] = images[0][1:]   # page de couverture : pas besoin de la répéter dans le texte
        # bandeaux noirs sur les yeux : livres/<id>/bandeaux-yeux.json  {"p018-1": [[cx, cy, largeur], ...]}
        fb = dossier / 'bandeaux-yeux.json'
        if fb.exists():
            from PIL import Image, ImageDraw
            for nom, barres in json.loads(fb.read_text('utf-8')).items():
                f = dossier_img / (nom + '.jpg')
                if not f.exists(): continue
                im = Image.open(f).convert('RGB'); d = ImageDraw.Draw(im)
                for cx, cy, w in barres:
                    d.rectangle([cx - w * .625, cy - max(3, w * .2), cx + w * .625, cy + max(3, w * .2)], fill='black')
                im.save(f, 'JPEG', quality=85)
            print('bandeaux sur les yeux appliqués')
        pages = inserer_images(pages, images)
        print(f'{sum(len(x) for x in images)} images placées dans le texte')

    motif = re.compile(o.chapitre, re.I if o.chapitre == MOTIF_DEFAUT else 0)
    paras = en_paragraphes(nettoyer(pages, motif), motif)
    chapitres, cur = [], {'titre': 'Début', 'paragraphes': []}
    i = 0
    while i < len(paras):
        p = nettoyer_titre(paras[i]) if len(paras[i]) < 120 else paras[i]
        if len(p) < 80 and p[:1].isupper() and motif.match(p):
            if cur['paragraphes'] and not (len(chapitres) == 0 and sum(len(x) for x in cur['paragraphes'] if isinstance(x, str)) < 200):
                chapitres.append(cur)
            titre, sur = p, ''
            # « Chapitre 1 » suivi d'un titre court sur la ligne suivante
            # (seulement si la ligne suivante n'est pas elle-même un titre, ex. dans le sommaire)
            if TITRE_NU.match(p) and i + 1 < len(paras):
                suiv = nettoyer_titre(paras[i + 1])
                if len(suiv) < 70 and not suiv.endswith(('.', ',')) and not motif.match(suiv) and not IMG.match(suiv):
                    sur, titre = p, suiv; i += 1
            cur = {'titre': titre, 'surtitre': sur, 'paragraphes': []}
        else:
            m = IMG.match(p)
            cur['paragraphes'].append({'img': 'img/' + m[1], 'l': int(m[2]), 'h': int(m[3])} if m
                                      else {'inter': p[3:]} if p.startswith('## ') else p)
        i += 1
    if cur['paragraphes']: chapitres.append(cur)
    # le sommaire n'est pas un chapitre à lire
    chapitres = [c for c in chapitres if not IGNORER.match(c['titre']) and not IGNORER.match(c.get('surtitre', ''))]
    if not chapitres:
        sys.exit('Aucun texte trouvé : le PDF est peut-être scanné (images). Il faudra un OCR.')

    (dossier / 'livre.json').write_text(json.dumps(
        {'titre': o.titre, 'auteur': o.auteur, 'chapitres': chapitres}, ensure_ascii=False, indent=1), 'utf-8')

    idx_f = RACINE / 'livres' / 'index.json'
    idx = json.loads(idx_f.read_text('utf-8')) if idx_f.exists() else []
    idx = [l for l in idx if l['id'] != o.id]
    entree = {'id': o.id, 'titre': o.titre, 'auteur': o.auteur}
    if o.couleur: entree['couleur'] = o.couleur
    if couverture: entree['couverture'] = couverture
    idx.append(entree)
    idx_f.write_text(json.dumps(idx, ensure_ascii=False, indent=1), 'utf-8')
    mots = sum(len(p.split()) for c in chapitres for p in c['paragraphes'] if isinstance(p, str))
    print(f'OK : {len(chapitres)} chapitres, {mots} mots -> {dossier / "livre.json"}')
    for c in chapitres: print('  -', c.get('surtitre', ''), '|', c['titre'], f"({len(c['paragraphes'])} §)")


if __name__ == '__main__':
    main()
