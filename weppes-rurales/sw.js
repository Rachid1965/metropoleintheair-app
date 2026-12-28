// WeppesInTheAir – service worker : réseau d'abord (mises à jour), cache en secours (hors ligne)
const V='wpr-v2';const CORE=['./','./index.html','./config.js','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon-32.png','./beffroi.svg','./ajouts.json','./mairies.js','./passage.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('aap-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(/\/cadeau(\/|$)/.test(u.pathname))return;
 const net=k=>fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(k||r.url,cp))}return res}).catch(()=>caches.match(k||r.url));
 if(r.mode==='navigate'){e.respondWith(net('./index.html'));return}
 if(/\/data\/(live|ajouts|annonces|selection|transport|services)\//.test(u.pathname)||(u.origin===location.origin&&/ajouts\.json$/.test(u.pathname))){e.respondWith(net());return}
 if(u.origin===location.origin||(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||(u.hostname==='app.metropoleintheair.com'&&u.pathname.startsWith('/data/fonts/')))){e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m);return m||f}))}
});

/* Notifications envoyées par le serveur InTheAir */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'WeppesInTheAir',body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'WeppesInTheAir',{body:d.body||'',icon:'icon-192.png',badge:'favicon-32.png',data:{url:d.url||'./'},lang:'fr'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.location.href).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url.split('#')[0]===u.split('#')[0]&&'focus' in c){c.navigate(u).catch(()=>{});return c.focus()}}return clients.openWindow(u)}))});
