// Rx Coach service worker: shows incoming-call alerts while the app is closed. No caching.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => e.waitUntil((async () => {
  const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  if (open.some(c => c.focused)) return; // the in-app call screen is already in view
  await self.registration.showNotification("Incoming Rx Coach call", {
    body: "Tap to answer.", icon: "/public/icons/icon-192.png", tag: "rx-call", renotify: true,
    requireInteraction: true, vibrate: [500, 250, 500, 250, 500]
  });
})()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    return open.length ? open[0].focus() : self.clients.openWindow("/");
  })());
});
