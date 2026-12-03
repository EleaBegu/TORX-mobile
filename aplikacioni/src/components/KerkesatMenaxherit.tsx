"use client";

import { useEffect, useState } from "react";

type Request = {
  id: string;
  produktId: string;
  produktEmri: string;
  klientId: string;
  klientEmri: string;
  statusi: "ne_pritje" | "pranuar";
};

export default function KerkesatMenaxherit() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");

  async function readRequests() {
    try {
      const response = await fetch("/api/menaxheri/kerkesat", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.gabim || "Kërkesat nuk u lexuan.");
      setRequests(body.kerkesa ?? []);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Kërkesat nuk u lexuan.");
    }
  }

  useEffect(() => {
    readRequests();
    const timer = window.setInterval(readRequests, 5000);
    return () => window.clearInterval(timer);
  }, []);

  async function answer(kerkesaId: string, lloji: "pranuar" | "refuzuar") {
    setPending(kerkesaId);
    setError("");
    try {
      const response = await fetch("/api/menaxheri/kerkesat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kerkesaId, lloji }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.gabim || "Përgjigja nuk u ruajt.");
      await readRequests();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Përgjigja nuk u ruajt.");
    } finally {
      setPending("");
    }
  }

  return (
    <section aria-label="Kërkesat e klientëve" style={{ marginTop: "24px" }}>
      <h2>Kërkesat e klientëve</h2>
      {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
      {requests.length === 0 ? (
        <p>Pa kërkesë</p>
      ) : requests.map((item) => (
        <article key={item.id} style={{ border: "1px solid #d4d4d8", borderRadius: "8px", padding: "12px", marginTop: "8px" }}>
          <strong>{item.klientEmri}</strong>
          <p>{item.produktEmri} · {item.id}</p>
          {item.statusi === "ne_pritje" ? (
            <>
              <button type="button" disabled={pending === item.id} onClick={() => answer(item.id, "pranuar")}>Prano</button>
              <button type="button" disabled={pending === item.id} onClick={() => answer(item.id, "refuzuar")} style={{ marginLeft: "8px" }}>Refuzo</button>
            </>
          ) : (
            <p>I pranuar</p>
          )}
        </article>
      ))}
    </section>
  );
}
