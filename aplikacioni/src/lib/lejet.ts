import "server-only";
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
