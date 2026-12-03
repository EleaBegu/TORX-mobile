import { notFound } from "next/navigation";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";
import LexoNjoftimin from "./LexoNjoftimin";

export default async function NotificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) notFound();

  const profil = await profiliIm();
  if (!profil) notFound();
  const sql = getSql();
  const rows: Record<string, unknown>[] = await sql`
    SELECT id, kerkesa_id AS "kerkesaId", produkt_id AS "produktId",
           lloji, read_at AS "readAt"
    FROM njoftime_produkti
    WHERE id = ${id} AND marrues_github_id = ${profil.id}
    LIMIT 1
  `;
  if (!rows[0]) notFound();
  return <LexoNjoftimin notification={rows[0] as never} />;
}
