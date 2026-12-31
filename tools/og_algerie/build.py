# Image d'aperçu de lien (Open Graph) de l'édition Algérie : photo « Esprit nomade » en grand
# (demande de Christophe, 31/12/2026, 11 h 54). Photo : Hamdanmourad, CC BY-SA 3.0, Wikimedia Commons.
import io, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter
URL = "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Esprit_nomade.JPG/1280px-Esprit_nomade.JPG"
req = urllib.request.Request(URL, headers={"User-Agent": "MetropoleInTheAir/1.0 (contact@metropoleintheair.com)"})
src = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read())).convert("RGB")
W, H = 1200, 630
s = max(W / src.width, H / src.height); im = src.resize((round(src.width * s), round(src.height * s)), Image.LANCZOS)
x = (im.width - W) // 2; y = int((im.height - H) * 0.4); im = im.crop((x, y, x + W, y + H))
ov = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(ov)
for i in range(W):
    a = int(200 * max(0, 1 - i / (W * 0.75)))
    d.line([(i, 0), (i, H)], fill=(12, 24, 52, a))
im = Image.alpha_composite(im.convert("RGBA"), ov)
d = ImageDraw.Draw(im); F = "tools/gif_nuit/fonts/"
t1 = ImageFont.truetype(F + "Gelasio-Italic[wght].ttf", 84); t2 = ImageFont.truetype(F + "Inter-Regular.otf", 34)
t3 = ImageFont.truetype(F + "Inter-Bold.otf", 28); t4 = ImageFont.truetype(F + "Inter-Regular.otf", 17)
d.text((64, 200), "Algérie", font=t1, fill=(245, 236, 214)); w = d.textlength("Algérie", font=t1)
d.text((64 + w, 200), "InTheAir", font=t1, fill=(233, 196, 106))
d.text((66, 310), "Neuf grandes régions,", font=t2, fill=(245, 236, 214))
d.text((66, 352), "de la Méditerranée au Sahara", font=t2, fill=(245, 236, 214))
d.text((66, 440), "Gratuit · Sans inscription · 5 langues", font=t3, fill=(233, 196, 106))
c = "Photo : Hamdanmourad, CC BY-SA 3.0, Wikimedia Commons"; cw = d.textlength(c, font=t4)
d.rectangle([W - cw - 28, H - 36, W, H], fill=(0, 0, 0, 140)); d.text((W - cw - 14, H - 30), c, font=t4, fill=(235, 235, 235))
im.convert("RGB").save("algerie/og.jpg", quality=86, optimize=True, progressive=True)
print("algerie/og.jpg", im.size)
