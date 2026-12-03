import { getSql } from "@/lib/db";

export interface Produkt {
  id: string;
  emri: string;
  pershkrimi: string;
  cmimi: number;
  sasiaStoqit: number;
  kategoria: string;
  fotoUrl: string | null;
}

export function mapProdukt(row: Record<string, unknown>): Produkt {
  const cmimi = Number(row.cmimi);
  const sasiaStoqit = Number(row.sasiaStoqit);
  const fotoUrlValue = row.fotoUrl;
  const fotoUrl = typeof fotoUrlValue === "string" ? fotoUrlValue : null;

  if (
    typeof row.id !== "string" ||
    typeof row.emri !== "string" ||
    typeof row.pershkrimi !== "string" ||
    typeof row.kategoria !== "string" ||
    (fotoUrlValue !== null && typeof fotoUrlValue !== "string") ||
    !Number.isFinite(cmimi) ||
    !Number.isInteger(sasiaStoqit)
  ) {
    throw new Error("The database returned an invalid product record.");
  }

  return {
    id: row.id,
    emri: row.emri,
    pershkrimi: row.pershkrimi,
    cmimi,
    sasiaStoqit,
    kategoria: row.kategoria,
    fotoUrl,
  };
}

export async function lexoProduktet(): Promise<Produkt[]> {
  const sql = getSql();
  const rows: Record<string, unknown>[] = await sql`
    SELECT id, emri, pershkrimi, cmimi, sasiastoqit AS "sasiaStoqit", kategoria,
           foto_url AS "fotoUrl"
    FROM produkte
    ORDER BY
      CASE WHEN id ~ '^[0-9]+$' THEN 0 ELSE 1 END,
      CASE WHEN id ~ '^[0-9]+$' THEN length(id) END NULLS LAST,
      CASE WHEN id ~ '^[0-9]+$' THEN id END NULLS LAST,
      id
  `;

  return rows.map(mapProdukt);
}

export async function gjejProduktin(id: string): Promise<Produkt | null> {
  const sql = getSql();
  const rows: Record<string, unknown>[] = await sql`
    SELECT id, emri, pershkrimi, cmimi, sasiastoqit AS "sasiaStoqit", kategoria,
           foto_url AS "fotoUrl"
    FROM produkte
    WHERE id = ${id}
    LIMIT 1
  `;

  return rows[0] ? mapProdukt(rows[0]) : null;
}

export const PRODUKTET: Produkt[] = [
  {
    id: "1",
    emri: "Këndore Torx T25",
    pershkrimi: "Çelës këndor Torx T25 profesional nga çeliku S2 për punë me precizion të lartë.",
    cmimi: 5.90,
    sasiaStoqit: 28,
    kategoria: "Vegla Dore",
    fotoUrl: null,
  },
  {
    id: "2",
    emri: "Set Shraufa Torx M6x20",
    pershkrimi: "Set me 20 copa shraufa Torx M6 x 20 mm prej çeliku të galvanizuar.",
    cmimi: 10.50,
    sasiaStoqit: 34,
    kategoria: "Lidhëse & Shraufa",
    fotoUrl: null,
  },
  {
    id: "3",
    emri: "Bit Torx T30 Magnetic",
    pershkrimi: "Bit magnetik Torx T30 prej çeliku S2 për kaçavida elektrike dhe me bateri.",
    cmimi: 3.20,
    sasiaStoqit: 22,
    kategoria: "Pajisje Elektrike",
    fotoUrl: null,
  },
  {
    id: "4",
    emri: "Set Bitash Torx 32 Pjesë",
    pershkrimi: "Set profesional me 32 bit Torx dhe ndërrime të ndryshme për punime të përditshme.",
    cmimi: 14.90,
    sasiaStoqit: 16,
    kategoria: "Vegla Dore",
    fotoUrl: null,
  },
  {
    id: "5",
    emri: "Vida Torx M5x16 — 100 Pjesë",
    pershkrimi: "Pako me 100 vida Torx M5x16 prej çeliku të galvanizuar.",
    cmimi: 7.90,
    sasiaStoqit: 40,
    kategoria: "Lidhëse & Shraufa",
    fotoUrl: null,
  },
  {
    id: "6",
    emri: "Çelës Torx në L T20",
    pershkrimi: "Çelës anglez Torx T20 me kënd të saktë dhe dorëzim ergonomic.",
    cmimi: 5.80,
    sasiaStoqit: 26,
    kategoria: "Vegla Dore",
    fotoUrl: null,
  },
  {
    id: "7",
    emri: "Dorezë Ballkoni e Bardhë",
    pershkrimi: "Dorezë e bardhë për hapje dhe mbyllje të derës së ballkonit.",
    cmimi: 4.50,
    sasiaStoqit: 20,
    kategoria: "Aksesorë për Dritare",
    fotoUrl: null,
  },
  {
    id: "8",
    emri: "Shkumë Soudal",
    pershkrimi: "Shkumë montimi Soudal për mbushje dhe izolim gjatë punimeve.",
    cmimi: 6.50,
    sasiaStoqit: 12,
    kategoria: "Materiale Montimi",
    fotoUrl: null,
  },
  {
    id: "9",
    emri: "Rrip për Bartje të Dritareve",
    pershkrimi: "Rrip ndihmës për bartjen dhe pozicionimin e dritareve gjatë montimit.",
    cmimi: 18.00,
    sasiaStoqit: 5,
    kategoria: "Pajisje për Montim",
    fotoUrl: null,
  },
];
