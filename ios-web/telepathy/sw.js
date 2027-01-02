'use strict';
// Store just the local board. Account and invitation requests stay in Ancestral.
const scope=self.registration.scope;
const prefix='telepathy:'+scope+':',cacheName=prefix+'__REVISION__';
const files=new Set(__FILES__.map(file=>file==='index.html'?scope:new URL(file,scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>
    cache.addAll([...files].map(url=>new Request(url,{cache:'reload',credentials:'omit'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(event.request.mode==='navigate'&&url.href.split('?')[0]===scope+'index.html')url.href=scope;
  if(!files.has(url.href))return;
  event.respondWith(caches.open(cacheName).then(async cache=>await cache.match(url.href)||fetch(event.request)));
});
