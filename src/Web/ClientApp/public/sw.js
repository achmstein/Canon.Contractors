// The app's service worker: it makes the app installable. It keeps nothing offline on purpose, so
// every figure always comes fresh from the server; requests go to the network as before.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
