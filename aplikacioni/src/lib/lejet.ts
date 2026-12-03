import "server-only";
import { randomUUID } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSql } from "@/lib/db";

type Profil = {
  id: string;
  emri: string;
  roli: "perdorues" | "menaxher";
};

export async function profiliIm(): Promise<Profil | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;

  if (!id || !/^\d+$/.test(id)) return null;

  const sql = getSql();
  await sql`
    INSERT INTO profilet (github_id, emri)
    VALUES (${id}, ${session.user.name ?? "Përdorues"})
    ON CONFLICT (github_id) DO NOTHING
  `;
  const rows = await sql`
    SELECT github_id AS id, emri, roli
    FROM profilet
    WHERE github_id = ${id}
    LIMIT 1
  `;
  const row = rows[0];

  if (
    !row ||
    typeof row.id !== "string" ||
    typeof row.emri !== "string" ||
    (row.roli !== "perdorues" && row.roli !== "menaxher")
  ) {
    throw new Error("Profili i përdoruesit në databazë është i pavlefshëm.");
  }

  return { id: row.id, emri: row.emri, roli: row.roli };
}

export async function ndryshoStokun(id: string, sasia: string) {
  const profil = await profiliIm();
  if (!profil) return "hyr";
  if (profil.roli !== "menaxher") return "ndaluar";
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id) || !/^\d{1,6}$/.test(sasia)) {
    return "fushe";
  }

  const sql = getSql();
  const rows = await sql`
    UPDATE produkte
    SET sasiastoqit = ${Number(sasia)}
    WHERE id = ${id}
      AND menaxher_id = ${profil.id}
      AND EXISTS (
        SELECT 1
        FROM profilet
        WHERE github_id = ${profil.id} AND roli = 'menaxher'
      )
    RETURNING id
  `;

  return rows.length === 1 ? "ruajtur" : "ndaluar";
}

export async function krijoProduktin(
  teDhenat: {
    emri: string;
    kategoria: string;
    pershkrimi: string;
    cmimi: string;
    sasiaStoqit: string;
    fotoUrl: string;
  },
) {
  const profil = await profiliIm();
  if (!profil) return "hyr" as const;
  if (profil.roli !== "menaxher") return "ndaluar" as const;

  const emri = teDhenat.emri.trim();
  const kategoria = teDhenat.kategoria.trim();
  const pershkrimi = teDhenat.pershkrimi.trim();
  const cmimi = teDhenat.cmimi.trim().replace(",", ".");
  const sasiaStoqit = teDhenat.sasiaStoqit.trim();
  const fotoUrl = teDhenat.fotoUrl.trim();
  let urlFotoje: URL | null = null;
  const fotoNeDatabaze =
    /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(fotoUrl);
  if (fotoUrl && !fotoNeDatabaze) {
    try {
      urlFotoje = new URL(fotoUrl);
    } catch {
      return "fushe" as const;
    }
  }

  if (
    emri.length < 1 ||
    emri.length > 120 ||
    kategoria.length < 1 ||
    kategoria.length > 80 ||
    pershkrimi.length < 1 ||
    pershkrimi.length > 1000 ||
    !/^\d{1,8}(?:\.\d{1,2})?$/.test(cmimi) ||
    !/^\d{1,6}$/.test(sasiaStoqit) ||
    fotoUrl.length > 6 * 1024 * 1024 ||
    (fotoUrl !== "" && !fotoNeDatabaze && urlFotoje === null) ||
    (urlFotoje !== null &&
      (urlFotoje.protocol !== "https:" ||
        !urlFotoje.hostname.endsWith(".public.blob.vercel-storage.com") ||
        urlFotoje.username !== "" ||
        urlFotoje.password !== ""))
  ) {
    return "fushe" as const;
  }

  const [pjesaEPlote, pjesaDhjetore = ""] = cmimi.split(".");
  const cmimiNeCent = Number(pjesaEPlote) * 100 + Number(pjesaDhjetore.padEnd(2, "0"));
  const id = `p-${Date.now()}-${randomUUID()}`;
  const sql = getSql();
  const rows = await sql`
    INSERT INTO produkte (id, emri, kategoria, pershkrimi, cmimi, sasiastoqit, menaxher_id, foto_url)
    VALUES (
      ${id},
      ${emri},
      ${kategoria},
      ${pershkrimi},
      ${cmimiNeCent}::numeric / 100,
      ${Number(sasiaStoqit)},
      ${profil.id},
      ${fotoUrl || null}
    )
    RETURNING id
  `;

  return rows.length === 1 ? "shtuar" as const : "fushe" as const;
}
