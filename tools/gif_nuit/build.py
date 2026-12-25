"""Refait les GIF « Réveillon » (5 langues) des métropoles dont les chiffres ont changé.
Les chiffres déjà dessinés sont notés dans data/guide/_gif_nuit.json ; seules les villes dont le compte diffère sont refaites.
Usage : python3 tools/gif_nuit/build.py [--tout]"""
import json, os, subprocess, sys, glob
from compte import RACINE, compte
ICI = os.path.dirname(os.path.abspath(__file__))
ETAT = os.path.join(RACINE, 'data', 'guide', '_gif_nuit.json')
LANGUES = ['fr', 'en', 'nl', 'de', 'es']
def main():
    etat = json.load(open(ETAT)) if os.path.exists(ETAT) else {}
    villes = sorted(os.path.basename(f)[5:-3] for f in glob.glob(os.path.join(RACINE, 'data', 'guide', 'nuit-*.js')))
    faites = []
    for m in villes:
        c = list(compte(m))
        if '--tout' not in sys.argv and etat.get(m) == c:
            continue
        if c[0] == 0:
            continue
        for lg in LANGUES:
            tmp = os.environ.get('GIF_TMP', '/tmp')
            subprocess.run([sys.executable, os.path.join(ICI, 'render.py'), lg, m], check=True, cwd=ICI, stdout=subprocess.DEVNULL)
            dst = os.path.join(RACINE, 'data', 'guide', f'reveillon-{m}-{lg}.gif')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '15', '-i', f'{tmp}/rev_{m}_{lg}/f%04d.png',
                            '-vf', 'fps=10,scale=320:-1:flags=lanczos,split[c][d];[c]palettegen=max_colors=64:stats_mode=diff[p];[d][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
                            '-loop', '0', dst], check=True)
        etat[m] = c
        faites.append(f'{m} {c[0]}')
    json.dump(etat, open(ETAT, 'w'), indent=0)
    print('GIF refaits :', ', '.join(faites) or 'aucun')
if __name__ == '__main__':
    main()
