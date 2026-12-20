// MetropoleInTheAir – service worker : réseau d'abord pour la page (mises à jour), cache en secours (hors ligne)
const V='ita-v11';const CORE=['./','./index.html','./accueil.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ita-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin===location.origin&&/^\/(annoeullin|essai)\//.test(u.pathname))return;
 if(r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html|accueil\.html)?$/.test(u.pathname))){const k=/accueil\.html$/.test(u.pathname)?'./accueil.html':'./index.html';e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(k,cp))}return res}).catch(()=>caches.match(k)));return}
 if(u.origin===location.origin&&/\/data\/(live|guide|ajouts)\//.test(u.pathname)){e.respondWith(fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r.url,cp))}return res}).catch(()=>caches.match(r.url)));return}
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m);return m||f}))}
});
