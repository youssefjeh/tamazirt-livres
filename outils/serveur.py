#!/usr/bin/env python3
"""Serveur local du site + publication automatique des PDF.

    python outils/serveur.py        (ou double-clic sur lancer-site.bat)

Ouvre http://localhost:8000. Tant qu'il tourne, chaque PDF copié dans a-publier/
est converti en livre en quelques secondes, et chaque PDF supprimé de pdf/ retire son livre :
recharge la page iZRI.Idlissn pour le voir.
"""
import functools, http.server, subprocess, sys, threading, time, webbrowser
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import publier

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000


def verifier_modules():
    try:
        import pypdf, PIL, pdfplumber  # noqa: F401
    except ImportError:
        print('Installation de pypdf, pillow et pdfplumber (une seule fois)...', flush=True)
        subprocess.run([sys.executable, '-m', 'pip', 'install', '--quiet', 'pypdf', 'pillow', 'pdfplumber'], check=False)


def veiller():
    while True:
        try:
            retires = publier.synchroniser()            # PDF supprimé de pdf/ -> livre retiré du site
            if retires:
                print(f'\n>>> Retiré : {", ".join(retires)} — recharge http://localhost:{PORT}/idlissn.html\n', flush=True)
            pdfs = [p for p in publier.DEPOT.glob('*') if p.suffix.lower() == '.pdf']
            # attendre que la copie soit finie (fichier inchangé depuis 3 s)
            if pdfs and all(time.time() - p.stat().st_mtime > 3 for p in pdfs):
                faits = publier.nouveaux()
                if faits:
                    print(f'\n>>> Ajouté : {", ".join(faits)} — recharge http://localhost:{PORT}/idlissn.html\n', flush=True)
        except Exception as e:
            print('Erreur pendant la conversion :', e, flush=True)
        time.sleep(3)


class Sans_cache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        if self.path.split('?')[0].endswith('.json'):
            self.send_header('Cache-Control', 'no-store')   # la liste des livres toujours à jour
        super().end_headers()

    def log_message(self, *a):
        pass                                                   # terminal lisible : seulement les livres ajoutés


if __name__ == '__main__':
    verifier_modules()
    threading.Thread(target=veiller, daemon=True).start()
    serveur = http.server.ThreadingHTTPServer(('', PORT), functools.partial(Sans_cache, directory=str(publier.RACINE)))
    print(f'Site : http://localhost:{PORT}   (Ctrl + C pour arrêter)')
    print(f'Dépose un PDF dans {publier.DEPOT} : il sera ajouté tout seul.', flush=True)
    try:
        webbrowser.open(f'http://localhost:{PORT}/idlissn.html')
    except Exception:
        pass
    serveur.serve_forever()
