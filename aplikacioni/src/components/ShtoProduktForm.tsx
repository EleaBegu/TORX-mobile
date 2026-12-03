"use client";

import { upload } from "@vercel/blob/client";
import { useRef, useState, type FormEvent } from "react";
import { shtoProduktNeKatalog } from "@/app/panel/actions";

const llojetEFotove: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const madhesiaMaksimale = 4 * 1024 * 1024;

export default function ShtoProduktForm() {
  const fotoInput = useRef<HTMLInputElement>(null);
  const [fotoUrl, setFotoUrl] = useState("");
  const [dukeNgarkuar, setDukeNgarkuar] = useState(false);
  const [gabimNgarkimi, setGabimNgarkimi] = useState("");

  async function ngarkoFotone(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    if (fotoUrl) return;

    const foto = fotoInput.current?.files?.[0];
    if (!foto) return;

    event.preventDefault();
    setGabimNgarkimi("");

    const extension = llojetEFotove[foto.type];
    if (!extension) {
      setGabimNgarkimi("Fotoja duhet të jetë JPG, PNG ose WebP.");
      return;
    }
    if (foto.size > madhesiaMaksimale) {
      setGabimNgarkimi("Fotoja nuk mund të jetë më e madhe se 4 MB.");
      return;
    }

    setDukeNgarkuar(true);
    try {
      const blob = await upload(`products/product-image.${extension}`, foto, {
        access: "public",
        handleUploadUrl: "/api/produkte/foto",
      });

      setFotoUrl(blob.url);
      setDukeNgarkuar(false);
      window.requestAnimationFrame(() => form.requestSubmit());
    } catch (error) {
      console.error("Product image upload failed:", error);
      setGabimNgarkimi(
        error instanceof Error ? error.message : "Fotoja nuk u ngarkua. Provo përsëri.",
      );
      setDukeNgarkuar(false);
    }
  }

  return (
    <form
      action={shtoProduktNeKatalog}
      onSubmit={ngarkoFotone}
      style={{ display: "grid", gap: "12px" }}
    >
      <label>
        Emri i produktit
        <input name="emri" type="text" maxLength={120} required style={{ display: "block", width: "100%", marginTop: "4px", padding: "8px" }} />
      </label>
      <label>
        Kategoria
        <input name="kategoria" type="text" maxLength={80} required style={{ display: "block", width: "100%", marginTop: "4px", padding: "8px" }} />
      </label>
      <label>
        Përshkrimi
        <textarea name="pershkrimi" maxLength={1000} rows={3} required style={{ display: "block", width: "100%", marginTop: "4px", padding: "8px" }} />
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
        <label>
          Çmimi (€)
          <input name="cmimi" type="text" inputMode="decimal" pattern="[0-9]{1,8}([.,][0-9]{1,2})?" placeholder="p.sh. 12.50" maxLength={11} required style={{ display: "block", width: "140px", marginTop: "4px", padding: "8px" }} />
        </label>
        <label>
          Sasia fillestare
          <input name="sasiaStoqit" type="number" min="0" max="999999" step="1" required style={{ display: "block", width: "140px", marginTop: "4px", padding: "8px" }} />
        </label>
      </div>
      <label>
        Foto e produktit (opsionale)
        <input
          ref={fotoInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={dukeNgarkuar}
          style={{ display: "block", marginTop: "4px" }}
        />
      </label>
      <input type="hidden" name="fotoUrl" value={fotoUrl} readOnly />
      <p style={{ margin: 0, color: "#64748b", fontSize: "13px" }}>
        JPG, PNG ose WebP, maksimumi 4 MB. Ngarko vetëm foto që ke të drejtë t’i përdorësh.
      </p>
      {gabimNgarkimi && <p role="alert" style={{ margin: 0, color: "#b91c1c" }}>{gabimNgarkimi}</p>}
      <button type="submit" disabled={dukeNgarkuar} style={{ justifySelf: "start", padding: "10px 16px", cursor: dukeNgarkuar ? "wait" : "pointer" }}>
        {dukeNgarkuar ? "Duke ngarkuar foton…" : "Shto produktin"}
      </button>
    </form>
  );
}
