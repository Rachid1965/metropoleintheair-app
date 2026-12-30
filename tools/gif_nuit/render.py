KK={'fr': ['Réveillon 2026', 'Et si la nuit vous était contée…', 'Métropole lilloise', 'Le 31 décembre', 'sorties pour fêter 2027', 'dans {c} communes de la métropole', '{n} sorties le 31 décembre', 'Entre amis', '{n} soirées', 'clubs, bars à DJ, concerts', 'En amoureux', '{n} réveillons', 'dîners, théâtre, spectacles', 'En famille', '{n} réveillons', 'pour petits et grands', 'Toutes vos sorties du réveillon', 'dans MetropoleInTheAir', 'rubrique « La nuit »', 'En 5 langues · gratuit'], 'en': ['New Year’s Eve 2026', 'What if the night told you its story…', 'Lille metropolitan area', 'On 31 December', 'nights out to celebrate 2027', 'in {c} towns across the metropolis', '{n} nights out on 31 December', 'With friends', '{n} parties', 'clubs, DJ bars, concerts', 'For couples', '{n} evenings', 'dinners, theatre, shows', 'With family', '{n} evenings', 'for young and old', 'All your New Year’s Eve plans', 'in MetropoleInTheAir', '“Nights out” section', 'In 5 languages · free'], 'nl': ['Oudejaarsavond 2026', 'En als de nacht u een verhaal vertelde…', 'Metropool Rijsel', 'Op 31 december', 'uitjes om 2027 te vieren', 'in {c} gemeenten van de metropool', '{n} uitjes op 31 december', 'Met vrienden', '{n} feesten', 'clubs, dj-bars, concerten', 'Met z’n tweeën', '{n} avonden', 'diners, theater, shows', 'Met het gezin', '{n} avonden', 'voor jong en oud', 'Al uw oudejaarsuitjes', 'in MetropoleInTheAir', 'rubriek ‘Uitgaan ’s nachts’', 'In 5 talen · gratis'], 'de': ['Silvester 2026', 'Und wenn die Nacht Ihnen eine Geschichte erzählte…', 'Metropole Lille', 'Am 31. Dezember', 'Angebote zum Feiern von 2027', 'in {c} Gemeinden der Metropole', '{n} Angebote am 31. Dezember', 'Mit Freunden', '{n} Partys', 'Clubs, DJ-Bars, Konzerte', 'Zu zweit', '{n} Abende', 'Dinner, Theater, Shows', 'Mit Familie', '{n} Abende', 'für Groß und Klein', 'Alle Ihre Silvesterangebote', 'in MetropoleInTheAir', 'Rubrik „Nachtleben“', 'In 5 Sprachen · kostenlos'], 'es': ['Nochevieja 2026', 'Y si la noche le contara su historia…', 'Metrópoli de Lille', 'El 31 de diciembre', 'planes para celebrar 2027', 'en {c} municipios de la metrópoli', '{n} planes el 31 de diciembre', 'Con amigos', '{n} fiestas', 'clubes, bares con DJ, conciertos', 'En pareja', '{n} veladas', 'cenas, teatro, espectáculos', 'En familia', '{n} veladas', 'para grandes y pequeños', 'Todos sus planes de Nochevieja', 'en MetropoleInTheAir', 'sección «La noche»', 'En 5 idiomas · gratis']}
import cairocffi as cairo, math, random, os, subprocess
from PIL import Image, ImageDraw, ImageFont
import numpy as np
W=H=600; FPS=15; DUR=9.0; N=int(DUR*FPS)
NAVY=(0x0b/255,0x1d/255,0x3a/255); NAVY2=(0x16/255,0x37/255,0x6b/255)
GOLD=(0xe9/255,0xc4/255,0x6a/255); CREAM=(0xf5/255,0xec/255,0xd6/255)
TOTAL,AMIS,AMOUR,FAM,COMM=30,21,5,4,9

import sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
LG=sys.argv[1] if len(sys.argv)>1 else 'fr'
MET=sys.argv[2] if len(sys.argv)>2 else 'lille'
K=KK[LG]
OUT=os.environ.get('GIF_TMP','/tmp')+'/rev_'+MET+'_'+LG
CNT={MET:__import__('compte').compte(MET)}
TOTAL,AMIS,AMOUR,FAM,COMM=CNT[MET]
LAB={'lille':None,'paris':['Paris et petite couronne','Paris and inner suburbs','Parijs en omgeving','Paris und Umgebung','París y alrededores'],
 'londres':['Grand Londres','Greater London','Groot-Londen','Großraum London','Gran Londres'],'lyon':['Métropole de Lyon','Lyon metropolitan area','Metropool Lyon','Metropole Lyon','Metrópoli de Lyon'],
 'bordeaux':['Bordeaux Métropole','Bordeaux metropolitan area','Metropool Bordeaux','Metropole Bordeaux','Metrópoli de Burdeos'],'nantes':['Nantes Métropole','Nantes metropolitan area','Metropool Nantes','Metropole Nantes','Metrópoli de Nantes'],'toulouse':['Toulouse Métropole','Toulouse metropolitan area','Metropool Toulouse','Metropole Toulouse','Metrópoli de Toulouse'],'strasbourg':['Eurométropole de Strasbourg','Strasbourg Eurometropolis','Eurometropool Straatsburg','Eurometropole Straßburg','Eurometrópoli de Estrasburgo'],'montpellier':['Montpellier Méditerranée Métropole','Montpellier metropolitan area','Metropool Montpellier','Metropole Montpellier','Metrópoli de Montpellier'],
 'newyork':['New York et environs','New York and surroundings','New York en omgeving','New York und Umgebung','Nueva York y alrededores'],
 'barcelone':['Barcelone','Barcelona','Barcelona','Barcelona','Barcelona'],'madrid':['Madrid','Madrid','Madrid','Madrid','Madrid'],
 'marseille':['Marseille et environs','Marseille and surroundings','Marseille en omgeving','Marseille und Umgebung','Marsella y alrededores'],
 'nice':['Nice et la Côte d’Azur','Nice and the Riviera','Nice en de Côte d’Azur','Nizza und die Côte d’Azur','Niza y la Costa Azul'],
 'gand':['Gand','Ghent','Gent','Gent','Gante'],'anvers':['Anvers','Antwerp','Antwerpen','Antwerpen','Amberes'],
 'bruxelles':['Bruxelles-Capitale','Brussels-Capital Region','Brussel-Hoofdstad','Region Brüssel-Hauptstadt','Bruselas-Capital']}
if MET!='lille': K=list(K); K[2]=LAB[MET][['fr','en','nl','de','es'].index(LG)] if LAB.get(MET) else MET.capitalize()
if MET in ('marseille','nice'): K=list(K); K[5]={'fr':'dans {c} quartiers et communes','en':'in {c} neighbourhoods and towns','nl':'in {c} wijken en gemeenten','de':'in {c} Vierteln und Orten','es':'en {c} barrios y municipios'}[LG]
if MET in ('barcelone','madrid','gand','anvers'): K=list(K); K[5]={'fr':'dans {c} quartiers','en':'in {c} neighbourhoods','nl':'in {c} wijken','de':'in {c} Vierteln','es':'en {c} barrios'}[LG]
if MET=='newyork': K=list(K); K[5]={'fr':'dans {c} quartiers et secteurs','en':'in {c} neighbourhoods and areas','nl':'in {c} wijken en zones','de':'in {c} Vierteln und Gebieten','es':'en {c} barrios y zonas'}[LG]
SG={'fr':[('réveillons','réveillon'),('soirées','soirée')],'en':[('evenings','evening'),('parties','party')],'nl':[('avonden','avond'),('feesten','feest')],'de':[('Abende','Abend'),('Partys','Party')],'es':[('veladas','velada'),('fiestas','fiesta')]}
def nbs(i,n):
    t=K[i].format(n=n)
    if n==1:
        for a,b in SG[LG]: t=t.replace(a,b)
    return t
os.makedirs(OUT,exist_ok=True)
EF=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
def emoji(ch,size):
    im=Image.new('RGBA',(140,140),(0,0,0,0)); d=ImageDraw.Draw(im); d.text((6,6),ch,font=EF,embedded_color=True)
    bb=im.getbbox(); im=im.crop(bb) if bb else im
    r=size/max(im.size); return im.resize((max(1,int(im.size[0]*r)),max(1,int(im.size[1]*r))),Image.LANCZOS)
EM={k:emoji(k,64) for k in ['🎉','💃','🕺','🎠','🌙','✨']}
EMS={k:emoji(k,40) for k in ['🎉','💃','🕺','🎠']}
HERE=os.path.dirname(os.path.abspath(__file__))
med=Image.open(os.path.join(HERE,'medaillon.png')).convert('RGBA')
rnd=random.Random(5)
STARS=[(rnd.random(),rnd.random()*0.8,rnd.random()*1.4+0.4,rnd.random()*6.28) for _ in range(110)]
GL=[]
gr=random.Random(9); GC=[GOLD,CREAM,(1,.85,.54),(.85,.64,.25),(1,1,1)]
for t0,cx,cy,n in [(0.1,.5,.34,120),(1.25,.5,.40,90),(6.25,.5,.30,110)]:
    for i in range(n):
        a=gr.uniform(0,6.283); v=gr.uniform(.25,1.0)
        GL.append((t0+gr.uniform(0,.06),cx,cy,math.cos(a)*v,math.sin(a)*v-.3,gr.uniform(3,7),gr.uniform(0,6.28),gr.uniform(-8,8),GC[i%5],gr.uniform(1.6,2.6)))
def cl(x,a=0,b=1): return max(a,min(b,x))
def ease(x): x=cl(x); return 1-(1-x)**3
def txt(c,s,x,y,size,col,a=1,italic=True,bold=False,font='Gelasio',align='c'):
    c.select_font_face(font,cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size); e=c.text_extents(s)
    mw=(W-80) if align=='c' else (W-x-(60 if size<25 else 150))
    if e[4]>mw: size=size*mw/e[4]; c.set_font_size(size); e=c.text_extents(s)
    xx=x-e[4]/2 if align=='c' else x
    c.set_source_rgba(*col,a); c.move_to(xx,y); c.show_text(s); return e[4]
