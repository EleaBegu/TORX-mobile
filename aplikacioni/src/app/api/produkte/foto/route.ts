import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { profiliIm } from "@/lib/lejet";

class NgarkimPaLeje extends Error {
  constructor(
    message: string,
    readonly status: 401 | 403,
  ) {
    super(message);
  }
}

export async function POST(request: Request) {
  try {
    const body: HandleUploadBody = await request.json();
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        let profil: Awaited<ReturnType<typeof profiliIm>>;
        try {
          profil = await profiliIm();
        } catch (error) {
          console.error("Could not verify the manager before product image upload:", error);
          throw new Error("Nuk u verifikua leja për ngarkimin e fotos.");
        }

        if (!profil) {
          throw new NgarkimPaLeje("Hyr me GitHub për të ngarkuar foto.", 401);
        }
        if (profil.roli !== "menaxher") {
          throw new NgarkimPaLeje("Vetëm menaxheri mund të ngarkojë foto produktesh.", 403);
        }

        if (!/^products\/product-image\.(?:jpg|png|webp)$/.test(pathname)) {
          throw new Error("Emri i skedarit të fotos nuk është i vlefshëm.");
        }

        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: 4 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof NgarkimPaLeje) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Failed to prepare product image upload:", error);
    return NextResponse.json(
      { error: "Ngarkimi i fotos dështoi. Kontrollo konfigurimin e Vercel Blob dhe provo përsëri." },
      { status: 503 },
    );
  }
}
