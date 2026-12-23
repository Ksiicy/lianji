const CACHE='lianji-app-bc1407d97198';
const page=new URL('./',self.location.href).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const response=await fetch(new Request(page,{cache:'reload',credentials:'same-origin'}));
 if(!response.ok || !(await response.clone().text()).includes('<meta name="application-name" content="练记">')) throw Error('Page unavailable');
 await cache.put(page,response);
 await cache.addAll(['./app.webmanifest','./icon-192.png','./icon-512.png']);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith('lianji-app-')&&key!==CACHE) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
 const isPage=e.request.mode==='navigate' && [new URL(page).pathname,new URL('index.html',page).pathname].includes(url.pathname);
 if(isPage){
   e.respondWith(caches.open(CACHE).then(async c=>{
     try{
       const response=await fetch(e.request);
       if(response.ok && (await response.clone().text()).includes('<meta name="application-name" content="练记">')){
         await c.put(page,response.clone());return response;
       }
     }catch{}
     return (await c.match(page))||Response.error();
   }));return;
 }
 if(['app.webmanifest','icon-192.png','icon-512.png'].some(asset=>new URL(asset,page).href===url.href))e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request))||fetch(e.request)));
});