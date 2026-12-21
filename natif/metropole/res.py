"""Remplace les icônes et l'écran de démarrage par défaut de Capacitor par ceux de MetropoleInTheAir."""
import os,sys
from PIL import Image
src=sys.argv[1]; res=sys.argv[2]
BG=(0x0b,0x1d,0x3a)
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
# petite icône blanche de la barre de notifications (parties blanches de l icône)
px=mk.load();W,H=mk.size;st=Image.new('RGBA',mk.size,(0,0,0,0));sp=st.load()
for yy in range(H):
    for xx in range(W):
        r_,g_,b_,a_=px[xx,yy]
        if r_>200 and g_>200 and b_>200: sp[xx,yy]=(255,255,255,255)
bb=st.getbbox();st=st.crop(bb);q=max(st.size);sq=Image.new('RGBA',(q,q),(0,0,0,0));sq.paste(st,((q-st.size[0])//2,(q-st.size[1])//2))
for d,k in D.items():
    p=os.path.join(res,'drawable-'+d);os.makedirs(p,exist_ok=True);s=round(24*k);sq.resize((s,s),Image.LANCZOS).save(os.path.join(p,'ic_stat_ita.png'))
# couleur de fond de l'icône adaptative
for root,_,files in os.walk(res):
    for n in files:
        fp=os.path.join(root,n)
        if n=='ic_launcher_background.xml' and 'values' in root:
            open(fp,'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B1D3A</color>\n</resources>\n')
        if n=='splash.png':
            w,h=Image.open(fp).size; im=Image.new('RGB',(w,h),BG)
            s=int(min(w,h)*0.38); lg=ic.resize((s,s),Image.LANCZOS); im.paste(lg,((w-s)//2,(h-s)//2),lg); im.save(fp)
print('ok')
