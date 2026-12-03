"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Produkt } from "@/lib/produkte";
import { useShporta } from "@/components/CartProvider";
import styles from "./ShtoNeShporte.module.css";

export default function ShtoNeShporte({ produkt }: { produkt: Produkt }) {
  const router = useRouter();
  const { shtoProduktin } = useShporta();
  const [mesazhi, setMesazhi] = useState("");

  function shto() {
    const result = shtoProduktin(produkt);
    if (result === "added") {
      router.push("/shporta");
      return;
    }

    setMesazhi(
      result === "limit"
        ? "Sasia maksimale në stok është arritur."
        : "Shporta nuk mund të ruhet. Kontrollo cilësimet e shfletuesit.",
    );
  }

  return (
    <div className={styles.wrapper}>
      <button
        className={styles.button}
        type="button"
        onClick={shto}
        disabled={produkt.sasiaStoqit < 1}
      >
        {produkt.sasiaStoqit > 0 ? "Shto në shportë" : "Jashtë stokut"}
      </button>
      <span className={styles.message} aria-live="polite">{mesazhi}</span>
    </div>
  );
}