def fond(c,t):
    g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,*NAVY); g.add_color_stop_rgb(1,*NAVY2); c.set_source(g); c.paint()
    for x,y,r,ph in STARS:
        c.set_source_rgba(*CREAM,0.35+0.35*math.sin(t*3+ph)); c.arc(x*W,y*H,r,0,6.283); c.fill()
    c.set_source_rgba(*GOLD,1); c.set_line_width(3); c.rectangle(14,14,W-28,H-28); c.stroke()
    c.set_source_rgba(*GOLD,.45); c.set_line_width(1); c.rectangle(22,22,W-44,H-44); c.stroke()
def paillettes(c,t):
    for t0,cx,cy,vx,vy,sz,rot,vr,col,life in GL:
        dt=t-t0
        if dt<0 or dt>life: continue
        x=(cx+vx*dt*.45)*W; y=(cy+(vy*dt+.35*dt*dt)*.45)*H; a=1-dt/life
        c.save(); c.translate(x,y); c.rotate(rot+vr*dt); c.set_source_rgba(*col,a)
        c.rectangle(-sz/2,-sz/4,sz,sz/2); c.fill(); c.restore()
def frame(i):
    t=i/FPS
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s); fond(c,t)
    pastes=[]
    if t<1.3:
        a=ease(t/0.5)
        txt(c,K[0],W/2,170,58,GOLD,a)
        txt(c,K[1],W/2,225,25,CREAM,a)
        pastes.append(('🌙',W/2-32,270,a))
        txt(c,K[2],W/2,400,24,CREAM,a*0.85,italic=False,font='Inter')
    elif t<3.1:
        u=t-1.3; n=int(round(TOTAL*ease(u/1.1)))
        txt(c,K[3],W/2,140,34,CREAM,1)
        txt(c,str(n),W/2,320,170,GOLD,1,italic=False,bold=True,font='Gelasio')
        txt(c,K[4],W/2,380,30,CREAM,1)
        if COMM>1: txt(c,K[5].format(c=COMM),W/2,425,21,CREAM,.85,italic=False,font='Inter')
    elif t<6.2:
        u=t-3.1
        txt(c,K[6].format(n=TOTAL),W/2,95,30,GOLD,1)
        rows=[('🎉',None,K[7],nbs(8,AMIS),K[9]),
              ('💃','🕺',K[10],nbs(11,AMOUR),K[12]),
              ('🎠',None,K[13],nbs(14,FAM),K[15])]
        rows=[r for r,v in zip(rows,(AMIS,AMOUR,FAM)) if v>0]
        for k,(e1,e2,tt,nb,sub) in enumerate(rows):
            a=ease((u-0.25-k*0.7)/0.45)
            if a<=0: continue
            y=200+k*140; dx=(1-a)*-60
            c.set_source_rgba(*GOLD,0.10*a); c.rectangle(46+dx,y-48,W-92,104); c.fill()
            c.set_source_rgba(*GOLD,0.55*a); c.set_line_width(1.5); c.rectangle(46+dx,y-48,W-92,104); c.stroke()
            pastes.append((e1,70+dx,y-26,a,True))
            if e2: pastes.append((e2,108+dx,y-26,a,True))
            txt(c,tt,170+dx,y-6,30,GOLD,a,align='l')
            txt(c,nb,W-70-c.text_extents(nb)[4]+dx if False else 0,0,1,GOLD,0)
            c.select_font_face('Inter',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(26); w=c.text_extents(nb)[4]
            c.set_source_rgba(*CREAM,a); c.move_to(W-70-w+dx,y-6); c.show_text(nb)
            txt(c,sub,170+dx,y+30,19,CREAM,.85*a,italic=False,font='Inter',align='l')
    else:
        u=t-6.2; a=ease(u/0.5)
        txt(c,K[16],W/2,150,30,CREAM,a)
        txt(c,K[17],W/2,195,36,GOLD,a)
        txt(c,K[18],W/2,245,26,CREAM,a)
        pastes.append(('💃',W/2-70,285,a)); pastes.append(('🕺',W/2+6,285,a))
        txt(c,K[19],W/2,420,22,CREAM,.9*a,italic=False,font='Inter')
        txt(c,'metropoleintheair.com',W/2,470,26,GOLD,a,italic=False,bold=True,font='Inter')
    paillettes(c,t)
    buf=np.frombuffer(s.get_data(),np.uint8).reshape(H,W,4)[:,:,[2,1,0,3]].copy()
    im=Image.fromarray(buf,'RGBA')
    for p in pastes:
        k,x,y,a=p[:4]; small=len(p)>4
        e=(EMS if small else EM)[k].copy()
        bob=int(4*math.sin(t*8+(x/40))) if k in ('💃','🕺') else 0
        if a<1: e.putalpha(e.getchannel('A').point(lambda v:int(v*a)))
        im.alpha_composite(e,(int(x),int(y)+bob))
    im.convert('RGB').save(f'{OUT}/f{i:04d}.png')
import sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
for i in range(N): frame(i)
print('frames',N)
