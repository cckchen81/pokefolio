const VERSION='2.2.0',root=self.registration.scope;
const prefix='pokefolio-local@'+root+'@',cacheName=prefix+VERSION;
const files=['./','manifest.webmanifest','icon-192.png','icon-512.png'].map(f=>new URL(f,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const response=await fetch(root,{cache:'reload'});
 if(!response.ok||!(await response.clone().text()).includes('const PFversion='+JSON.stringify(VERSION)+';'))throw Error('Incomplete release');
 const cache=await caches.open(cacheName);
 await cache.addAll(files.slice(1).map(u=>new Request(u,{cache:'reload'})));
 await cache.put(root,response);
})()));
self.addEventListener('message',e=>{
 if(e.data?.type==='ACTIVATE_POKEFOLIO')e.waitUntil(self.skipWaiting());
 if(e.data?.type==='POKEFOLIO_VERSION')e.ports[0]?.postMessage({version:VERSION})
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin)return;
 const home=req.mode==='navigate'&&(u.pathname===new URL(root).pathname||u.pathname===new URL('index.html',root).pathname);
 if(!home&&!files.slice(1).includes(req.url))return;
 e.respondWith((async()=>{
   const cache=await caches.open(cacheName);
   return (await cache.match(home?root:req))||fetch(req)
 })())
});
