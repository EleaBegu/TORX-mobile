import { gjejProduktin, type Produkt } from "@/lib/produkte";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import KerkeseProdukti from "@/components/KerkeseProdukti";
import ShtoNeShporte from "@/components/ShtoNeShporte";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

const detajetEProduktit: Record<string, string[]> = {
  "1": [
    "Çelës këndor Torx T25 në formë L",
    "Çelik S2 për qëndrueshmëri dhe rezistencë gjatë punës",
    "Për shtrëngimin dhe lirimin e vidave T25",
    "Ndihmon në punë precize dhe në hapësira ku veglat e zakonshme përdoren me vështirësi",
  ],
  "2": [
    "Set me 20 shraufa Torx, madhësia M6 dhe gjatësia 20 mm",
    "Çelik i galvanizuar që ofron mbrojtje ndaj korrozionit",
    "Për fiksimin dhe montimin e pjesëve të ndryshme",
    "Koka Torx mundëson shtrëngim më të mirë me bitin përkatës",
  ],
  "3": [
    "Bit magnetik Torx T30",
    "Çelik S2",
    "Përdoret në kaçavida elektrike ose me bateri",
    "Maja magnetike ndihmon në mbajtjen e vidës gjatë punës",
    "Për shtrëngimin dhe lirimin e vidave Torx T30",
  ],
  "4": [
    "Set profesional me 32 bit Torx, në madhësi të ndryshme",
    "Për punë me lloje të ndryshme vidash",
    "Përdoret kryesisht me kaçavida për montime dhe punime mekanike e ndërtimore",
    "32 pjesë në një komplet",
  ],
  "5": [
    "Pako me 100 vida Torx, madhësia M5 dhe gjatësia 16 mm",
    "Çelik i galvanizuar që ndihmon në mbrojtjen nga ndryshku",
    "Për bashkimin dhe fiksimin e pjesëve të ndryshme",
    "Pakoja me 100 copë është praktike për punë që kërkojnë sasi më të mëdha",
  ],
  "6": [
    "Çelës Torx T20 në formë L",
    "Për shtrëngimin dhe lirimin e vidave me kokë Torx T20",
    "Forma L mundëson përdorim më të lehtë dhe kapje më të mirë",
    "Vegël praktike për punime montimi dhe mekanike",
  ],
  "7": [
    "Dorezë e bardhë për dyer ballkoni",
    "Mundëson hapjen dhe mbylljen e derës",
    "Dizajn i thjeshtë që përshtatet me dyer PVC",
    "Mund të përdoret si zëvendësim për dorezat e vjetra ose të dëmtuara",
  ],
  "8": [
    "Shkumë montimi me bazë poliuretani (PU)",
    "Përdoret në punime ndërtimore dhe montimi",
    "Zgjerohet pas aplikimit",
    "Ndihmon në mbushjen dhe izolimin e hapësirave",
  ],
  "9": [
    "Rrip ndihmës për bartjen dhe pozicionimin e dritareve gjatë montimit",
  ],
  "10": [
    "Brushë TORX për lyerje, me gjerësi 50 mm",
    "Përdoret për aplikimin dhe shpërndarjen e bojës në sipërfaqe të ndryshme",
    "Fije cilësore",
    "Dorezë prej druri me dizajn ergonomik, për mbajtje më të lehtë dhe kontroll më të mirë gjatë lyerjes",
  ],
  "11": [
    "Skallper profesional TORX me gjerësi 75 mm",
    "Përdoret për heqjen e bojës së vjetër, silikonit dhe materialeve të tjera të mbetura në sipërfaqe",
    "Teh prej çeliku",
    "Dorezë ergonomike për kapje më të sigurt dhe kontroll më të mirë gjatë punës",
    "I dobishëm gjatë renovimeve dhe përgatitjes së sipërfaqeve për lyerje",
  ],
  "12": [
    "Palë doreza pune TORX për mbrojtjen e duarve",
    "Ofrojnë kapje të mirë për mbajtjen më të lehtë dhe më të sigurt të veglave dhe materialeve",
    "Përdoren kryesisht në punime ndërtimore, mekanike dhe montuese",
    "Ndihmojnë në sigurinë dhe komoditetin e punëtorëve",
  ],
};

