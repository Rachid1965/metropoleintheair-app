/* Accueil plus compact (Christophe, 26/12/2026) : moins de vide sous « Je cherche une sortie »,
   « Mes envies » et « Appuyez ici » sur une ligne, cartes du bas (Pour vous, Agenda, Où manger…) plus basses.
   Chargé par coeur.js. Pour annuler : retirer la ligne compact.js de coeur.js. */
(function(){
if(window.itaCompactOK)return;window.itaCompactOK=1;
var s=document.createElement('style');s.id='itaCompact';s.textContent=
'body header.top #recherche{margin-bottom:0!important}'+
'body header.top #recherche details.dur{margin:0 0 2px!important}'+
'body header.top #recherche .sr{padding-bottom:10px!important}'+
'body header.top .w>#prefb{display:inline-flex;align-items:center;width:auto;max-width:calc(100% - 40px);white-space:nowrap;min-height:40px;margin:10px 0 0!important;padding:6px 14px!important;font-size:14px!important;vertical-align:middle}'+
'body header.top .w>#prefb+.acc2g.inl{display:inline-flex!important;align-items:center;gap:4px;margin:10px 0 0 8px!important;font-size:13px!important;vertical-align:middle}'+
'body header.top .w>#prefb+.acc2g.inl>span:last-child{display:none!important}'+
'body header.top #pour-vous{margin-top:10px!important}'+
'body header.top #pour-vous .pv{padding:8px 14px 6px!important;margin-top:0!important;border-radius:14px!important}'+
'body header.top #pour-vous .pv>h2{font-size:19px!important;margin:0!important}'+
'body header.top #pour-vous .pv>h2 button{min-height:48px!important}'+
'body #itaBas{gap:6px!important;padding-top:6px!important}'+
'body #itaBas>.sec.alg:not(.ouv)>h2{font-size:17px!important}'+
'body #itaBas>.sec.alg:not(.ouv)>h2 button{min-height:54px!important;row-gap:0!important;padding:4px 0!important}'+
'body #itaBas>.sec.alg:not(.ouv)>h2 button::before{font-size:12.5px!important;margin-top:1px!important;line-height:1.3!important}'+
'body #itaBas>.sec.alg>h2 button .spPill{padding:2px 8px!important;font-size:12px!important}';
document.head.appendChild(s);
})();
