import { NextRequest, NextResponse } from "next/server";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ gabim: "ID-ja e njoftimit është e pavlefshme." }, { status: 400 });
  }

  try {
    const profil = await profiliIm();
    if (!profil) return NextResponse.json({ gabim: "Hyr me GitHub." }, { status: 401 });

    const sql = getSql();
    const rows: Record<string, unknown>[] = await sql`
      UPDATE njoftime_produkti
      SET read_at = COALESCE(read_at, NOW())
      WHERE id = ${id} AND marrues_github_id = ${profil.id}
      RETURNING id
    `;
    if (rows.length !== 1) {
      return NextResponse.json({ gabim: "Njoftimi nuk i përket këtij përdoruesi." }, { status: 404 });
    }
    const unreadRows: Record<string, unknown>[] = await sql`
      SELECT COUNT(*)::int AS count
      FROM njoftime_produkti
      WHERE marrues_github_id = ${profil.id} AND read_at IS NULL
    `;
    return NextResponse.json({ ok: true, palexuara: Number(unreadRows[0]?.count ?? 0) });
  } catch (error) {
    console.error("Failed to mark product notification read:", error);
    return NextResponse.json({ gabim: "Leximi nuk u ruajt." }, { status: 503 });
  }
}