export default async function ProduktDetajetPage({ params }: Props) {
  const { id } = await params;
  let produkt: Produkt | null;

  try {
    produkt = await gjejProduktin(id);
  } catch (error) {
    console.error(`Failed to load product ${id} from the database:`, error);
    throw error;
  }

  if (!produkt) notFound();

  const kaStok = produkt.sasiaStoqit > 0;
  const detajet = detajetEProduktit[produkt.id] ?? [];
  const session = await getServerSession(authOptions);

  return (
    <main style={{ maxWidth: "480px", margin: "0 auto", padding: "16px", fontFamily: "sans-serif" }}>
      <Link href="/" style={{ color: "#2563eb", textDecoration: "none", fontSize: "14px" }}>
        ← Kthehu te lista
      </Link>

      <div style={{ marginTop: "16px", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "20px", backgroundColor: "#fff" }}>
        <span style={{ fontSize: "12px", color: "#6b7280", fontWeight: "bold" }}>
          {produkt.kategoria}
        </span>
        <h1 style={{ fontSize: "22px", margin: "8px 0", color: "#111827" }}>
          {produkt.emri}
        </h1>
        <p style={{ color: "#4b5563", lineHeight: "1.5" }}>
          {produkt.pershkrimi}
        </p>

        {detajet.length > 0 && (
          <section
            aria-labelledby="product-details-title"
            style={{ marginTop: "20px", padding: "16px", borderRadius: "8px", backgroundColor: "#f9fafb" }}
          >
            <h2 id="product-details-title" style={{ margin: "0 0 10px", fontSize: "16px", color: "#111827" }}>
              Të dhënat e produktit
            </h2>
            <ul style={{ margin: 0, paddingLeft: "20px", color: "#4b5563", lineHeight: "1.7" }}>
              {detajet.map((detaj) => (
                <li key={detaj}>{detaj}</li>
              ))}
            </ul>
            <p style={{ margin: "12px 0 0", color: "#6b7280", fontSize: "12px", lineHeight: "1.5" }}>
              Detajet bazohen në informacionin aktual të katalogut. Specifikat që nuk janë të shënuara aty nuk supozohen; për to, ju lutemi kontaktoni shitësin.
            </p>
          </section>
        )}

        <hr style={{ margin: "16px 0", border: "none", borderTop: "1px solid #f3f4f6" }} />

        <div style={{ marginBottom: "20px" }}>
          <div style={{ fontSize: "24px", fontWeight: "bold", color: "#059669" }}>
            €{produkt.cmimi.toFixed(2)}
          </div>
          <div style={{ color: kaStok ? "#16a34a" : "#dc2626", fontWeight: "500", marginTop: "4px" }}>
            {kaStok ? `Sasia në depo: ${produkt.sasiaStoqit} copë` : "Aktualisht nuk ka stok"}
          </div>
        </div>

        <ShtoNeShporte produkt={produkt} />

        {kaStok ? (
          <Link
            href={`/produkt/${produkt.id}/kerkesa`}
            style={{
              display: "block",
              textAlign: "center",
              backgroundColor: "#16a34a",
              color: "#ffffff",
              padding: "12px",
              borderRadius: "8px",
              textDecoration: "none",
              fontWeight: "bold"
            }}
          >
            Shiko demonstrimin e kërkesës
          </Link>
        ) : (
          <button
            disabled
            style={{
              width: "100%",
              backgroundColor: "#9ca3af",
              color: "#ffffff",
              padding: "12px",
              borderRadius: "8px",
              border: "none",
              fontWeight: "bold",
              cursor: "not-allowed"
            }}
          >
            Nuk ka në depo
          </button>
        )}
        <KerkeseProdukti
          produktId={produkt.id}
          signedIn={Boolean(session?.user?.id)}
        />
      </div>
    </main>
  );
}