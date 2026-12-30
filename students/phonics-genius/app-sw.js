/* Scoped install worker, deliberately network-only. Never cache account data or game progress. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
