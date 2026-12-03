import { lexoProduktet } from "@/lib/produkte";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await lexoProduktet();
    return Response.json({ products }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Katalogu nuk mund të lexohet tani." }, { status: 503 });
  }
}
