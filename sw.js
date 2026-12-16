const key='banya-pages-v2'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','main.js','app.webmanifest','icon.png','icon.svg','banya_cabin.jpg','banya_shelf.jpg'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 e.respondWith(caches.open(key).then(async c=>{
  try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)await c.put(e.request,r.clone());return r}
  catch{return await c.match(e.request)||(e.request.mode==='navigate'?await c.match('./'):Response.error())}
 }))
}
