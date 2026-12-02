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
                r'conclusion|remerciements|sommaire|table des mati[èe]res)\b.*$|^\s*(?-i:[IVXLC]{1,7})\.?\s*$'
                r'|^\s*(الفصل|الباب|الجزء|القسم|المقدمة|مقدمة|تمهيد|توطئة|التمهيد|الخاتمة|خاتمة|تقديم|الإهداء|إهداء|الفهرس|فهرس|المحتويات)(\s.*)?$')
ORDINAUX_AR = (r'(الأول|الاول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر|'
               r'الحادي عشر|الثاني عشر|الثالث عشر|الرابع عشر|الخامس عشر|[0-9٠-٩]+)')
# Titre « nu » (sans texte après le numéro) : le vrai titre est sur la ligne suivante
TITRE_NU = re.compile(r'^\s*((chapitre|chap\.|partie)\s*([0-9]+|[IVXLC]+|premier|première|un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)?'
                      r'|prologue|[ée]pilogue|introduction|avant-propos|pr[ée]face|postface|conclusion|(?-i:[IVXLC]{1,7})'
                      r'|(الفصل|الباب|الجزء|القسم)(\s+' + ORDINAUX_AR + r')?|المقدمة|مقدمة|تمهيد|التمهيد|توطئة|الخاتمة|خاتمة|تقديم)\s*[.:—–-]?\s*$', re.I)
IGNORER = re.compile(r'^\s*(sommaire|table des mati[èe]res|الفهرس|فهرس|المحتويات)(\s|$)', re.I)

# --- Arabe ---
ARABE = re.compile(r'[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]')
FIN_PHRASE = '.!?»…؟'                # ponctuation de fin de phrase (français + arabe)
PONCT = '.,;:!?»…؟،؛'               # toute ponctuation finale


def est_arabe(c):
    return bool(c) and bool(ARABE.match(c))


def debut_titre(s):
    """Une ligne peut être un titre : majuscule en français, toute lettre en arabe (pas de majuscules)."""
    return s[:1].isupper() or est_arabe(s[:1])


def nettoyer_arabe(t):
    """Texte arabe sorti du PDF : enlève les marques de direction, remet les voyelles courtes à leur place."""
    # pdftotext entoure la ponctuation de marques « gauche à droite » (LRE … PDF) dans le mauvais ordre : on la remet dans l'ordre
    t = re.sub(r'\u202a([^\u202a-\u202c\n]*)\u202c', lambda m: m[1][::-1], t)
    t = re.sub(r'[\u200e\u200f\u202a-\u202e\u2066-\u2069]', '', t)
    t = re.sub(r' +([،؛؟.!:,])', r'\1', t)
    # pdftotext place souvent la voyelle (ُ ً …) une lettre trop tôt : « ُتروى » au lieu de « تُروى »
    if re.search(r'(^|\s)[\u064b-\u0652]', t):
        t = re.sub(r'([\u064b-\u0652]+)([\u0621-\u064a])', r'\2\1', t)
    return t


def langue_du(texte):
    ar = len(ARABE.findall(texte)); lat = len(re.findall(r'[A-Za-zÀ-ÿ]', texte))
    return 'ar' if ar > lat else 'fr'


def nettoyer_titre(t):
    return re.sub(r'\s*[.…·_]{3,}\s*\d*\s*$', '', t).strip()   # points de conduite + n° de page du sommaire


