import Link from "next/link";
import { gjejProduktin } from "@/lib/produkte";
import { TELEFONI_POROSIVE, TELEFONI_POROSIVE_HREF } from "@/lib/kontakti";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function KerkesaSimulimPage({ params }: Props) {
  const { id } = await params;
  const produkt = await gjejProduktin(id);

  if (!produkt) notFound();

  const kaStok = produkt.sasiaStoqit > 0;

  return (
    <main style={{ maxWidth: "480px", margin: "0 auto", padding: "16px", fontFamily: "sans-serif", textAlign: "center" }}>
      <div style={{ border: "1px solid #d6c7a8", backgroundColor: "#f7f4ed", padding: "24px", borderRadius: "12px", marginTop: "20px" }}>
        <div aria-hidden="true" style={{ fontSize: "40px", marginBottom: "8px" }}>📞</div>
        <h1 style={{ color: "#1e293b", margin: "0 0 8px 0", fontSize: "22px" }}>
          Për porosi, thirrni në:
        </h1>
        <a
          href={`tel:${TELEFONI_POROSIVE_HREF}`}
          style={{ color: "#1e293b", fontSize: "24px", fontWeight: 700, textDecoration: "underline" }}
        >
          {TELEFONI_POROSIVE}
        </a>
        <p style={{ color: "#64748b", fontSize: "14px", margin: "12px 0 0" }}>
          {kaStok ? `Në depo: ${produkt.sasiaStoqit} copë` : "Produkti aktualisht nuk ka stok."}
        </p>
      </div>

      <div style={{ marginTop: "24px" }}>
        <Link 
          href="/"
          style={{
            color: "#2563eb",
            textDecoration: "none",
            fontWeight: "500"
          }}
        >
          ← Kthehu te faqja kryesore
        </Link>
      </div>
    </main>
  );
}
