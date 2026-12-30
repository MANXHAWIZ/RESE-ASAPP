// Recibe los avisos aunque la app esté cerrada. No guarda páginas en caché.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  // iOS retira el permiso si llega un push y no se muestra nada: siempre se muestra un aviso.
  let data = {};
  try {
    data = event.data?.json() ?? {};
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title || "Reseñas App", {
      body: data.body || "Tienes una novedad en tu panel.",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      lang: "es-CO",
      data: { url: data.url || "/panel" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/panel", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window" });
      const panel = windows.find((w) => new URL(w.url).pathname.startsWith("/panel"));
      if (panel) {
        try {
          await panel.focus();
          await panel.navigate(url);
          return;
        } catch {}
      }
      await self.clients.openWindow(url);
    })(),
  );
});