def extraire_pages(pdf):
    avec_pdftotext = bool(shutil.which('pdftotext'))
    if avec_pdftotext:
        out = subprocess.run(['pdftotext', '-enc', 'UTF-8', str(pdf), '-'], capture_output=True, check=True).stdout
        pages = out.decode('utf-8', 'replace').split('\f')
    else:
        from pypdf import PdfReader
        pages = [p.extract_text() or '' for p in PdfReader(str(pdf)).pages]
    if langue_du(''.join(pages)) == 'ar':
        base = [nettoyer_arabe(p) for p in pages]
        if not avec_pdftotext:      # pypdf rend l'arabe mot par mot de gauche à droite : on remet chaque ligne dans l'ordre
            base = ['\n'.join(' '.join(l.split()[::-1]) if est_arabe(next(iter(l.split()), ' ')[-1:]) or
                               est_arabe(next(iter(l.split()), ' ')[:1]) else l for l in p.splitlines()) for p in base]
        plumber = pages_arabe_pdfplumber(pdf)
        # la lecture lettre par lettre est préférée, sauf si elle est nettement plus abîmée
        pages = plumber if plumber and qualite_arabe(plumber) <= qualite_arabe(base) * 1.1 else base
        # une lettre seule (ل ب ك ف) ne fait jamais un mot : elle appartient au mot suivant (« ل كن » -> « لكن »)
        pages = [re.sub(r'(?<!\S)([لبكف]) (?=[\u0621-\u064a])', r'\1', p) for p in pages]
    # 4e de couverture qui répète la couverture : on ne la lit pas
    court = lambda p: re.sub(r'\W+', '', p)
    pages = [p if i == 0 or len(p) > 400 or court(p) != court(pages[0]) else '' for i, p in enumerate(pages)]
    return pages


MARQUE = re.compile(r'[\u064b-\u0655\u0670]+')            # voyelles courtes (harakat)


# Certaines polices (Canva…) dessinent une lettre arabe en deux morceaux : le corps sans points + les points.
# Le PDF donne alors « ں » + « ﮲ » au lieu de « ن ». On recolle chaque point à la lettre qu'il surmonte.
POINTS = {'\ufbb2': 'h1', '\ufbb3': 'b1', '\ufbb4': 'h2', '\ufbb5': 'b2', '\ufbb6': 'h3', '\ufbb7': 'b3'}
DENT = {'h1': 'ن', 'b1': 'ب', 'h2': 'ت', 'h3': 'ث', 'b2': 'ي'}          # corps en « dent » (ٮ) ou corps invisible
CORPS = {'ٮ': DENT, '\x00': DENT, 'ں': {'h1': 'ن'}, 'ى': {'b2': 'ي', **DENT}, 'ح': {'b1': 'ج', 'h1': 'خ'},
         'د': {'h1': 'ذ'}, 'ر': {'h1': 'ز'}, 'س': {'h3': 'ش'}, 'ص': {'h1': 'ض'}, 'ط': {'h1': 'ظ'}, 'ع': {'h1': 'غ'},
         'ڡ': {'h1': 'ف', 'h2': 'ق'}, 'ٯ': {'h2': 'ق', 'h1': 'ف'}, 'ه': {'h2': 'ة'}}


HAMZA = 'ٔ'


def lettre_porteuse(chars, i, corps=None):
    """La lettre que surmonte le petit signe chars[i] (point, hamza, voyelle) : dans le PDF il est écrit
    juste avant (parfois juste après) elle ; sinon, la lettre la plus proche en dessous ou au-dessus."""
    import unicodedata
    pt, x = chars[i], chars[i]['x0']
    def dedans(c, marge): return c['x0'] - marge <= x <= c['x1'] + marge
    proches = [c for c in chars[i + 1:i + 5] + chars[max(0, i - 4):i][::-1]
               if c['text'] not in POINTS and not MARQUE.fullmatch(c['text']) and c['text'].strip()]
    b = next((c for c in proches[:2] if dedans(c, 1.5) and abs(c['top'] - pt['top']) < pt['size'] * .8), None)
    if b is None:
        voisins = [c for c in (corps or chars) if c['text'] not in POINTS and not MARQUE.fullmatch(c['text'])
                   and c['text'].strip() and dedans(c, .3) and abs(c['top'] - pt['top']) < pt['size'] * .8]
        # on préfère un corps sans points (ou invisible) à une lettre déjà complète
        voisins.sort(key=lambda c: (unicodedata.normalize('NFKC', c['text']) not in CORPS and c['text'] != '\x00',
                                    abs((c['x0'] + c['x1']) / 2 - x)))
        b = voisins[0] if voisins else None
    return b


