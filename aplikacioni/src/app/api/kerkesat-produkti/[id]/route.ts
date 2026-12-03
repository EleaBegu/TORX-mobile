import { NextRequest, NextResponse } from "next/server";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ gabim: "ID-ja e produktit është e pavlefshme." }, { status: 400 });
  }

  try {
    const profil = await profiliIm();
    if (!profil) return NextResponse.json({ statusi: null, kerkesaId: null, njoftime: [], palexuara: 0 });

    const sql = getSql();
    const requestRows: Record<string, unknown>[] = await sql`
      SELECT id, statusi
      FROM kerkesa_produkti
      WHERE produkt_id = ${id} AND github_id = ${profil.id}
      LIMIT 1
    `;
    const notificationRows: Record<string, unknown>[] = await sql`
      SELECT n.id, n.kerkesa_id AS "kerkesaId", n.lloji,
             n.created_at AS "createdAt", n.read_at AS "readAt"
      FROM njoftime_produkti n
      WHERE n.marrues_github_id = ${profil.id}
      ORDER BY n.created_at DESC
      LIMIT 50
    `;
    const unreadRows: Record<string, unknown>[] = await sql`
      SELECT COUNT(*)::int AS count
      FROM njoftime_produkti
      WHERE marrues_github_id = ${profil.id} AND read_at IS NULL
    `;

    return NextResponse.json({
      statusi: requestRows[0]?.statusi ?? null,
      kerkesaId: requestRows[0]?.id ?? null,
      njoftime: notificationRows,
      palexuara: Number(unreadRows[0]?.count ?? 0),
    });
  } catch (error) {
    console.error("Failed to read product request:", error);
    return NextResponse.json({ gabim: "Gjendja nuk u lexua nga serveri." }, { status: 503 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ gabim: "ID-ja e produktit është e pavlefshme." }, { status: 400 });
  }

  try {
    const profil = await profiliIm();
    if (!profil) return NextResponse.json({ gabim: "Hyr me GitHub për të kërkuar produktin." }, { status: 401 });

    const sql = getSql();
    const requestId = `K-${id}-${profil.id}`;
    await sql`
      INSERT INTO kerkesa_produkti (id, produkt_id, github_id, statusi)
      VALUES (${requestId}, ${id}, ${profil.id}, 'ne_pritje')
      ON CONFLICT (produkt_id, github_id) DO UPDATE SET
        statusi = CASE
          WHEN kerkesa_produkti.statusi = 'refuzuar' THEN 'ne_pritje'
          ELSE kerkesa_produkti.statusi
        END,
        ndryshuar_me = NOW()
    `;
    return NextResponse.json({ ok: true, kerkesaId: requestId });
  } catch (error) {
    console.error("Failed to create product request:", error);
    return NextResponse.json({ gabim: "Kërkesa nuk u ruajt." }, { status: 503 });
  }
}
