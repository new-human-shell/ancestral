// Scope every cache entry to this copy of the installed homestead.
const scope = self.registration.scope;
const prefix = 'ancestral-home:' + new URL(scope).pathname + ':';
const cacheName = prefix + '__REVISION__';
// The static host redirects index.html to its directory. Precache the final
// navigation URL so the offline browser receives a non-redirected response.
const files = new Set(__FILES__.map(path => path === 'index.html' ? scope : new URL(path, scope).href));
const integrity = __INTEGRITY__;
// Keep one verified copy of the soundtrack across consecutive app updates.
// A changed track or filename gives the whole score a different cache.
const scoreName = prefix + 'score-__SCORE__';
const music = url => url.startsWith(scope + 'six-music/');
const download = url => new Request(url, {cache:'reload', credentials:'omit',
  integrity:integrity[url.slice(scope.length)] || ''});
const indexPath = new URL('index.html', scope).pathname;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const previous = self.registration.active && await caches.match(scope);
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll([...files].filter(url => !music(url)).map(download));
      const page = await cache.match(scope);
      if (!page || !(await page.text()).includes('<meta name="ancestral-build" content="__REVISION__">'))
        throw Error('The page and scripts belong to different releases.');
      const score = await caches.open(scoreName);
      const saved = new Set((await score.keys()).map(r => r.url));
      const tracks = [...files].filter(url => music(url) && !saved.has(url));
      // Bound peak memory on phones. A failed install can reuse complete batches.
      for (let i = 0; i < tracks.length; i += 4)
        await score.addAll(tracks.slice(i, i + 4).map(download));
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
    // Older pages cannot apply a waiting worker on reload. Hand off once,
    // without navigating any open game. Future builds wait for the page.
    if (previous && !(await previous.text()).includes('<meta name="ancestral-build"'))
      await self.skipWaiting();
  })());
});
// Keep the current release alive through a conversation or unsent draft.
// A player can switch to the staged copy without closing the Home Screen app.
self.addEventListener('message', event => {
  if (event.data === 'ancestral-apply' && event.source?.url.startsWith(scope))
    event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName && key !== scoreName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate' && url.origin === self.location.origin &&
      (url.pathname === new URL(scope).pathname || url.pathname === indexPath)) url.href = scope;
  if (!files.has(url.href)) return;
  event.respondWith(caches.open(music(url.href) ? scoreName : cacheName)
    .then(async cache => (await cache.match(url.href)) || fetch(event.request)));
});

// A push is only a wake-up. Ask the same origin for this subscription's
// invitation using its scoped, revocable read key. Never show a sender's
// name or a household message on the lock screen.
const gameMarker=new URL('./foosball-bell',scope).href;
const gameReceipt=new URL('./foosball-last',scope).href;
const inviteId=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
const gameCache=()=>caches.open('ancestral-foosball-push');
const icon=new URL('icon-192.png',scope).href;
async function foosballAlert(){
  const cache=await gameCache(),marker=await cache.match(gameMarker);
  if(!marker)return false;
  const {id,family,key}=await marker.json();
  if(!inviteId(id)||typeof family!=='boolean'||typeof key!=='string'||!/^[a-f0-9]{64}$/.test(key))return false;
  const response=await fetch(new URL('./api/together',scope).href,{
    method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id,family,key,op:'foosball-alert'})
  });
  if(!response.ok)return false;
  const {alert}=await response.json();
  if(!inviteId(alert?.id)||!['invite','cancel'].includes(alert.kind))return false;
  const kind=alert.kind,value=kind+':'+alert.id;
  const latest=await cache.match(gameMarker);
  if(!latest||(await latest.json()).key!==key)return false;
  // Other bells can share this endpoint. Don't announce an old game again.
  if(await (await cache.match(gameReceipt))?.text()===value)return false;
  let body;
  if(alert.game==='tilt'){
    body=kind==='invite'?'You’ve been invited to dance at Tilt.':'That Tilt dance invitation ended. Maybe next time.';
  }else if(alert.game==='abc'){
    body=kind==='invite'?'You’ve been invited to play ABC House.':'That ABC House invitation ended. Maybe next time.';
  }else{
    body=kind==='invite'?'You’ve been invited to play foosball.':'Sorry, they walked away. Maybe next time.';
  }
  await self.registration.showNotification('Ancestral',{
    body,tag:'foosball',renotify:true,icon,data:{id:alert.id,kind}
  });
  await cache.put(gameReceipt,new Response(value));
  return true;
}
async function wake(){
  try{if(await foosballAlert())return;}catch{}
  const mail=!!await (await caches.open('ancestral-mail-push')).match(new URL('./mail-bell',scope).href);
  await self.registration.showNotification('Ancestral',{
    body:mail?'You have new mail.':'Someone rang the bell at home.',tag:mail?'mail':'porch',icon
  });
}
// Serialize checks so a delayed invitation response cannot overwrite a cancellation.
let pending=Promise.resolve();
self.addEventListener('push',event=>{
  pending=pending.then(wake,wake);
  event.waitUntil(pending);
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const list=await self.clients.matchAll({type:'window'});
    const home=list.find(c=>c.url.startsWith(scope));
    if(event.notification.tag==='foosball'){
      const {id,kind}=event.notification.data||{};
      const cache=await gameCache();
      const open=kind==='invite'&&inviteId(id)&&await cache.match(gameMarker)&&
        await (await cache.match(gameReceipt))?.text()==='invite:'+id;
      if(!home)return self.clients.openWindow(scope+(open?'#foosball='+id:''));
      await home.focus();
      if(open)home.postMessage({type:'foosball-open',id});
      return;
    }
    const mail=event.notification.tag==='mail';
    if(!home)return self.clients.openWindow(scope+(mail?'#mail':'#letters'));
    await home.focus();home.postMessage(mail?'mail-open':'porch-open');
  })());
});