def recoller_points(chars, appris=None):
    """Recolle chaque point (﮲ ﮴ …) et hamza à la lettre qu'il surmonte. `appris` : (police, glyphe, points) -> lettre,
    appris sur les pages où le PDF donne la vraie lettre (plus sûr que deviner : ق et ت ont tous deux 2 points)."""
    import unicodedata
    libres = [c for c in chars if c.get('span') is None]
    corps = [c for c in libres if c['text'] not in POINTS and c['text'] != HAMZA and c['text'].strip()]
    for b in corps: b['_pts'], b['_hz'] = [], None
    for i, pt in enumerate(chars):
        if pt.get('span') is not None or (pt['text'] not in POINTS and pt['text'] != HAMZA): continue
        b = lettre_porteuse(chars, i, corps)
        if b is None or '_pts' not in b:
            if pt['text'] in POINTS: pt['text'] = ''
            continue
        if pt['text'] == HAMZA:
            b['_pts'].append('hz'); b['_hz'] = pt; pt['_base'] = b
        else:
            b['_pts'].append(POINTS[pt['text']]); pt['text'] = ''     # le point seul ne s'écrit pas
    for b in corps:
        cle = (b['fontname'], b.get('cid'), tuple(sorted(b['_pts'])))
        if appris and cle in appris:
            b['text'] = appris[cle]
            if b['_hz']: b['_hz']['text'] = ''
            continue
        if b['_hz'] and appris and (b['fontname'], b.get('cid'), ('hz',)) in appris:
            b['text'] = appris[(b['fontname'], b.get('cid'), ('hz',))]; b['_hz']['text'] = ''; continue
        if b['_hz'] and appris:
            cle = (b['fontname'], b.get('cid'), tuple(sorted(p for p in b['_pts'] if p != 'hz')))
            if cle in appris: b['text'] = appris[cle]; continue
        dots = [p for p in b['_pts'] if p != 'hz']
        if dots:
            base = unicodedata.normalize('NFKC', b['text']) if b['text'] != '\x00' else '\x00'
            lettre = CORPS.get(base, {}).get(dots[0])
            if lettre: b['text'] = lettre
        elif b['_hz'] and b['text'] == '\x00':
            b['text'] = 'ى'                                  # ئ : corps sans points + hamza
    return [c for c in chars if c['text']]


def activer_actualtext():
    """Les PDF Canva (et d'autres) donnent la vraie lettre dans /ActualText autour des morceaux de glyphes.
    pdfplumber l'ignore : on l'apprend à son lecteur. La lettre va au plus large des morceaux (le corps).
    On garde aussi le numéro de glyphe (cid) et le morceau d'origine, pour apprendre les lettres."""
    import pdfplumber.page as pp
    A = pp.PDFPageAggregatorWithMarkedContent
    if getattr(A, '_actualtext', False):
        return
    pp.ALL_ATTRS = set(pp.ALL_ATTRS) | {'cid', 'span', 'orig'}
    deb, fin, rendu = A.begin_tag, A.end_tag, A.render_char

    def begin_tag(self, tag, props=None):
        deb(self, tag, props)
        pile = self.__dict__.setdefault('_pile_at', [])
        txt = props.get('ActualText') if isinstance(props, dict) else None
        if isinstance(txt, bytes):
            txt = txt.decode('utf-16') if txt[:2] in (b'\xfe\xff', b'\xff\xfe') else txt.decode('latin-1')
        pile.append([txt, []] if txt is not None else None)

    def end_tag(self):
        pile = self.__dict__.get('_pile_at') or []
        span = pile.pop() if pile else None
        if span and span[1]:
            corps = max(span[1], key=lambda o: o.width)
            n = self.__dict__['_n_span'] = self.__dict__.get('_n_span', 0) + 1
            for o in span[1]:
                o.orig, o.span = o._text, n
                o._text = span[0] if o is corps else ''
        fin(self)

    def render_char(self, *a, **k):
        adv = rendu(self, *a, **k)
        o = self.cur_item._objs[-1] if self.cur_item._objs else None
        if o is not None:
            o.cid = k.get('cid', a[5] if len(a) > 5 else None)
        pile = self.__dict__.get('_pile_at') or []
        span = next((x for x in reversed(pile) if x), None)
        if span is not None and o is not None:
            span[1].append(o)
        return adv

    A.begin_tag, A.end_tag, A.render_char, A._actualtext = begin_tag, end_tag, render_char, True


