/* Keep this worker scoped to this game. Never cache signed-in content. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
