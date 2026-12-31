/* The app used to live here at the top, and kept a copy of itself for when there's no internet. It lives at /pd-1/ now and
   keeps its own copy there. This one tidies up the old copy and goes away. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const here=new URL('./',self.location).href,app=here+'pd-1/';
  for(const name of await caches.keys()){const box=await caches.open(name);for(const q of await box.keys())if(q.url.startsWith(here)&&!q.url.startsWith(app))await box.delete(q)}
  await self.registration.unregister();
})()));