def apprendre_lettres(pages_chars):
    """Sur les morceaux où le PDF donne la vraie lettre : (police, glyphe du corps, points) -> lettre."""
    vus = defaultdict(Counter)
    for chars in pages_chars:
        spans = defaultdict(list)
        for c in chars:
            if c.get('span') is not None: spans[c['span']].append(c)
        for morceaux in spans.values():
            corps = [c for c in morceaux if c['text']]
            if len(corps) == 1 and len(corps[0]['text']) > 1:
                # « تْ » donné pour deux glyphes : la lettre connue + un glyphe muet -> on apprend ce glyphe (ْ)
                connus = [c for c in morceaux if c.get('orig') and c['orig'] != '\x00']
                muets = [c for c in morceaux if c.get('orig') == '\x00']
                reste = corps[0]['text']
                for c in connus:
                    import unicodedata
                    o = unicodedata.normalize('NFKC', c['orig'])
                    reste = reste.replace(o, '', 1) if o in reste else reste
                if len(muets) == 1 and len(reste) == 1:
                    vus[(muets[0]['fontname'], muets[0].get('cid'), ())][reste] += 1
                continue
            if len(corps) != 1 or len(corps[0]['text']) != 1: continue
            b = corps[0]
            pts = tuple(sorted(POINTS[c['orig']] if c.get('orig') in POINTS else 'hz' for c in morceaux
                               if c.get('orig') in POINTS or c.get('orig') == HAMZA))
            if len(pts) + 1 != len(morceaux): continue
            vus[(b['fontname'], b.get('cid'), pts)][b['text']] += 1
    return {k: v.most_common(1)[0][0] for k, v in vus.items()}


TITRE_MARQUE = '⁣'       # début de ligne : cette ligne est en gros ou en gras (titre, intertitre)


