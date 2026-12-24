try{importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js')}catch(e){}
// AnnoeullinInTheAir – service worker : réseau d'abord (mises à jour), cache en secours (hors ligne)
const V='aap-v6';const CORE=['./','./index.html','./config.js','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon-32.png','./beffroi.svg','./ajouts.json','./maville.js','./notif.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('aap-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(/\/cadeau(\/|$)/.test(u.pathname))return;
 const net=k=>fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(k||r.url,cp))}return res}).catch(()=>caches.match(k||r.url));
 if(r.mode==='navigate'){e.respondWith(net('./index.html'));return}
 if(/\/data\/(live|ajouts|annonces|selection|transport|services)\//.test(u.pathname)||(u.origin===location.origin&&/ajouts\.json$/.test(u.pathname))){e.respondWith(net());return}
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m);return m||f}))}
});
