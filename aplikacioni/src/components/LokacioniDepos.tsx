import { TELEFONI_POROSIVE, TELEFONI_POROSIVE_HREF } from "@/lib/kontakti";

export default function LokacioniDepos() {
  return (
    <section
      aria-labelledby="porosi-kontakt-titull"
      style={{
        marginTop: "20px",
        border: "1px solid #d4d4d8",
        borderRadius: "12px",
        padding: "16px",
        textAlign: "left",
      }}
    >
      <h2 id="porosi-kontakt-titull" style={{ marginTop: 0, fontSize: "18px" }}>
        Për porosi
      </h2>
      <p>
        Kontaktoni në{" "}
        <a href={`tel:${TELEFONI_POROSIVE_HREF}`} aria-label={`Telefono ${TELEFONI_POROSIVE}`}>
          {TELEFONI_POROSIVE}
        </a>
        .
      </p>
      <p style={{ marginBottom: 0, color: "#64748b" }}>
        Kërkesa në këtë faqe është demonstrim; porosia bëhet duke kontaktuar pronarin.
      </p>
    </section>
  );
}
