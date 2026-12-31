/* PocketDither PD-1: keeps a copy of the app on the device, so it opens with no internet.
   Online, the newest files always win; the copy is only used when the internet is gone or too slow.
   FILES must list everything the app needs. Add new files here, or PD-1 breaks offline. */
const BOX='pd1-app',SLOW=4000;
const FILES=['./','index.html','styles.css','manifest.json','fonts/JetBrainsMono.woff2','icons/icon-192.png','icons/icon-512.png','icons/icon-mask-512.png','icons/apple-180.png',
 ...['data','helpers','state','sound','engine','screen','mix','shuffle','squeeze','motion','loopfile','hub','demo','access','share','install','feedback','ui'].map(n=>`js/${n}.js`)];
const full=f=>new URL(f,self.registration.scope).href;

self.addEventListener('install',e=>e.waitUntil(caches.open(BOX).then(b=>b.addAll(FILES.map(f=>new Request(full(f),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);u.search=u.hash='';if(u.href===full('index.html'))u.href=full('./');
 if(q.method!=='GET'||!FILES.some(f=>full(f)===u.href))return;
 e.respondWith((async()=>{const box=await caches.open(BOX),kept=await box.match(u.href);
  const net=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(!r.ok||r.redirected)throw r;await box.put(u.href,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  if(!kept)return net.catch(r=>{if(r instanceof Response)return r;throw r});
  return Promise.race([net,new Promise((_,no)=>setTimeout(no,SLOW))]).catch(()=>kept)})())});
