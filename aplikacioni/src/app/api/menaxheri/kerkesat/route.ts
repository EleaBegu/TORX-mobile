import { NextRequest, NextResponse } from "next/server";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export async function GET() {
  try {
    const profil = await profiliIm();
    if (!profil) return NextResponse.json({ gabim: "Hyr me GitHub." }, { status: 401 });
    if (profil.roli !== "menaxher") return NextResponse.json({ gabim: "Vetëm menaxheri mund të përgjigjet." }, { status: 403 });

    const sql = getSql();
    const rows: Record<string, unknown>[] = await sql`
      SELECT k.id, k.produkt_id AS "produktId", p.emri AS "produktEmri",
             k.github_id AS "klientId", COALESCE(pr.emri, 'Klient') AS "klientEmri",
             k.statusi, k.krijuar_me AS "krijuarMe"
      FROM kerkesa_produkti k
      JOIN produkte p ON p.id = k.produkt_id
      LEFT JOIN profilet pr ON pr.github_id = k.github_id
      WHERE k.statusi != 'refuzuar'
      ORDER BY k.ndryshuar_me DESC
    `;
    return NextResponse.json({ kerkesa: rows });
  } catch (error) {
    console.error("Failed to read manager requests:", error);
    return NextResponse.json({ gabim: "Kërkesat nuk u lexuan." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const profil = await profiliIm();
    if (!profil) return NextResponse.json({ gabim: "Hyr me GitHub." }, { status: 401 });
    if (profil.roli !== "menaxher") return NextResponse.json({ gabim: "Vetëm menaxheri mund të përgjigjet." }, { status: 403 });

    const body = await request.json();
    const kerkesaId = typeof body.kerkesaId === "string" ? body.kerkesaId : "";
    const lloji = body.lloji === "pranuar" || body.lloji === "refuzuar" ? body.lloji : "";
    if (!/^K-[A-Za-z0-9_-]+-[0-9]+$/.test(kerkesaId) || !lloji) {
      return NextResponse.json({ gabim: "Përgjigja është e pavlefshme." }, { status: 400 });
    }

    const sql = getSql();
    const rows: Record<string, unknown>[] = await sql`
      WITH kerkesa_ndryshim AS (
        UPDATE kerkesa_produkti
        SET statusi = ${lloji}, ndryshuar_me = NOW()
        WHERE id = ${kerkesaId} AND statusi = 'ne_pritje'
        RETURNING id, produkt_id AS "produktId", github_id AS "klientId"
      )
      INSERT INTO njoftime_produkti (
        id, marrues_github_id, kerkesa_id, produkt_id, lloji
      )
      SELECT 'N-' || k.id || '-' || ${lloji},
             k."klientId", k.id, k."produktId", ${lloji}
      FROM kerkesa_ndryshim k
      ON CONFLICT (kerkesa_id, lloji) DO NOTHING
      RETURNING id
    `;
    if (rows.length === 0) {
      return NextResponse.json({ gabim: "Kërkesa nuk është më në pritje." }, { status: 409 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to answer product request:", error);
    return NextResponse.json({ gabim: "Përgjigja nuk u ruajt." }, { status: 503 });
  }
}
