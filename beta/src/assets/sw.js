// The old Gatsby site installed a service worker at /sw.js that keeps serving saved pages.
// This one replaces it, clears what it saved, removes itself and reloads open tabs.
// Keep this file until returning visitors have had time to pick it up.

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map(key => caches.delete(key)));
      await self.registration.unregister();
      const tabs = await self.clients.matchAll({type: 'window'});
      tabs.forEach(tab => tab.navigate(tab.url));
    })()
  );
});
