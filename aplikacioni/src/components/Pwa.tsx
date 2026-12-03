"use client";
import { useEffect } from "react";

const isProduction = process.env.NODE_ENV === "production";

export default function Pwa() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (!isProduction) {
      const workerUrl = new URL("/sw.js", window.location.href).href;
      const isControlledByApp =
        navigator.serviceWorker.controller?.scriptURL === workerUrl;

      void navigator.serviceWorker
        .getRegistrations()
        .then(async (registrations) => {
          const appRegistrations = registrations.filter((registration) =>
            [registration.active, registration.installing, registration.waiting].some(
              (worker) => worker?.scriptURL === workerUrl,
            ),
          );
          await Promise.all(appRegistrations.map((registration) => registration.unregister()));

          if (isControlledByApp) window.location.reload();
        })
        .catch((error: unknown) => {
          console.error("Could not disable the Torx service worker in development:", error);
        });
      return;
    }

    let cancelled = false;

    async function warmSnapshot() {
      if (cancelled || !navigator.serviceWorker.controller) return;
      try { await fetch("/api/produkte", { cache: "no-store" }); } catch { /* offline */ }
    }

    navigator.serviceWorker.addEventListener("controllerchange", warmSnapshot);
    navigator.serviceWorker.register("/sw.js", { scope: "/" })
      .then(() => navigator.serviceWorker.ready)
      .then(warmSnapshot)
      .catch((error: unknown) => {
        console.error("Could not register the product catalog service worker:", error);
      });

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener("controllerchange", warmSnapshot);
    };
  }, []);

  if (!isProduction) return null;

  return (
    <aside style={{ padding: "1rem" }}>
      <a href="/offline.html">Hap katalogun offline të produkteve</a>
    </aside>
  );
}