def blocs_de_page(chars, taille_corps):
    """Découpe la page en blocs de texte (colonnes, encadrés, légendes), dans l'ordre de lecture arabe :
    de haut en bas, et de droite à gauche pour des blocs côte à côte. Renvoie le texte, blocs séparés par une ligne vide."""
    from pdfplumber.utils import extract_text, cluster_objects
    lettres = [c for c in chars if c['text'].strip() and c['text'][0].isalnum()]
    if not lettres: return ''
    # 1. lignes, puis segments (un grand blanc horizontal sépare deux colonnes)
    tol = max(2, taille_corps * .3)
    segments = []
    for l in cluster_objects(lettres, lambda c: c['bottom'], tol):
        l.sort(key=lambda c: c['x0'])
        cur = [l[0]]
        for a, b in zip(l, l[1:]):
            if b['x0'] - a['x1'] > 2.2 * max(a['size'], b['size']):
                segments.append(cur); cur = []
            cur.append(b)
        segments.append(cur)
    # 2. blocs : segments d'une même colonne (recouvrement horizontal) et proches verticalement
    blocs = []
    for s in sorted(segments, key=lambda s: min(c['top'] for c in s)):
        x0, x1 = min(c['x0'] for c in s), max(c['x1'] for c in s)
        top, bas = min(c['top'] for c in s), max(c['bottom'] for c in s)
        taille = max(c['size'] for c in s)
        cand = [b for b in blocs if top - b['bas'] < 1.6 * taille
                and min(x1, b['x1']) - max(x0, b['x0']) > .3 * min(x1 - x0, b['x1'] - b['x0'])]
        if cand:
            b = max(cand, key=lambda b: b['bas'])
            b['chars'] += s; b['x0'] = min(b['x0'], x0); b['x1'] = max(b['x1'], x1); b['bas'] = max(b['bas'], bas)
        else:
            blocs.append({'chars': list(s), 'x0': x0, 'x1': x1, 'top': top, 'bas': bas})
    # 3. ordre de lecture : par bandes horizontales ; dans une bande, de droite à gauche
    reste, ordre = sorted(blocs, key=lambda b: b['top']), []
    while reste:
        bande = [reste.pop(0)]; bas = bande[0]['bas']
        change = True
        while change:
            change = False
            for b in list(reste):
                if b['top'] < bas - 2:
                    bande.append(b); reste.remove(b); bas = max(bas, b['bas']); change = True
        ordre += sorted(bande, key=lambda b: -b['x1'])
    # 4. signes (voyelles, hamza) avec leur lettre ; ponctuation et espaces avec la ligne qu'ils touchent
    bloc_de = {id(c): b for b in ordre for c in b['chars']}
    for i, c in enumerate(chars):
        if id(c) in bloc_de or not c['text']: continue
        if MARQUE.fullmatch(c['text']):
            p = c.get('_base') or lettre_porteuse(chars, i, lettres)
            if p is None or id(p) not in bloc_de: continue
            c['top'], c['bottom'], c['x0'], c['x1'] = p['top'], p['bottom'], p['x0'] + .01, p['x0'] + .02
        else:
            m = (c['top'] + c['bottom']) / 2
            p = min(lettres, key=lambda d: (0 if d['top'] - 1 <= m <= d['bottom'] + 1 and d['x0'] - 2 * d['size'] <= c['x0'] <= d['x1'] + 2 * d['size'] else 1,
                                             abs((d['top'] + d['bottom']) / 2 - m) + abs((d['x0'] + d['x1']) / 2 - c['x0']) / 4))
            if not (p['top'] - 2 <= m <= p['bottom'] + 2): continue
            c['top'], c['bottom'] = p['top'], p['bottom']
        bloc_de[id(p)]['chars'].append(c); bloc_de[id(c)] = bloc_de[id(p)]
    # 5. texte de chaque bloc ; une ligne en gros ou en gras est marquée (titre)
    def grand(l):
        pleins = sorted(c['size'] for c in l if c['text'].strip() and c['text'][0].isalnum())
        return bool(pleins) and pleins[len(pleins) // 2] >= taille_corps * 1.15
    textes = []
    for b in ordre:
        out = []
        lignes_b = cluster_objects(b['chars'], lambda c: c['bottom'], tol)
        bas_l = [max(c['bottom'] for c in l if c['text'].strip() and c['text'][0].isalnum()) if any(
                 c['text'].strip() and c['text'][0].isalnum() for c in l) else None for l in lignes_b]
        ecarts = sorted(y - x for x, y in zip(bas_l, bas_l[1:]) if x is not None and y is not None)
        interligne = ecarts[len(ecarts) // 2] if ecarts else 0
        for k, l in enumerate(lignes_b):
            # un écart plus grand que l'interligne habituel sépare deux paragraphes
            if k and interligne and bas_l[k] is not None and bas_l[k - 1] is not None \
                    and bas_l[k] - bas_l[k - 1] > interligne * 1.35 and out and out[-1] \
                    and not (out[-1].startswith(TITRE_MARQUE) and grand(l)):
                out.append('')
            t = extract_text(l, char_dir='rtl', char_dir_render='ltr', keep_blank_chars=True)
            t = re.sub(r'\s+', ' ', t).strip()
            if not t: continue
            out.append((TITRE_MARQUE if grand(l) else '') + t)
        textes.append('\n'.join(out))
    return '\n\n'.join(t for t in textes if t)


def pages_arabe_pdfplumber(pdf):
    """Arabe lu lettre par lettre, de droite à gauche (souvent plus propre que pdftotext)."""
    try:
        import logging, unicodedata, pdfplumber
        logging.getLogger('pdfminer').setLevel(logging.ERROR)
        activer_actualtext()
    except ImportError:
        return None
    pages = []
    try:
        with pdfplumber.open(str(pdf)) as doc:
            tous = [[dict(c) for c in page.chars] for page in doc.pages]
        appris = apprendre_lettres(tous)
        tailles = Counter(round(c['size']) for chars in tous for c in chars if c['text'].strip())
        taille_corps = tailles.most_common(1)[0][0] if tailles else 12
        for chars in tous:
            chars = recoller_points([c for c in chars if c['text']], appris)
            for c in chars:
                c['text'] = re.sub(r'[\x00-\x08\x0b-\x1f�]', '', unicodedata.normalize('NFKC', c['text']))
            t = blocs_de_page([c for c in chars if c['text']], taille_corps)
            t = re.sub(r' +([\u064b-\u0655\u0670])', r'\1', t)            # « كتبت ُ » -> « كتبتُ »
            miroir = str.maketrans('()[]{}', ')(][}{')                       # les parenthèses sont dessinées à l'envers
            # nombres et mots latins se lisent de gauche à droite : on les remet à l'endroit (« 3202 » -> « 2023 »)
            ltr = lambda m: m[0][::-1]
            t = '\n'.join(re.sub(r'[0-9A-Za-zÀ-ÿ]+(?:[.,:/\'][0-9A-Za-zÀ-ÿ]+)*', ltr, l.translate(miroir))
                          if ARABE.search(l) else l for l in t.split('\n'))
            pages.append(t)
    except Exception as e:
        import traceback; traceback.print_exc()
        print('  (lecture arabe lettre par lettre impossible :', e, ')'); return None
    return pages


def qualite_arabe(pages):
    """Plus c'est bas, mieux c'est : beaucoup de mots pour peu de lettres = mots coupés en morceaux ;
    lettres sans points (ٮ ں) = texte abîmé."""
    t = ' '.join(pages)
    lettres = len(ARABE.findall(t)) or 1
    mots = sum(1 for m in t.split() if est_arabe(m[:1]))
    abimes = len(re.findall(r'[\u066e\u06ba\u06a1\u066f]', t))
    return (mots + 5 * abimes) / lettres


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
            fin_phrase = not l.strip() or bool(re.search(r'[.!?»…؟]\s*$', l.strip()))
        nouv += sum((['', '[[IMG:%s|%d|%d]]' % im[1:], ''] for im in imgs[j:]), [])
        out.append('\n'.join(nouv))
    return out


def nettoyer(pages, motif):
    """Retire numéros de page et en-têtes/pieds répétés."""
    bords = Counter()
    for p in pages:
        lignes = [l.strip() for l in p.splitlines() if l.strip()]
        for l in lignes[:1] + lignes[-1:]:
            bords[re.sub(r'\d+', '#', l.replace(TITRE_MARQUE, ''))] += 1
    repetes = {k for k, n in bords.items() if n >= max(3, len(pages) // 4)}
    lignes = []
    for p in pages:
        for l in p.splitlines():
            s = l.strip().replace(TITRE_MARQUE, '')
            if re.fullmatch(r'[-–—\s]*\d{1,4}[-–—\s]*', s) or (re.sub(r'\d+', '#', s) in repetes and not motif.match(s)):
                continue
            lignes.append(l.rstrip())
        lignes.append('')
    return lignes


MOTS_OUTILS = set('de du des la le les un une et à en par pour que qui dans sur avec même au aux ou ne se sa son ses'.split())


def est_intertitre(s, ligne_suiv, suiv):
    """Une ligne courte est un intertitre si le texte qui suit commence une nouvelle phrase
    (ou si c'est la suite courte du même titre), et si elle ne finit pas par un petit mot (« de », « par »…)."""
    suite_titre = bool(ligne_suiv) and ligne_suiv[:1].islower() and len(ligne_suiv) < 30 and not re.search(r'[.,;:!?»…؟،؛]$', ligne_suiv)
    if suiv[:1].islower() and not suite_titre:
        return False
    dernier = s.split()[-1].lower() if s.split() else ''
    return dernier not in MOTS_OUTILS or '—' in s


def en_paragraphes(lignes, motif):
    """Regroupe les lignes en paragraphes. Une ligne isolée (titre) ou un titre de chapitre
    devient son propre paragraphe. Nouveau paragraphe après une ligne courte qui finit
    une phrase (la dernière ligne d'un paragraphe est rarement pleine)."""
    grands = [l.strip().startswith(TITRE_MARQUE) for l in lignes]       # lignes en gros/gras (lecture arabe)
    avec_tailles = any(grands)
    lignes = [l.replace(TITRE_MARQUE, '') for l in lignes]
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
                and not re.search(r'[.,;:!?»…؟،؛]$', s) and lignes[i - 1].strip():
            paras[-1][0] += ' ' + s; continue                     # intertitre sur deux lignes
        if IMG.match(s):
            couper(); paras.append([s]); titre_attendu = False; continue
        if len(s) < 80 and debut_titre(s) and motif.match(s):
            couper(); paras.append([s]); titre_attendu = True; continue
        if titre_attendu and not cur and paras and s[:1].islower() and len(s) < 40 and not re.search(r'[.,;]$', paras[-1][-1]):
            paras[-1].append(s); continue                          # titre coupé sur deux lignes
        if avec_tailles and grands[i] and not cur and paras and paras[-1][0].startswith('## ') and lignes[i - 1].strip() \
                and not re.search(r'[.!?…؟]$', paras[-1][-1]):
            paras[-1][0] += ' ' + s; continue                     # titre sur plusieurs lignes
        if titre_attendu and not cur and len(s) < pleine * 0.85 and not re.search(r'[.,;،؛]$', s) \
                and (grands[i] or not avec_tailles):
            paras.append([s]); titre_attendu = False; continue   # titre du chapitre sous « Chapitre N »
        titre_attendu = False
        # intertitre : ligne courte isolée, sans ponctuation finale, au début d'un paragraphe
        if avec_tailles and grands[i] and not cur and not IMG.match(s):
            paras.append(['## ' + s]); continue
        if (not avec_tailles and not cur and debut_titre(s) and len(s) < min(60, pleine * 0.7) and not re.search(r'[.,;:!?»…؟،؛]$', s)
                and not IMG.match(s) and est_intertitre(s, lignes[i + 1].strip() if i + 1 < len(lignes) else '', suiv)):
            paras.append(['## ' + s]); continue
        if cur and l[:1] in (' ', '\t') and len(l) - len(l.lstrip()) >= 2:
            couper()
        cur.append(s)
        if re.search(r'[.!?»…:"؟]\s*$', s) and len(s) < pleine * 0.85:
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
        txt = re.sub(r'\s+', ' ', txt)
        if txt.startswith('## ') and (len(txt) > 95 or re.search(r'[.!…]$', txt)):
            txt = txt[3:]                                             # citation en gros caractères : un paragraphe
        out.append(txt)
    return out


def empreinte_image(f, n=12):
    from PIL import Image
    im = Image.open(f).convert('L').resize((n + 1, n))
    px = im.tobytes()
    return [px[r * (n + 1) + c] > px[r * (n + 1) + c + 1] for r in range(n) for c in range(n)]


def reprendre_bandeaux(dossier, dossier_img, fb):
    """Une photo déjà publiée dans un autre livre (ex. la traduction d'un livre) reprend ses bandeaux sur les yeux."""
    from PIL import Image
    autres = [f for f in (RACINE / 'livres').glob('*/bandeaux-yeux.json') if f.parent != dossier]
    if not autres: return
    deja = json.loads(fb.read_text('utf-8')) if fb.exists() else {}
    miennes = {f.stem: (empreinte_image(f), Image.open(f).size) for f in sorted(dossier_img.glob('p*.jpg'))}
    ajout = 0
    for fa in autres:
        for nom, barres in json.loads(fa.read_text('utf-8')).items():
            src = fa.parent / 'img' / (nom + '.jpg')
            if not src.exists(): continue
            e, (l, h) = empreinte_image(src), Image.open(src).size
            for mien, (e2, (l2, h2)) in miennes.items():
                if mien in deja or abs(l / h - l2 / h2) > .03: continue
                if sum(a != b for a, b in zip(e, e2)) <= 12:
                    k = l2 / l
                    deja[mien] = [[round(cx * k), round(cy * k), round(w * k)] for cx, cy, w in barres]; ajout += 1
    if ajout:
        fb.write_text(json.dumps(deja, indent=1), 'utf-8')
        print(f'{ajout} photos reconnues d\'un autre livre : bandeaux sur les yeux repris')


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
        # couverture dont le titre est écrit par-dessus la photo : on prend la page entière, telle qu'on la voit
        if pages and 0 < len(pages[0].strip()) < 300:
            try:
                import pdfplumber
                with pdfplumber.open(str(o.pdf)) as doc:
                    p1 = doc.pages[0]
                    p1.to_image(resolution=900 / float(p1.width) * 72).original.convert('RGB').save(
                        dossier_img / 'couverture.jpg', 'JPEG', quality=85, optimize=True)
                couverture = 'img/couverture.jpg'
            except Exception as e:
                print('  (couverture : page 1 non rendue, on garde la photo :', e, ')')
        # bandeaux noirs sur les yeux : livres/<id>/bandeaux-yeux.json  {"p018-1": [[cx, cy, largeur], ...]}
        fb = dossier / 'bandeaux-yeux.json'
        reprendre_bandeaux(dossier, dossier_img, fb)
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
    # sommaire « الفصل الثاني — تَمَازِيرْتْ » : en arabe, sa police est souvent mieux lue que celle des grands titres
    sommaire = {}
    if langue_du(' '.join(pages)) == 'ar':
        for p in paras:
            m = re.match(r'^(.{2,40}?)\s+[—–]\s+(.+)$', nettoyer_titre(p))
            if m and TITRE_NU.match(m[1]): sommaire[m[1].strip()] = m[2].strip()
    chapitres, cur = [], {'titre': 'Début', 'paragraphes': []}
    i = 0
    while i < len(paras):
        p = nettoyer_titre(paras[i]) if len(paras[i]) < 120 else paras[i]
        if len(p) < 80 and debut_titre(p) and motif.match(p):
            if cur['paragraphes'] and not (len(chapitres) == 0 and sum(len(x) for x in cur['paragraphes'] if isinstance(x, str)) < 200):
                chapitres.append(cur)
            titre, sur = p, ''
            # « Chapitre 1 » suivi d'un titre court sur la ligne suivante
            # (seulement si la ligne suivante n'est pas elle-même un titre, ex. dans le sommaire)
            if TITRE_NU.match(p) and i + 1 < len(paras):
                suiv = nettoyer_titre(paras[i + 1])
                if len(suiv) < 70 and not suiv.endswith(('.', ',', '،')) and not motif.match(suiv) and not IMG.match(suiv):
                    sur, titre = p, sommaire.get(p.strip(), suiv); i += 1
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

    langue = langue_du(' '.join(p for c in chapitres for p in c['paragraphes'] if isinstance(p, str)))
    (dossier / 'livre.json').write_text(json.dumps(
        {'titre': o.titre, 'auteur': o.auteur, 'langue': langue, 'chapitres': chapitres}, ensure_ascii=False, indent=1), 'utf-8')

    idx_f = RACINE / 'livres' / 'index.json'
    idx = json.loads(idx_f.read_text('utf-8')) if idx_f.exists() else []
    idx = [l for l in idx if l['id'] != o.id]
    entree = {'id': o.id, 'titre': o.titre, 'auteur': o.auteur}
    if langue != 'fr': entree['langue'] = langue
    if o.couleur: entree['couleur'] = o.couleur
    if couverture: entree['couverture'] = couverture
    idx.append(entree)
    idx_f.write_text(json.dumps(idx, ensure_ascii=False, indent=1), 'utf-8')
    mots = sum(len(p.split()) for c in chapitres for p in c['paragraphes'] if isinstance(p, str))
    print(f'OK ({langue}) : {len(chapitres)} chapitres, {mots} mots -> {dossier / "livre.json"}')
    for c in chapitres: print('  -', c.get('surtitre', ''), '|', c['titre'], f"({len(c['paragraphes'])} §)")


if __name__ == '__main__':
    main()
