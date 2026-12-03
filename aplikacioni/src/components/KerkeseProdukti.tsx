"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Notification = {
  id: string;
  kerkesaId: string;
  lloji: "pranuar" | "refuzuar";
  readAt: string | null;
};

export default function KerkeseProdukti({
  produktId,
  signedIn,
}: {
  produktId: string;
  signedIn: boolean;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [kerkesaId, setKerkesaId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [pending, setPending] = useState(false);
  const [toast, setToast] = useState("");
  const seen = useRef(new Set<string>());
  const loaded = useRef(false);

  async function readState() {
    try {
      const response = await fetch(`/api/kerkesat-produkti/${produktId}`, { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.gabim || "Gjendja nuk u lexua.");
      setStatus(body.statusi);
      setKerkesaId(body.kerkesaId);
      setNotifications(body.njoftime ?? []);
      setUnread(Number(body.palexuara ?? 0));

      if (!loaded.current) {
        (body.njoftime ?? []).forEach((item: Notification) => seen.current.add(item.id));
        loaded.current = true;
      } else {
        const fresh = (body.njoftime as Notification[]).find(
          (item) => item.readAt === null && !seen.current.has(item.id),
        );
        if (fresh) {
          seen.current.add(fresh.id);
          setToast(fresh.lloji === "pranuar"
            ? "Menaxheri pranoi kërkesën"
            : "Menaxheri refuzoi kërkesën");
        }
      }
    } catch {
      // Polling retry remains silent.
    }
  }

  useEffect(() => {
    if (!signedIn) return;
    readState();
    const timer = window.setInterval(readState, 5000);
    return () => window.clearInterval(timer);
  }, [signedIn, produktId]);

  async function sendRequest() {
    setPending(true);
    try {
      const response = await fetch(`/api/kerkesat-produkti/${produktId}`, { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.gabim || "Kërkesa nuk u ruajt.");
      setStatus("ne_pritje");
      setKerkesaId(body.kerkesaId);
    } finally {
      setPending(false);
    }
  }

  if (!signedIn) {
    return (
      <p>
        <Link href={`/api/auth/signin?callbackUrl=${encodeURIComponent(`/produkt/${produktId}`)}`}>
          Hyr me GitHub për të kërkuar disponueshmërinë
        </Link>
      </p>
    );
  }

  return (
    <section aria-label="Kërkesa për produkt" style={{ marginTop: "16px" }}>
      <strong>🔔 {unread}</strong>
      {toast && <p role="status">{toast}</p>}
      {status === "ne_pritje" ? (
        <p>Kërkesa {kerkesaId} është në pritje.</p>
      ) : status === "pranuar" ? (
        <p>Kërkesa {kerkesaId} u pranua.</p>
      ) : status === "refuzuar" ? (
        <p>Kërkesa {kerkesaId} u refuzua.</p>
      ) : (
        <p>Pa kërkesë</p>
      )}
      {(status === null || status === "refuzuar") && (
        <button type="button" onClick={sendRequest} disabled={pending}>
          {pending ? "Po ruhet…" : "Kërko disponueshmërinë"}
        </button>
      )}
      {notifications.length > 0 && (
        <div style={{ marginTop: "12px" }}>
          {notifications.map((item) => (
            <article key={item.id} style={{ borderTop: "1px solid #e5e7eb", padding: "8px 0" }}>
              <small>{item.id} · {item.readAt === null ? "I PALEXUAR" : "I lexuar"}</small>
              <p>{item.lloji === "pranuar" ? "Menaxheri pranoi kërkesën" : "Menaxheri refuzoi kërkesën"}</p>
              <Link href={`/njoftime-produkti/${item.id}`}>Hap kërkesën {item.kerkesaId}</Link>
            </article>
          ))}
        </div>
      )}
      <p>Përditësim automatik çdo 5 sekonda</p>
    </section>
  );
}
