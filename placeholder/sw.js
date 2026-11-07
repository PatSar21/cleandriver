/* Ersetzt den Service Worker der früheren App-Version.
   Er leert alle zwischengespeicherten Inhalte, meldet sich selbst ab und lädt offene
   Fenster neu, damit wiederkehrende Besucher die neue Seite "in Vorbereitung" sehen. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: "window" });
    clients.forEach((c) => c.navigate(c.url));
  })());
});
