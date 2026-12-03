"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";

const buttonStyle = {
  border: "1px solid #d6c7a8",
  borderRadius: "8px",
  backgroundColor: "#f7f4ed",
  color: "#1e293b",
  padding: "8px 12px",
  fontWeight: 600,
  cursor: "pointer",
};

export default function AuthStatus() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span aria-live="polite">Duke kontrolluar hyrjen...</span>;
  }

  if (!session) {
    return (
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <Link href="/panel" style={{ color: "#1e293b" }}>
          Paneli im
        </Link>
        <button
          type="button"
          style={buttonStyle}
          onClick={() => void signIn("github", { callbackUrl: "/panel" })}
        >
          Hyr me GitHub
        </button>
      </div>
    );
  }

  const name = session.user?.name ?? session.user?.email ?? "përdorues";

  return (
    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
      <span>Hyrë si {name}</span>
      <Link href="/panel" style={{ color: "#1e293b" }}>
        Paneli
      </Link>
      <button
        type="button"
        style={buttonStyle}
        onClick={() => void signOut({ callbackUrl: "/panel" })}
      >
        Dil
      </button>
    </div>
  );
}
