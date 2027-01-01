/* MetropoleInTheAir-Lille : met l'agenda de la métropole à disposition de « Ma métropole durable » (sorties nature, réparation, zéro déchet). 1/01/2027 */
(function(){if(window.EVS&&window.EVS.length)return;window.EVS=window.EVS||[];var H='https://app.metropoleintheair.com',t=Math.floor(Date.now()/36e5);
Promise.all([fetch(H+'/data/live/mel.json?t='+t).then(function(r){return r.json()}).catch(function(){return {}}),fetch(H+'/data/ajouts/mel.json?t='+t).then(function(r){return r.json()}).catch(function(){return []})]).then(function(a){
 var P=(a[0]&&a[0].places)||{},N={},L=[];try{[].forEach.call(document.querySelectorAll('#cities button[data-c]'),function(b){N[b.dataset.c]=(b.querySelector('.nm')||b).textContent.trim()})}catch(e){}
 ((a[0]&&a[0].events)||[]).forEach(function(e){var p=P[e[3]]||[];L.push({d:e[0],h:e[1],t:e[2],end:e[9]||'',key:'mel',com:N[p[1]]||''})});
 (a[1]||[]).forEach(function(e){L.push({d:e.d,h:e.h,t:e.t,end:e.fin||'',key:'mel',com:e.commune||'',en:e.en,nl:e.nl,de:e.de,es:e.es,type:e.type})});
 [].push.apply(window.EVS,L)})})();
