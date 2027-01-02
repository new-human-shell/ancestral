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
  const track = /^\/bts-house\/score\/v1\/([0-5])\.mp3$/.exec(url.pathname);
  if (url.origin === self.location.origin && track) return event.respondWith(btsAudio(event.request, track[1]));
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
// The player key stays in the game. This worker can see only unread
// message numbers for this one installation. The baseline skips old chats.
const whatMarker=new URL('./what-bell',scope).href;
const whatCache=()=>caches.open('ancestral-what-push');
async function whatAlert(cache,marker){
  const {id,token,key,latest}=marker;
  if(!inviteId(id)||!inviteId(token)||typeof key!=='string'||!/^[a-f0-9]{64}$/.test(key)||
      !Number.isSafeInteger(latest)||latest<0)return false;
  const active=async()=> (await (await cache.match(whatMarker))?.json())?.token===token;
  const receipt=whatMarker+'/'+token;
  const after=Math.max(latest,Number(await (await cache.match(receipt))?.text()||0));
  if(!Number.isSafeInteger(after))return false;
  const response=await fetch(new URL('./api/together',scope).href,{
    method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id,family:true,key,op:'what-alert'})
  });
  if([401,403,410].includes(response.status)){
    if(await active()){
      await cache.delete(whatMarker);
      await cache.delete(receipt);
      if(self.registration.getNotifications)for(const n of await self.registration.getNotifications())
        if(n.tag.startsWith('what:'+token+':'))n.close();
      for(const client of await self.clients.matchAll({type:'window'}))
        if(client.url.startsWith(scope))client.postMessage({type:'what-revoked',token});
    }
    return false;
  }
  if(!response.ok)throw Error('What? unavailable');
  const {unreadIds}=await response.json();
  if(!Array.isArray(unreadIds)||unreadIds.length>512||unreadIds.some(id=>!Number.isSafeInteger(id)||id<=0))return false;
  let posted=0;
  for(const id of [...new Set(unreadIds)].sort((a,b)=>a-b)){
    if(id<=after)continue;
    if(!await active())break;
    const tag='what:'+token+':'+id;
    await self.registration.showNotification('What?',{
      body:'New message in What?',tag,icon,data:{token}
    });
    // A concurrent sign-out must not leave a late notification behind.
    if(!await active()){
      for(const n of await self.registration.getNotifications({tag}))n.close();
      break;
    }
    await cache.put(receipt,new Response(String(id)));
    posted++;
  }
  return posted;
}
let queued=0,covered=0;
async function wake(ticket){
  const cache=await whatCache();
  let marker;
  try{marker=await (await cache.match(whatMarker))?.json();}catch{}
  const games=foosballAlert().catch(()=>false);
  let posted=false;
  if(marker){
    try{posted=await whatAlert(cache,marker);}
    catch{try{posted=await whatAlert(cache,marker);}catch{}}
  }
  // The first check can deliver several messages for pushes already
  // queued together. Don't turn the other wakes into phantom mail.
  const shown=Number(await games)+Number(posted);
  if(shown){
    covered=Math.min(queued,Math.max(ticket-1,covered)+shown);
    return;
  }
  if(ticket<=covered)return;
  const mail=!!await (await caches.open('ancestral-mail-push')).match(new URL('./mail-bell',scope).href);
  // A duplicate wake on the What? subscription isn't a porch ring.
  if(marker&&!mail)return;
  await self.registration.showNotification('Ancestral',{
    body:mail?'You have new mail.':'Someone rang the bell at home.',tag:mail?'mail':'porch',icon
  });
}
// Serialize checks so a delayed invitation response cannot overwrite a cancellation.
let pending=Promise.resolve();
self.addEventListener('push',event=>{
  const ticket=++queued,check=()=>wake(ticket);
  pending=pending.then(check,check);
  event.waitUntil(pending);
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const list=await self.clients.matchAll({type:'window'});
    const home=list.find(c=>c.url.startsWith(scope));
    if(event.notification.tag.startsWith('what:')){
      const {token}=event.notification.data||{};
      const value=Number(event.notification.tag.split(':')[2]);
      const number=Number.isSafeInteger(value)&&value>0?value:0;
      const marker=await (await whatCache()).match(whatMarker);
      const open=inviteId(token)&&marker&&(await marker.json()).token===token;
      if(!home)return self.clients.openWindow(scope+(open?'#what='+token+(number?'.'+number:''):''));
      await home.focus();
      if(open)home.postMessage({type:'what-open',token,number});
      return;
    }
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

// Cache complete recordings on demand, independently of the installed game.
// WebKit probes with short byte ranges even when the network is offline.
const btsHashes = [
  '38lhGNldUJhuw5yFzJ6lUow50YzPBZgy2+HAzQH3cl0=',
  'MDBk3kV7OMYuG7AJ22lD1+lLSHiKajcvS2hhT7pUTcI=',
  '2vh/XhS9OQ3KwMV7of0oIBpD16DxAkBaK1Ko869uyQc=',
  'ACDbfMFwF48ofJdVBoiT6i/v1KcwApv3Wv2ZgxCdH48=',
  '4QQxRPZPQi3e4oxsLdQiblXhsqfzkamxBbTp7OUyDoM=',
  'raV+26BPa+4YYX07zFxqcdXsekqkt6e+hAkpRAONymY='
];
const btsPending = new Map();
async function btsFile(url, i) {
  const cache = await caches.open('bts-house-score-v1').catch(() => null);
  const hit = await cache?.match(url);
  if (hit) return hit.blob();
  const res = await fetch(url, {integrity:'sha256-' + btsHashes[i], credentials:'omit', redirect:'error'});
  if (res.status !== 200) throw Error('Recording unavailable');
  const blob = await res.blob();
  if (cache) await cache.put(url, new Response(blob)).catch(() => {});
  return blob;
}
async function btsAudio(req, i) {
  const url = new URL(req.url);
  url.search = '';
  if (!btsPending.has(i))
    btsPending.set(i, btsFile(url.href, i).finally(() => btsPending.delete(i)));
  const file = await btsPending.get(i);
  const headers = {'Content-Type':'audio/mpeg', 'Accept-Ranges':'bytes', 'Content-Length':String(file.size)};
  const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || '');
  if (!r || (!r[1] && !r[2])) return new Response(file, {headers});
  const start = r[1] ? +r[1] : Math.max(0, file.size - Number(r[2]));
  const end = r[1] && r[2] ? Math.min(Number(r[2]), file.size - 1) : file.size - 1;
  if (start > end) return new Response(null, {status:416, headers:{'Content-Range':'bytes */' + file.size}});
  headers['Content-Length'] = String(end - start + 1);
  headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + file.size;
  return new Response(file.slice(start, end + 1), {status:206, headers});
}
