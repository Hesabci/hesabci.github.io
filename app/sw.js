// Newest page when there is a connection, the saved one when there is not. Only this app's own files.
const NAME = "hesabci-files";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === "navigate") {
    // Saved under the plain address only, so a sign-in code in an address is never kept.
    // Asked afresh each time: a page kept by the browser would be an old version.
    e.respondWith(fetch(request, { cache: "no-cache" }).catch(async () => (await caches.match(self.registration.scope)) ?? Response.error()));
    return;
  }
  // These names change with their content, so a kept one is never out of date.
  if (!request.url.includes("/assets/")) return;
  e.respondWith(caches.open(NAME).then(async (cache) => {
    const kept = await cache.match(request);
    if (kept) return kept;
    const res = await fetch(request);
    if (res.ok) await cache.put(request, res.clone());
    return res;
  }));
});
