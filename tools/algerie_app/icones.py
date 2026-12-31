# Icônes de l'appli AlgérieInTheAir : emblème dessiné (soleil, dunes, palmier), sans drapeau ni texte.
from PIL import Image, ImageDraw
import math, os
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'algerie')
NAVY, GOLD, SAND, SAND2, CREAM = (11, 29, 58), (233, 196, 106), (214, 160, 92), (178, 120, 64), (245, 236, 214)

def emblem(S, pad=0.0):
    im = Image.new('RGB', (S, S), NAVY)
    d = ImageDraw.Draw(im)
    k = 1 - 2 * pad
    o = S * pad
    P = lambda x, y: (o + x * S * k, o + y * S * k)
    # soleil
    cx, cy, r = 0.62, 0.40, 0.17
    d.ellipse([P(cx - r, cy - r), P(cx + r, cy + r)], fill=GOLD)
    # dune arrière
    pts = [P(0, 0.70)] + [P(x / 40, 0.62 - 0.10 * math.sin(math.pi * x / 40) ** 2 + 0.03 * math.sin(x / 6)) for x in range(41)] + [P(1, 1), P(0, 1)]
    d.polygon(pts, fill=SAND2)
    # dune avant
    pts = [P(0, 0.82)] + [P(x / 40, 0.80 - 0.14 * math.sin(math.pi * (x / 40) * 0.9 + 0.3)) for x in range(41)] + [P(1, 1), P(0, 1)]
    d.polygon(pts, fill=SAND)
    # palmier en silhouette devant le soleil
    bx, by, top = 0.54, 0.80, 0.36
    L, R = [], []
    for i in range(21):
        t = i / 20
        x = bx + 0.05 * math.sin(t * 1.4)
        y = by - (by - top) * t
        w = 0.020 - 0.008 * t
        L.append(P(x - w, y)); R.append(P(x + w, y))
    d.polygon(L + R[::-1], fill=NAVY)
    tx, ty = bx + 0.05 * math.sin(1.4), top
    for a in (-165, -130, -95, -60, -25, 10, 190):
        ang = math.radians(a)
        up, lo = [], []
        for j in range(21):
            s = j / 20
            px = tx + math.cos(ang) * 0.17 * s
            py = ty + math.sin(ang) * 0.17 * s + 0.09 * s * s
            w = 0.026 * math.sin(math.pi * min(1, s * 1.15)) + 0.004
            nx, ny = -math.sin(ang), math.cos(ang)
            up.append(P(px + nx * w, py + ny * w)); lo.append(P(px - nx * w, py - ny * w))
        d.polygon(up + lo[::-1], fill=NAVY)
    return im

big = emblem(1024).resize((512, 512), Image.LANCZOS)
big.save(os.path.join(OUT, 'icon-512.png'))
big.resize((192, 192), Image.LANCZOS).save(os.path.join(OUT, 'icon-192.png'))
big.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, 'apple-touch-icon.png'))
big.resize((32, 32), Image.LANCZOS).save(os.path.join(OUT, 'favicon-32.png'))
emblem(1024, pad=0.12).resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'icon-maskable-512.png'))
print('ok')
