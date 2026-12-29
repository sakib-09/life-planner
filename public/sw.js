// Service worker. It's needed for push notifications later (Milestone 5).
// It deliberately caches nothing yet, so you always see your latest data.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
