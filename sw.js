const V='cgps-v1';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  // La app: red primero (para recibir versiones nuevas), copia si no hay red
  if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));return}
  // Librerías (Leaflet, iconos): caché primero
  if(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.host)){e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r})))}
});
// Tocar un aviso de mensaje: vuelve a la app (o la abre) en ese chat
self.addEventListener('notificationclick',e=>{
  e.notification.close();const o=e.notification.data&&e.notification.data.chat;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L[0];
    if(c){if(o)c.postMessage({chat:o});return c.focus().catch(()=>{})}
    return self.clients.openWindow('./'+(o?'?chat='+encodeURIComponent(o):''))}));
});
