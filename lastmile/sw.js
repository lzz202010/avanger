const key='lastmile-v4';
const files=['./','./index.html','./main.css','./main.js','./deck.js','./bank.js','./study.js','./planner.js','./manifest.webmanifest','./touch.png','./icon-192.png','./icon-512.png'];
const urls=files.map(f=>new URL(f,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key);
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('lastmile-')&&k!==key)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url); url.search='';url.hash='';
 if(e.request.method!=='GET'||!urls.includes(url.href))return;
 e.respondWith(caches.open(key).then(async cache=>(await cache.match(url.href))||fetch(e.request)));
});
