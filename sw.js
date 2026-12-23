// Guarda YovoY para que abra sin internet. Siempre intenta traer la versión nueva primero.
const CACHE='yovoy-app-4';
const ARCHIVOS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
// Solo borra cachés viejas de esta app (antes se llamaba Rodando) (la Bitácora vive en el mismo sitio y tiene las suyas).
// Fuentes y el mapa (Leaflet) se guardan la primera vez que cargan; así el mapa simple abre sin señal.
const FIJOS=['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('rodando-')||x.startsWith('yovoy-'))&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(FIJOS.includes(u.hostname)){
    e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res})));return}
  if(u.origin!==location.origin||!u.pathname.startsWith(new URL('./',self.registration.scope).pathname))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('index.html'))));
});
