import json
DATA = json.load(open('/home/claude/odr/data.json'))
CSS = open('/home/claude/odr/css.txt').read() if False else None
block = r'''<link rel="stylesheet" href="https://app.metropoleintheair.com/data/lib/leaflet/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
<style>
.odr{--nv:#16376b;--or:#d4af37;--cr:#f5efe0;font-family:inherit;color:var(--nv);max-width:1100px;margin:0 auto}
.odr *{box-sizing:border-box}
.odr-hero{background:var(--nv);color:var(--cr);border-radius:14px;padding:26px 24px 20px;border-bottom:3px solid var(--or)}
.odr-top{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;margin-bottom:10px}
.odr-mets,.odr-lang{display:flex;gap:6px;flex-wrap:wrap}
.odr-mets button,.odr-lang button{background:transparent;border:1px solid #6d82a8;color:var(--cr);border-radius:20px;padding:4px 12px;font-size:13px;cursor:pointer;min-height:32px}
.odr-mets button.on,.odr-lang button.on{border-color:var(--or);color:var(--or)}
.odr-mets button.on{background:rgba(212,175,55,.14)}
.odr h1.odr-t{font-family:Georgia,serif;font-style:italic;font-weight:400;color:var(--or)!important;font-size:clamp(28px,4vw,40px);margin:0 0 6px;line-height:1.15}
.odr-s{font-size:16px;color:#e9dfc4;margin:0 0 14px;line-height:1.5}
.odr-back{color:var(--or)!important;font-size:14px;text-decoration:none!important}
.odr-f{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 6px}
.odr-f button{background:#fff;border:1px solid #c9b77a;color:var(--nv);border-radius:20px;padding:5px 14px;font-size:14px;cursor:pointer}
.odr-f button.on{background:var(--nv);color:var(--or);border-color:var(--nv)}
#odr-map{height:380px;border-radius:12px;border:2px solid var(--or);margin:12px 0 18px;z-index:0}
.odr-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.odr-c{background:var(--cr);border-radius:10px;border-top:4px solid var(--or);padding:14px 16px;display:flex;flex-direction:column;gap:4px}
.odr-c h3{font-family:Georgia,serif;font-size:18px!important;margin:0!important;color:var(--nv)!important;line-height:1.25}
.odr-ty{font-size:13px;color:#4a5f86}
.odr-sc{font-size:14px;margin-top:4px}
.odr-sc b{background:var(--nv);color:var(--or);border-radius:6px;padding:1px 7px;margin-right:6px;font-weight:600}
.odr-pk{font-size:13px;color:#4a5f86;line-height:1.5}
.odr-badge{display:inline-block;background:var(--or);color:var(--nv);font-size:11px;border-radius:10px;padding:1px 8px;margin-left:4px;vertical-align:middle}
.odr-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.odr-c a.odr-go{margin-top:auto;padding-top:8px;color:#7a5c14!important;font-weight:600;font-size:14px;text-decoration:none!important}
.odr-c a.odr-go:hover{text-decoration:underline!important}
.odr-tel{font-size:13px;color:var(--nv)}
.odr-n{font-size:12.5px;color:#5b6b88;margin:22px 0 4px;line-height:1.5;border-top:1px solid #e2d6b0;padding-top:12px}
@media (max-width:640px){#odr-map{height:300px}.odr-hero{padding:20px 16px 16px}}
</style>
<div class="odr" id="odr">
<div class="odr-hero">
<div class="odr-top"><div class="odr-mets" id="odr-mets"></div><div class="odr-lang"><button data-l="fr" class="on">FR</button><button data-l="en">EN</button><button data-l="nl">NL</button></div></div>
<h1 class="odr-t" id="odr-t"></h1>
<p class="odr-s" id="odr-s"></p>
<a class="odr-back" id="odr-back" href="/metropoleintheair"></a>
</div>
<div class="odr-f" id="odr-f"></div>
<div id="odr-map"></div>
<div class="odr-g" id="odr-g"></div>
<p class="odr-n" id="odr-n"></p>
</div>
<script src="https://app.metropoleintheair.com/data/lib/leaflet/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
<script>
(function(){
/* Où dormir — une sélection par métropole (relevé Booking : Roubaix 15/12/2026, Lille, Lyon, Bruxelles 17/12/2026).
   D[métropole] = [nom, type ch|ap|ho, quartier, note, avis, [lat,lon], lien, siteDirect, tél., atouts, auxPortes, zone, accès [[m|t, station, min]] ou "car"] */
var D=__DATA__;
var MET={lille:{fr:"Métropole lilloise",en:"Lille metropolitan area",nl:"Metropool Rijsel",c:[50.6365,3.0635]},lyon:{fr:"Métropole de Lyon",en:"Lyon",nl:"Lyon",c:[45.7597,4.8357]},bruxelles:{fr:"Bruxelles",en:"Brussels",nl:"Brussel",c:[50.8467,4.3525]}};
var T={
fr:{t:{lille:"✦ Où dormir à Lille et à Roubaix",lyon:"✦ Où dormir à Lyon",bruxelles:"✦ Où dormir à Bruxelles"},
s:{lille:"Nos adresses à Lille et à Roubaix, notées 9/10 et plus par les voyageurs, de l'hôtel à la maison entière, plus un coup de cœur aux portes de Roubaix.",lyon:"12 adresses notées 9/10 et plus par les voyageurs, des grands hôtels aux chambres d'hôtes du Vieux-Lyon.",bruxelles:"12 adresses notées 9/10 et plus par les voyageurs, à quelques pas de la Grand-Place pour la plupart."},
back:"← L'agenda des sorties",all:"Toutes",zl:"Lille",zr:"Roubaix",ch:"Chambres d'hôtes",ap:"Appartements et studios",ho:"Hôtels",ch1:"Chambres d'hôtes",ap1:"Appartement",ho1:"Hôtel",avis:"avis",site:"Site de l'hôte →",bk:"Voir sur Booking.com →",tel:"Tél.",near:"Aux portes de Roubaix",
M:"Métro",Tr:"Tram",w:"min à pied",car:"en voiture : 10 min du centre de Roubaix",park:"Parking",garden:"Jardin",resto:"Restaurant",adult:"Adultes uniquement",beds6:"6 couchages",house:"Maison entière",hist:"Bâtiment historique",hostel:"Auberge de jeunesse",spa:"Spa",gal:"Galerie d'art",fam:"Familles et groupes",
note:"Sélection indépendante, sans partenariat ni commission. Notes Booking.com relevées en décembre 2026 (le 15 pour Roubaix, le 17 pour Lille, Lyon et Bruxelles) : elles peuvent évoluer. Quand l'hôte a son propre site, nous vous y envoyons directement."},
en:{t:{lille:"✦ Where to stay in Lille and Roubaix",lyon:"✦ Where to stay in Lyon",bruxelles:"✦ Where to stay in Brussels"},
s:{lille:"Our picks in Lille and Roubaix, rated 9/10 or higher by guests, from hotels to whole houses, plus one favourite just outside Roubaix.",lyon:"12 places rated 9/10 or higher by guests, from grand hotels to B&Bs in Vieux-Lyon.",bruxelles:"12 places rated 9/10 or higher by guests, most of them a short walk from the Grand-Place."},
back:"← The what's-on guide",all:"All",zl:"Lille",zr:"Roubaix",ch:"B&Bs",ap:"Apartments and studios",ho:"Hotels",ch1:"B&B",ap1:"Apartment",ho1:"Hotel",avis:"reviews",site:"Host's website →",bk:"See on Booking.com →",tel:"Phone",near:"Just outside Roubaix",
M:"Metro",Tr:"Tram",w:"min walk",car:"by car: 10 min from central Roubaix",park:"Parking",garden:"Garden",resto:"Restaurant",adult:"Adults only",beds6:"Sleeps 6",house:"Whole house",hist:"Historic building",hostel:"Hostel",spa:"Spa",gal:"Art gallery",fam:"Families and groups",
note:"Independent selection, no partnership or commission. Booking.com scores checked in December 2026 (on the 15th for Roubaix, the 17th for Lille, Lyon and Brussels); they may change. When the host has their own website, we link to it directly."},
nl:{t:{lille:"✦ Overnachten in Rijsel en Roubaix",lyon:"✦ Overnachten in Lyon",bruxelles:"✦ Overnachten in Brussel"},
s:{lille:"Onze adressen in Rijsel en Roubaix met een gastenscore van 9/10 of hoger, van hotel tot volledig huis, plus één favoriet net buiten Roubaix.",lyon:"12 adressen met een gastenscore van 9/10 of hoger, van grote hotels tot B&B's in Vieux-Lyon.",bruxelles:"12 adressen met een gastenscore van 9/10 of hoger, de meeste op loopafstand van de Grote Markt."},
back:"← De uitagenda",all:"Alle",zl:"Rijsel",zr:"Roubaix",ch:"B&B's",ap:"Appartementen en studio's",ho:"Hotels",ch1:"B&B",ap1:"Appartement",ho1:"Hotel",avis:"beoordelingen",site:"Website van de gastheer →",bk:"Bekijk op Booking.com →",tel:"Tel.",near:"Net buiten Roubaix",
M:"Metro",Tr:"Tram",w:"min lopen",car:"met de auto: 10 min van het centrum van Roubaix",park:"Parkeren",garden:"Tuin",resto:"Restaurant",adult:"Alleen volwassenen",beds6:"6 slaapplaatsen",house:"Volledig huis",hist:"Historisch pand",hostel:"Jeugdherberg",spa:"Spa",gal:"Kunstgalerie",fam:"Gezinnen en groepen",
note:"Onafhankelijke selectie, zonder partnerschap of commissie. Booking.com-scores van december 2026 (de 15e voor Roubaix, de 17e voor Rijsel, Lyon en Brussel); ze kunnen veranderen. Heeft de gastheer een eigen website, dan verwijzen we daar rechtstreeks naar."}};
var lang="fr",met="lille",cat="all",map,lay;
try{var q=new URLSearchParams(location.search);var l=q.get("lang")||localStorage.getItem("ita-lang")||(navigator.language||"").slice(0,2);if(T[l])lang=l;
 var m=q.get("m")||localStorage.getItem("ita-metro");if(D[m])met=m;}catch(e){}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function acc(a,L){if(a==="car")return "🚗 "+L.car;return a.map(function(x){return (x[0]=="t"?"🚋 "+L.Tr:"🚇 "+L.M)+" « "+esc(x[1])+" » · "+x[2]+" "+L.w;}).join("<br>");}
function cats(){return met=="lille"?["all","zl","zr","ho","ch","ap"]:["all","ho","ch","ap"];}
function keep(h,c){if(c=="all")return true;if(c=="zl")return h[11]=="lille";if(c=="zr")return h[11]=="roubaix";return h[1]==c;}
function save(){try{localStorage.setItem("ita-metro",met);localStorage.setItem("ita-lang",lang);var u=new URL(location.href);u.searchParams.set("m",met);if(lang!="fr")u.searchParams.set("lang",lang);else u.searchParams.delete("lang");history.replaceState(null,"",u);}catch(e){}}
function render(){var L=T[lang],H=D[met];document.documentElement.lang=lang;
 document.getElementById("odr-t").textContent=L.t[met];document.getElementById("odr-s").textContent=L.s[met];
 var bk=document.getElementById("odr-back");bk.textContent=L.back;bk.href="/metropoleintheair?m="+met+(lang!="fr"?"&lang="+lang:"");
 document.getElementById("odr-n").textContent=L.note;
 document.querySelectorAll("#odr .odr-lang button").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-l")==lang);});
 var ms=document.getElementById("odr-mets");ms.innerHTML="";Object.keys(MET).forEach(function(k){var b=document.createElement("button");b.textContent=MET[k][lang];b.setAttribute("aria-pressed",String(k==met));if(k==met)b.className="on";b.onclick=function(){met=k;cat="all";save();render();};ms.appendChild(b);});
 var f=document.getElementById("odr-f");f.innerHTML="";
 cats().forEach(function(c){var n=H.filter(function(h){return keep(h,c);}).length;if(!n)return;var b=document.createElement("button");b.textContent=L[c]+" ("+n+")";if(c==cat)b.className="on";b.onclick=function(){cat=c;render();};f.appendChild(b);});
 var list=H.filter(function(h){return keep(h,cat);}),html="";
 list.forEach(function(h){var pk=h[9].map(function(k){return L[k];}).join(" · ");
  html+='<div class="odr-c"><h3>'+esc(h[0])+(h[10]?'<span class="odr-badge">'+L.near+'</span>':'')+'</h3><div class="odr-ty">'+L[h[1]+"1"]+' · '+esc(h[2])+(met=="lille"?' · '+(h[11]=="roubaix"?"Roubaix":L.zl):'')+'</div>'+
  '<div class="odr-sc"><b>'+h[3]+'</b><span class="odr-sr"> / 10, </span>'+h[4]+' '+L.avis+' (Booking.com)</div>'+(pk?'<div class="odr-pk">'+pk+'</div>':'')+
  '<div class="odr-pk">'+acc(h[12],L)+'</div>'+(h[8]?'<div class="odr-tel">'+L.tel+' '+h[8]+'</div>':'')+
  '<a class="odr-go" href="'+h[6]+'" target="_blank" rel="noopener nofollow">'+(h[7]?L.site:L.bk)+'</a></div>';});
 document.getElementById("odr-g").innerHTML=html;
 if(window.L&&document.getElementById("odr-map")){
  if(!map){map=window.L.map("odr-map",{scrollWheelZoom:false});window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:"© OpenStreetMap"}).addTo(map);}
  if(lay)map.removeLayer(lay);lay=window.L.featureGroup();
  list.forEach(function(h){window.L.circleMarker(h[5],{radius:8,color:"#16376b",weight:2,fillColor:"#d4af37",fillOpacity:.95}).bindPopup('<b>'+esc(h[0])+'</b><br>'+L[h[1]+"1"]+' · '+h[3]+'/10<br><a href="'+h[6]+'" target="_blank" rel="noopener nofollow">'+(h[7]?L.site:L.bk)+'</a>').addTo(lay);});
  lay.addTo(map);if(list.length)map.fitBounds(lay.getBounds(),{padding:[25,25],maxZoom:15});}
}
document.querySelectorAll("#odr .odr-lang button").forEach(function(b){b.onclick=function(){lang=b.getAttribute("data-l");save();render();};});
function go(){if(window.L)render();else setTimeout(go,200);}
render();go();
})();
</script>'''
block = block.replace('__DATA__', json.dumps(DATA, ensure_ascii=False, separators=(',', ':')))
open('/home/claude/odr/odr_block.html','w').write(block)
print(len(block))
