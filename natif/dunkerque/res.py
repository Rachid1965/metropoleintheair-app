"""Remplace les icônes et l'écran de démarrage par défaut de Capacitor par ceux de DunkerqueInTheAir."""
import os,sys
from PIL import Image
src=sys.argv[1]; res=sys.argv[2]
BG=(0x16,0x41,0x4d)
ic=Image.open(os.path.join(src,'icon-512.png')).convert('RGBA')
mk=Image.open(os.path.join(src,'icon-maskable-512.png')).convert('RGBA')
D={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
for d,k in D.items():
    p=os.path.join(res,'mipmap-'+d); os.makedirs(p,exist_ok=True)
    s=round(48*k); i=ic.resize((s,s),Image.LANCZOS)
    i.save(os.path.join(p,'ic_launcher.png'))
    m=Image.new('L',(s,s),0)
    from PIL import ImageDraw; ImageDraw.Draw(m).ellipse((0,0,s-1,s-1),fill=255)
    r=Image.new('RGBA',(s,s),(0,0,0,0)); r.paste(i,(0,0),m); r.save(os.path.join(p,'ic_launcher_round.png'))
    f=round(108*k); mk.resize((f,f),Image.LANCZOS).save(os.path.join(p,'ic_launcher_foreground.png'))
# couleur de fond de l'icône adaptative
for root,_,files in os.walk(res):
    for n in files:
        fp=os.path.join(root,n)
        if n=='ic_launcher_background.xml' and 'values' in root:
            open(fp,'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#16414D</color>\n</resources>\n')
        if n=='splash.png':
            w,h=Image.open(fp).size; im=Image.new('RGB',(w,h),BG)
            s=int(min(w,h)*0.38); lg=ic.resize((s,s),Image.LANCZOS); im.paste(lg,((w-s)//2,(h-s)//2),lg); im.save(fp)
print('ok')
