const CACHE = "torx-public-v3";
const API = "/api/produkte";
const SHELL = ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("torx-public-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function readProductList(request) {
  const cache = await caches.open(CACHE);

  try {
    const response = await fetch(request);
    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
      throw new Error("The product list response is not valid JSON.");
    }

    const body = await response.text();
    const data = JSON.parse(body);
    if (!data || typeof data !== "object" || !Array.isArray(data.products)) {
      throw new Error("The product list response has an invalid shape.");
    }

    const headers = new Headers(response.headers);
    headers.set("x-torx-source", "network");
    headers.set("x-torx-saved-at", new Date().toISOString());
    const fresh = new Response(body, { status: 200, headers });

    try {
      await cache.put(API, fresh.clone());
    } catch (error) {
      console.warn("The product list could not be saved for offline use:", error);
      fresh.headers.delete("x-torx-saved-at");
    }

    return fresh;
  } catch (error) {
    const saved = await cache.match(API);
    if (!saved) {
      return Response.json({ error: "no_snapshot" }, { status: 503 });
    }

    const headers = new Headers(saved.headers);
    headers.set("x-torx-source", "cache");
    console.warn("Serving the saved product list because the network is unavailable:", error);
    return new Response(await saved.text(), { status: 200, headers });
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.pathname === API && !url.search) {
    event.respondWith(readProductList(request));
  } else if (
    request.mode === "navigate" &&
    (url.pathname === "/" || url.pathname === "/offline.html")
  ) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (
          url.pathname === "/" &&
          response.ok &&
          response.headers.get("content-type")?.includes("text/html")
        ) {
          try {
            const cache = await caches.open(CACHE);
            await cache.put("/", response.clone());
          } catch (error) {
            console.warn("The homepage could not be saved for offline use:", error);
          }
        }
        return response;
      } catch {
        if (url.pathname === "/") {
          const homepage = await caches.match("/");
          if (homepage) return homepage;
        }

        const offlinePage = await caches.match("/offline.html");
        return offlinePage ?? new Response("Hape TORX një herë me internet.", { status: 503 });
      }
    })());
  }
});
