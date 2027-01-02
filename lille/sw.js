// MetropoleInTheAir-Lille (essai) : réseau d'abord pour la page, cache en secours ; données depuis le cache, mises à jour en arrière-plan
const V='lil-d18bad93';const CORE=['./','./manifest.json','./icon-192.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lil-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(/\/(cadeau|essai)(\/|$)/.test(u.pathname))return;
 if(r.mode==='navigate'){const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('./',cp))}return res});e.respondWith(net.catch(()=>caches.open(V).then(c=>c.match('./'))));return}
 // petits programmes du guide : réseau d'abord, une seule copie en mémoire (sans le ?t=)
 if(u.origin===location.origin&&/^\/data\/guide\/[a-z_]+\.js$/.test(u.pathname)){const key=u.origin+u.pathname;const net=fetch(key,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(key,cp))}return res});e.waitUntil(net.catch(()=>{}));e.respondWith(caches.open(V).then(c=>c.match(key)).then(m=>m?Promise.race([net.catch(()=>m),new Promise(r=>setTimeout(()=>r(m),2500))]):net));return}
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res});if(m){e.waitUntil(f.catch(()=>{}));return m}return f})))}
});
