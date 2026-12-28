// Scope every cache entry to this copy of the installed homestead.
const scope = self.registration.scope;
const prefix = 'ancestral-home:' + new URL(scope).pathname + ':';
const cacheName = prefix + '__REVISION__';
// The static host redirects index.html to its directory. Precache the final
// navigation URL so the offline browser receives a non-redirected response.
const files = new Set(__FILES__.map(path => path === 'index.html' ? scope : new URL(path, scope).href));
const integrity = __INTEGRITY__;
const indexPath = new URL('index.html', scope).pathname;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const previous = self.registration.active && await caches.match(scope);
    const cache = await caches.open(cacheName);
    await cache.addAll([...files].map(url => new Request(url, {cache:'reload', credentials:'omit',
      integrity:integrity[url.slice(scope.length)] || ''})));
    const page = await cache.match(scope);
    if (!page || !(await page.text()).includes('<meta name="ancestral-build" content="__REVISION__">')) {
      await caches.delete(cacheName);
      throw Error('The page and scripts belong to different releases.');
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
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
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
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(url.href)) || fetch(event.request)));
});

// No text from the household is sent to a notification provider or lock screen.
self.addEventListener('push',event=>event.waitUntil((async()=>{
  const mail=!!await (await caches.open('ancestral-mail-push')).match(new URL('./mail-bell',scope).href);
  await self.registration.showNotification('Ancestral',{
    body:mail?'You have new mail.':'Someone rang the bell at home.',tag:mail?'mail':'porch',icon:new URL('icon-192.png',scope).href
  });
})()));
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const list=await self.clients.matchAll({type:'window'});
    const home=list.find(c=>c.url.startsWith(scope));
    const mail=event.notification.tag==='mail';
    if(!home)return self.clients.openWindow(scope+(mail?'#mail':'#letters'));
    await home.focus();home.postMessage(mail?'mail-open':'porch-open');
  })());
});
