"use client";

import { useRef, useState, type ClipboardEvent, type FormEvent } from "react";
import { shtoProduktNeKatalog } from "@/app/panel/actions";

export default function ShtoProduktForm() {
  const fotoInput = useRef<HTMLInputElement>(null);
  const [foto, setFoto] = useState<File | null>(null);
  const [gabimNgarkimi, setGabimNgarkimi] = useState("");

  function ngjitFotone(event: ClipboardEvent<HTMLFormElement>) {
    const item = Array.from(event.clipboardData.items).find((clipboardItem) =>
      clipboardItem.type.startsWith("image/"),
    );
    if (!item) return;

    const file = item.getAsFile();
    if (!file) return;

    event.preventDefault();
    const transfer = new DataTransfer();
    transfer.items.add(file);
    if (fotoInput.current) fotoInput.current.files = transfer.files;
    setFoto(file);
    setGabimNgarkimi("");
  }

  function kontrolloFoton(event: FormEvent<HTMLFormElement>) {
    const file = foto ?? fotoInput.current?.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      event.preventDefault();
      setGabimNgarkimi("Fotoja duhet të jetë JPG, PNG ose WebP.");
    } else if (file.size > 4 * 1024 * 1024) {
      event.preventDefault();
      setGabimNgarkimi("Fotoja nuk mund të jetë më e madhe se 4 MB.");
    } else {
      setGabimNgarkimi("");
    }
  }

  return (
    <form
      action={shtoProduktNeKatalog}
      onSubmit={kontrolloFoton}
      onPaste={ngjitFotone}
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
          name="foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            setFoto(event.currentTarget.files?.[0] ?? null);
            setGabimNgarkimi("");
          }}
          style={{ display: "block", marginTop: "4px" }}
        />
      </label>
      <p style={{ margin: 0, color: "#64748b", fontSize: "13px" }}>
        {foto ? `Foto e zgjedhur: ${foto.name}. ` : ""}
        Zgjidhe foton ose ngjite këtu me Ctrl+V. JPG, PNG ose WebP, maksimumi 4 MB.
        Ngarko vetëm foto që ke të drejtë t’i përdorësh.
      </p>
      {gabimNgarkimi && <p role="alert" style={{ margin: 0, color: "#b91c1c" }}>{gabimNgarkimi}</p>}
      <button type="submit" style={{ justifySelf: "start", padding: "10px 16px" }}>
        Shto produktin
      </button>
    </form>
  );
}
