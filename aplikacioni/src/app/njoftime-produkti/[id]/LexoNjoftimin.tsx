"use client";

import Link from "next/link";
import { useState } from "react";

export default function LexoNjoftimin({
  notification,
}: {
  notification: {
    id: string;
    kerkesaId: string;
    produktId: string;
    lloji: "pranuar" | "refuzuar";
    readAt: string | null;
  };
}) {
  const [read, setRead] = useState(Boolean(notification.readAt));
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function markRead() {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/njoftime-produkti/${notification.id}/lexo`, { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.gabim || "Leximi nuk u ruajt.");
      setRead(true);
      setMessage("Njoftimi u shënua si i lexuar.");
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Leximi nuk u ruajt.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main style={{ maxWidth: "520px", margin: "0 auto", padding: "24px 16px", fontFamily: "Arial, sans-serif" }}>
      <section style={{ border: "1px solid #ddd6c6", borderRadius: "12px", padding: "20px" }}>
        <p>{notification.id} · {read ? "I lexuar" : "I palexuar"}</p>
        <h1>{notification.lloji === "pranuar" ? "Menaxheri pranoi kërkesën" : "Menaxheri refuzoi kërkesën"}</h1>
        <p>Kërkesa {notification.kerkesaId} · produkti {notification.produktId}</p>
        <Link href={`/produkt/${notification.produktId}`}>Hap kërkesën e produktit</Link>
        {!read && (
          <button type="button" onClick={markRead} disabled={pending} style={{ display: "block", marginTop: "16px" }}>
            {pending ? "Po konfirmohet…" : "Shëno si të lexuar"}
          </button>
        )}
        {message && <p role="status">{message}</p>}
      </section>
    </main>
  );
}
