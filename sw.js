// Sproutfy service worker: ưu tiên mạng, có bản lưu để mở lại khi mất mạng
const C="sproutfy-v3",FILES=["./","index.html","icon-192.png","icon-512.png","manifest.webmanifest"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;   // dữ liệu Supabase luôn lấy trực tiếp
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r)));
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./")))});
self.addEventListener("push",e=>{const d=e.data?e.data.json():{};e.waitUntil(self.registration.showNotification(d.title||"Sproutfy",{body:d.body,icon:"icon-192.png",tag:d.tag,silent:!!d.silent}))});
