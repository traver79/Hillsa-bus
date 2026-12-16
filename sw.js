const CACHE='hillsa-v2-20261216';
const home=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll([new Request(home,{cache:'reload'}),'./manifest.json']);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await caches.delete('hillsa-v1');
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  const key=req.mode==='navigate'?home:req.url;
  if(key!==home&&!key.endsWith('/manifest.json'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(req);
      if(response.ok)await cache.put(key,response.clone());
      return response;
    }catch{
      return (await cache.match(key))||Response.error();
    }
  })());
});
