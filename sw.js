// Legacy KoSEMKA service worker: remove only KoSEMKA caches and retire the old worker.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith('kosemka-'))await caches.delete(key)}await self.clients.claim();await self.registration.unregister()})()));
