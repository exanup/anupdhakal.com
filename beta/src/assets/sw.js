// The old Gatsby site installed a service worker at /sw.js that keeps serving saved pages.
// This one replaces it, clears what it saved, removes itself and reloads open tabs.
// Keep this file until returning visitors have had time to pick it up.

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      // Each step runs even if the one before it fails.
      await self.registration.unregister().catch(() => {});
      const keys = await caches.keys().catch(() => []);
      await Promise.all(keys.map(key => caches.delete(key).catch(() => {})));
      const tabs = await self.clients.matchAll({type: 'window'}).catch(() => []);
      await Promise.all(tabs.map(tab => tab.navigate(tab.url).catch(() => {})));
    })()
  );
});
