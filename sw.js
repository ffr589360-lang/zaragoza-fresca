// Zaragoza Fresca: guarda la app para abrirla sin conexión
const CACHE='zgz-fresca-v12';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js','https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  // Rutas, búsquedas y datos: siempre de internet
  if(/routing|nominatim|supabase|zaragoza\.es|idezar|open-meteo|citybik/.test(u.host))return;
  // Mapas: primero caché, si no internet (y se guarda)
  if(/basemaps|arcgisonline|openfreemap/.test(u.host)){e.respondWith(caches.open(CACHE+'-tiles').then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));return}
  // App: internet primero, caché si no hay conexión
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)))});
