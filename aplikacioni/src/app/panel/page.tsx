import Link from "next/link";
import { profiliIm } from "@/lib/lejet";
import { lexoProduktet, type Produkt } from "@/lib/produkte";
import { ruajStokun, shtoProduktNeKatalog } from "./actions";
import AuthStatus from "@/components/AuthStatus";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ m?: string }>;
}

const mesazhet: Record<string, string> = {
  ruajtur: "Sasia në stok u ruajt.",
  ndaluar: "Nuk ke leje të ndryshosh stokun e këtij produkti.",
  fushe: "Kontrollo ID-në dhe sasinë e produktit.",
  databaza: "Nuk u lidhëm me databazën. Kontrollo Neon dhe provo përsëri.",
  produkt_shtuar: "Produkti u shtua në katalog.",
  produkt_hyr: "Hyr me GitHub për të shtuar produkt.",
  produkt_ndaluar: "Vetëm menaxheri mund të shtojë produkte.",
  produkt_fushe: "Kontrollo emrin, kategorinë, përshkrimin, çmimin dhe stokun.",
  produkt_databaza: "Produkti nuk u ruajt. Kontrollo lidhjen me databazën dhe provo përsëri.",
};

export default async function PanelPage({ searchParams }: Props) {
  const { m } = await searchParams;
  let profil: Awaited<ReturnType<typeof profiliIm>>;

  try {
    profil = await profiliIm();
  } catch (error) {
    console.error("Failed to load the user profile for the stock panel:", error);

    return (
      <main
        style={{
          maxWidth: "760px",
          margin: "0 auto",
          padding: "24px 16px",
          color: "#1e293b",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <h1>Paneli i produkteve</h1>
        <p role="alert">{mesazhet.databaza}</p>
        <Link href="/panel">Provo përsëri</Link>
      </main>
    );
  }

  let produktet: Produkt[] | null = null;
  let gabimProduktesh = false;

  if (profil?.roli === "menaxher") {
    try {
      produktet = await lexoProduktet();
    } catch (error) {
      console.error("Failed to load products for the stock panel:", error);
      gabimProduktesh = true;
    }
  }

  return (
    <main
      style={{
        maxWidth: "760px",
        margin: "0 auto",
        padding: "24px 16px",
        color: "#1e293b",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <Link href="/" style={{ color: "#2563eb", textDecoration: "none" }}>
        ← Kthehu te katalogu
      </Link>
      <h1>Paneli i produkteve</h1>
      <div style={{ marginBottom: "16px" }}>
        <AuthStatus />
      </div>
      {profil && (
        <>
          <p>Hyrë si {profil.emri} ({profil.roli}).</p>
          <p style={{ color: "#64748b", fontSize: "13px" }}>ID e GitHub: {profil.id}</p>
        </>
      )}

      {m && (
        <p role="status" style={{ borderRadius: "8px", background: "#f7f4ed", padding: "12px" }}>
          {mesazhet[m] ?? "Veprimi nuk u përfundua."}
        </p>
      )}

      {!profil ? (
        <p>Hyr me GitHub për të hapur panelin. Katalogu i produkteve mbetet publik.</p>
      ) : profil.roli !== "menaxher" ? (
        <p role="status">
          Përshëndetje, {profil.emri}. Roli yt është <strong>{profil.roli}</strong>. Vetëm menaxheri i caktuar në databazë mund të ndryshojë stokun.
        </p>
      ) : (
        <>
          <section aria-labelledby="add-product-title" style={{ marginBottom: "24px", border: "1px solid #d4d4d8", borderRadius: "12px", padding: "16px", background: "#fff" }}>
            <h2 id="add-product-title" style={{ marginTop: 0 }}>Shto produkt të ri</h2>
            <form action={shtoProduktNeKatalog} style={{ display: "grid", gap: "12px" }}>
              <label>
                Emri i produktit
                <input name="emri" type="text" maxLength={120} required style={{ display: "block", width: "100%", marginTop: "4px", padding: "8px" }} />
              </label>
              <label>
                Kategoria
                <input name="kategoria" type="text" maxLength={80} required style={{ display: "block", width: "100%", marginTop: "4px", padding: "8px" }} />
              </label>
              <label>
                Përshkrimi
                <textarea name="pershkrimi" maxLength={1000} rows={3} required style={{ display: "block", width: "100%", marginTop: "4px", padding: "8px" }} />
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                <label>
                  Çmimi (€)
                  <input name="cmimi" type="text" inputMode="decimal" placeholder="p.sh. 12.50" maxLength={11} required style={{ display: "block", width: "140px", marginTop: "4px", padding: "8px" }} />
                </label>
                <label>
                  Sasia fillestare
                  <input name="sasiaStoqit" type="number" min="0" max="999999" step="1" required style={{ display: "block", width: "140px", marginTop: "4px", padding: "8px" }} />
                </label>
              </div>
              <button type="submit" style={{ justifySelf: "start", padding: "10px 16px", cursor: "pointer" }}>
                Shto produktin
              </button>
            </form>
          </section>
          <section aria-label="Ndrysho stokun e produkteve" style={{ display: "grid", gap: "16px" }}>
            {gabimProduktesh ? (
              <p role="alert">{mesazhet.databaza}</p>
            ) : produktet?.map((produkt) => (
              <form
                key={produkt.id}
                action={ruajStokun}
                style={{
                  display: "flex",
                  alignItems: "end",
                  flexWrap: "wrap",
                  gap: "12px",
                  border: "1px solid #d4d4d8",
                  borderRadius: "12px",
                  padding: "16px",
                  background: "#fff",
                }}
              >
                <input type="hidden" name="id" value={produkt.id} />
                <div style={{ flex: "1 1 200px" }}>
                  <strong>{produkt.emri}</strong>
                  <div style={{ color: "#64748b", fontSize: "13px" }}>ID: {produkt.id}</div>
                </div>
                <label>
                  Sasia në stok
                  <input
                    type="number"
                    name="sasia"
                    min="0"
                    max="999999"
                    step="1"
                    defaultValue={produkt.sasiaStoqit}
                    required
                    style={{ display: "block", width: "120px", marginTop: "4px", padding: "8px" }}
                  />
                </label>
                <button type="submit" style={{ padding: "9px 14px", cursor: "pointer" }}>
                  Ruaj stokun
                </button>
              </form>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
