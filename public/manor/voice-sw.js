// Offline rehearsal. Restrict caching to this origin's public studio resources.
const version='tellshade-studio-shell-v1'
const files=['play.html','speech-worker.js','booth.jpg','0.jpg','line.mp3','jost.woff','playfair-display.woff',...Array.from({length:35},(_,i)=>'cast'+String(i).padStart(2,'0')+'.mp3')]
const urls=files.map(n=>new URL(n,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('message',e=>{
 if(e.data==='saveStudio')e.waitUntil((async()=>{
  const c=await caches.open(version)
  for(let n=0;n<urls.length;n+=5)await Promise.all(urls.slice(n,n+5).map(async u=>{
   if(!await c.match(u))await c.add(u)
  }))
 })())
})
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||!urls.includes(r.url.split('#')[0])||r.headers.has('range'))return
 e.respondWith((async()=>{
  try{
   const res=await fetch(r)
   if(res.ok&&res.type==='basic'&&!res.redirected){
    const copy=res.clone()
    try{await (await caches.open(version)).put(r,copy)}catch{}
    return res
   }
   return (await caches.match(r,{cacheName:version}))||res
  }catch{return (await caches.match(r,{cacheName:version}))||Response.error()}
 })())
})
