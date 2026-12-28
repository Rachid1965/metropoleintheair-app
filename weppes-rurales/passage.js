/* Démo « Weppes rurales » : choix « J'habite à… / De passage dans les Weppes », en 5 langues.
   Habitant : mairie de son village, agenda, à découvrir. Visiteur : bienvenue, à découvrir, agenda ; les mairies passent en bas.
   Mémorisé (wpr_mode) ; ?mode=habitant|visiteur ; une langue autre que le français choisit « visiteur » par défaut. */
(function(){
'use strict';
var X={
 fr:{q:'Vous habitez les Weppes ou vous êtes de passage ?',hab:"🏠 J'habite dans l'un des 10 villages",vis:'🧳 Je suis de passage',
  eh:'🏠 Vous habitez ici',ev:'🧳 Vous êtes de passage',chg:'changer',
  bt:'Bienvenue dans les Weppes',bc:'de passage',
  b1:'Aux portes de Lille, dix villages entre champs, étangs et chemins de mémoire.',
  b2:'🖼️ Le Musée de la Bataille de Fromelles : accueil en français, anglais et néerlandais, audioguide inclus.',
  b3:'🕊️ Le parc-mémorial australien (statue « Cobbers ») et le cimetière VC Corner, à quelques minutes.',
  b4:'🚲 Une boucle vélo balisée de 37 km au départ du musée.',
  b5:'📅 Les rendez-vous des villages, jour par jour, dans la langue de votre choix.'},
 en:{q:'Do you live in the Weppes or are you visiting?',hab:'🏠 I live in one of the 10 villages',vis:'🧳 I am visiting',
  eh:'🏠 You live here',ev:'🧳 You are visiting',chg:'change',
  bt:'Welcome to the Weppes',bc:'visiting',
  b1:'On Lille’s doorstep, ten villages among fields, ponds and remembrance trails.',
  b2:'🖼️ The Museum of the Battle of Fromelles: welcome in French, English and Dutch, audioguide included.',
  b3:'🕊️ The Australian Memorial Park (“Cobbers” statue) and VC Corner cemetery, a few minutes away.',
  b4:'🚲 A signposted 37 km cycle loop starting at the museum.',
  b5:'📅 What is on in the villages, day by day, in your language.'},
 nl:{q:'Woont u in de Weppes of bent u op bezoek?',hab:'🏠 Ik woon in een van de 10 dorpen',vis:'🧳 Ik ben op bezoek',
  eh:'🏠 U woont hier',ev:'🧳 U bent op bezoek',chg:'wijzigen',
  bt:'Welkom in de Weppes',bc:'op bezoek',
  b1:'Vlak bij Rijsel, tien dorpen tussen velden, vijvers en herdenkingsroutes.',
  b2:'🖼️ Het Museum van de Slag bij Fromelles: onthaal in het Frans, Engels en Nederlands, audiogids inbegrepen.',
  b3:'🕊️ Het Australische herdenkingspark (beeld „Cobbers”) en de begraafplaats VC Corner, op enkele minuten.',
  b4:'🚲 Een bewegwijzerde fietslus van 37 km vanaf het museum.',
  b5:'📅 Wat er te doen is in de dorpen, dag na dag, in uw taal.'},
 de:{q:'Wohnen Sie in den Weppes oder sind Sie zu Besuch?',hab:'🏠 Ich wohne in einem der 10 Dörfer',vis:'🧳 Ich bin zu Besuch',
  eh:'🏠 Sie wohnen hier',ev:'🧳 Sie sind zu Besuch',chg:'ändern',
  bt:'Willkommen in den Weppes',bc:'zu Besuch',
  b1:'Vor den Toren von Lille, zehn Dörfer zwischen Feldern, Teichen und Gedenkwegen.',
  b2:'🖼️ Das Museum der Schlacht von Fromelles: Empfang auf Französisch, Englisch und Niederländisch, Audioguide inklusive.',
  b3:'🕊️ Der australische Gedenkpark (Statue „Cobbers“) und der Friedhof VC Corner, wenige Minuten entfernt.',
  b4:'🚲 Eine ausgeschilderte 37-km-Radrunde ab dem Museum.',
  b5:'📅 Was in den Dörfern los ist, Tag für Tag, in Ihrer Sprache.'},
 es:{q:'¿Vive en los Weppes o está de paso?',hab:'🏠 Vivo en uno de los 10 pueblos',vis:'🧳 Estoy de paso',
  eh:'🏠 Vive aquí',ev:'🧳 Está de paso',chg:'cambiar',
  bt:'Bienvenido a los Weppes',bc:'de paso',
  b1:'A las puertas de Lille, diez pueblos entre campos, estanques y caminos de la memoria.',
  b2:'🖼️ El Museo de la Batalla de Fromelles: atención en francés, inglés y neerlandés, audioguía incluida.',
  b3:'🕊️ El parque memorial australiano (estatua «Cobbers») y el cementerio VC Corner, a pocos minutos.',
  b4:'🚲 Un circuito en bici señalizado de 37 km con salida en el museo.',
  b5:'📅 Lo que pasa en los pueblos, día a día, en su idioma.'}
};
function lg(){var l=String(document.documentElement.lang||'fr').slice(0,2);return X[l]?l:'fr'}
function e(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var KEY='wpr_mode',MODE='';
try{var q=new URLSearchParams(location.search).get('mode');if(q==='habitant'||q==='visiteur'){localStorage.setItem(KEY,q)}MODE=localStorage.getItem(KEY)||''}catch(x){}
if(!MODE&&lg()!=='fr')MODE='visiteur';
window.WPR_MODE=MODE;
var css=document.createElement('style');
css.textContent='#wprMode{margin:12px 12px 4px;padding:12px 14px;border-radius:14px;background:#fff;border:1px solid var(--line,#e5e7eb)}#wprMode b{display:block;font-size:16px;line-height:1.3;margin-bottom:8px}#wprMode .row{display:flex;flex-direction:column;gap:8px}#wprMode button{font:inherit;font-size:15px;min-height:46px;padding:8px 12px;border-radius:12px;border:1px solid var(--brand,#1f3a8a);background:var(--brand,#1f3a8a);color:#fff;text-align:left;cursor:pointer}#wprMode button.l{background:#0f766e;border-color:#0f766e}#wprMode.done{padding:8px 14px;font-size:14px}#wprMode.done a{margin-left:6px}#bienvenue .bw p{margin:0 0 8px;line-height:1.4}#bienvenue .bw p:first-child{font-weight:600}';
document.head.appendChild(css);
var bar=document.createElement('div');bar.id='wprMode';bar.setAttribute('translate','no');
var W=document.createElement('details');W.className='sec';W.id='bienvenue';W.setAttribute('translate','no');
W.innerHTML='<summary><span class="ic">🧳</span><span class="h"></span><span class="c"></span></summary><div class="body bw"></div>';
function draw(){var x=X[lg()];
 if(!MODE){bar.className='';bar.innerHTML='<b>'+e(x.q)+'</b><div class="row"><button type="button" data-m="habitant">'+e(x.hab)+'</button><button type="button" class="l" data-m="visiteur">'+e(x.vis)+'</button></div>';
  bar.querySelectorAll('button').forEach(function(b){b.onclick=function(){setMode(b.dataset.m)}})}
 else{bar.className='done';bar.innerHTML=e(MODE==='visiteur'?x.ev:x.eh)+' · <a href="#">'+e(x.chg)+'</a>';
  bar.querySelector('a').onclick=function(ev){ev.preventDefault();setMode(MODE==='visiteur'?'habitant':'visiteur')}}
 W.querySelector('.h').textContent=x.bt;W.querySelector('.c').textContent=x.bc;
 W.querySelector('.body').innerHTML=[x.b1,x.b2,x.b3,x.b4,x.b5].map(function(s){return '<p>'+e(s)+'</p>'}).join('');
 W.style.display=MODE==='visiteur'?'':'none';
 var A=document.getElementById('maville'),D=document.getElementById('decouvrir');
 if(MODE==='visiteur'){W.open=true;if(D)D.open=true;if(A)A.open=false}}
function setMode(m){MODE=m;window.WPR_MODE=m;try{localStorage.setItem(KEY,m)}catch(x){}draw();
 try{document.dispatchEvent(new CustomEvent('mvmode',{detail:m}))}catch(x){}
 try{bar.scrollIntoView({block:'start',behavior:'smooth'})}catch(x){}}
function go(){var main=document.querySelector('main');if(!main)return;main.insertBefore(W,main.firstChild);main.insertBefore(bar,main.firstChild);draw();
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 try{document.dispatchEvent(new CustomEvent('mvmode',{detail:MODE}))}catch(x){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
