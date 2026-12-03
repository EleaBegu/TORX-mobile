"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useShporta } from "@/components/CartProvider";
import { TELEFONI_POROSIVE, TELEFONI_POROSIVE_HREF, WHATSAPP_POROSIVE } from "@/lib/kontakti";
import styles from "./Shporta.module.css";

const euro = new Intl.NumberFormat("sq-XK", { style: "currency", currency: "EUR" });

export default function ListaShportes() {
  const { artikujt, gati, gabimi, ndryshoSasine, largoProduktin } = useShporta();
  const [stokuSipasId, setStokuSipasId] = useState<Record<string, number>>({});
  const [stokuIFresket, setStokuIFresket] = useState(false);
  const [stokPoKontrollohet, setStokPoKontrollohet] = useState(true);
  const [gabimStoku, setGabimStoku] = useState<string | null>(null);
  const idTeShportes = artikujt.map((item) => item.id).sort().join(",");
  const totali = artikujt.reduce((sum, item) => sum + item.cmimi * item.sasia, 0);

  useEffect(() => {
    if (!gati || !idTeShportes) {
      setStokPoKontrollohet(false);
      return;
    }

    let controller: AbortController | null = null;

    async function kontrolloStokun() {
      controller?.abort();
      const requestController = new AbortController();
      controller = requestController;
      setStokPoKontrollohet(true);
      setStokuIFresket(false);
      setGabimStoku(null);

      try {
        const response = await fetch("/api/produkte", {
          cache: "no-store",
          signal: requestController.signal,
        });
        if (!response.ok) throw new Error("Nuk u arrit të kontrollohet disponueshmëria.");

        const result: unknown = await response.json();
        if (
          !result ||
          typeof result !== "object" ||
          !("products" in result) ||
          !Array.isArray(result.products)
        ) {
          throw new Error("Përgjigjja për disponueshmërinë nuk është e vlefshme.");
        }

        const stok: Record<string, number> = {};
        for (const product of result.products) {
          if (
            !product ||
            typeof product !== "object" ||
            !("id" in product) ||
            typeof product.id !== "string" ||
            !("sasiaStoqit" in product) ||
            typeof product.sasiaStoqit !== "number" ||
            !Number.isInteger(product.sasiaStoqit) ||
            product.sasiaStoqit < 0
          ) {
            throw new Error("Të dhënat e disponueshmërisë nuk janë të vlefshme.");
          }
          stok[product.id] = product.sasiaStoqit;
        }

        if (idTeShportes.split(",").some((id) => !(id in stok))) {
          throw new Error("Disponueshmëria e një produkti në shportë nuk u gjet.");
        }

        setStokuSipasId(stok);
        setStokuIFresket(true);
      } catch (error) {
        if (requestController.signal.aborted) return;
        setStokuIFresket(false);
        setGabimStoku(
          error instanceof Error ? error.message : "Disponueshmëria nuk mund të kontrollohet.",
        );
      } finally {
        if (!requestController.signal.aborted) setStokPoKontrollohet(false);
      }
    }

    function rifreskoKurFaqjaHapet() {
      if (document.visibilityState === "visible") void kontrolloStokun();
    }

    void kontrolloStokun();
    window.addEventListener("focus", rifreskoKurFaqjaHapet);
    document.addEventListener("visibilitychange", rifreskoKurFaqjaHapet);
    return () => {
      controller?.abort();
      window.removeEventListener("focus", rifreskoKurFaqjaHapet);
      document.removeEventListener("visibilitychange", rifreskoKurFaqjaHapet);
    };
  }, [gati, idTeShportes]);

  const whatsappUrl = useMemo(() => {
    const rreshtat = artikujt.map(
      (item) => `• ${item.emri} — ${item.sasia} x ${euro.format(item.cmimi)} = ${euro.format(item.cmimi * item.sasia)}`,
    );
    const text = [
      "Përshëndetje, dua të porosis:",
      "",
      ...rreshtat,
      "",
      `Totali: ${euro.format(totali)}`,
      "",
      "Ju lutem ma konfirmoni disponueshmërinë dhe porosinë.",
    ].join("\n");
    return `https://wa.me/${WHATSAPP_POROSIVE}?text=${encodeURIComponent(text)}`;
  }, [artikujt, totali]);
  const porosiaKaStok = stokuIFresket && artikujt.every(
    (item) => (stokuSipasId[item.id] ?? 0) > 0 && item.sasia <= (stokuSipasId[item.id] ?? 0),
  );

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <Link className={styles.back} href="/">← Kthehu te katalogu</Link>
        <header className={styles.heading}>
          <span className={styles.eyebrow}>POROSIA JOTE</span>
          <h1>Shporta</h1>
          <p>Kontrolloji produktet dhe sasitë para se të na dërgosh porosinë.</p>
        </header>

        {gabimi && <p className={styles.error} role="alert">{gabimi}</p>}
        {gabimStoku && <p className={styles.error} role="alert">{gabimStoku}</p>}
        {!gati ? (
          <p aria-live="polite">Duke ngarkuar shportën…</p>
        ) : artikujt.length === 0 ? (
          <section className={styles.empty}>
            <h2>Shporta është bosh</h2>
            <p>Shto produktet që të duhen dhe porosia do të përgatitet këtu.</p>
            <Link className={styles.browse} href="/#produktet">Shfleto produktet</Link>
          </section>
        ) : (
          <>
            <section className={styles.items} aria-label="Produktet në shportë">
              {artikujt.map((item) => (
                <article className={styles.item} key={item.id}>
                  <div>
                    <h2>{item.emri}</h2>
                    <p>{euro.format(item.cmimi)} për copë</p>
                    <p>
                      {stokPoKontrollohet
                        ? "Duke kontrolluar disponueshmërinë…"
                        : stokuIFresket
                          ? `Në dispozicion: ${stokuSipasId[item.id]} copë`
                          : `Stoku i fundit i njohur: ${item.stokuKurUShua} copë`}
                    </p>
                    <div className={styles.quantityControls} aria-label={`Sasia për ${item.emri}`}>
                      <button
                        type="button"
                        aria-label={`Zvogëlo sasinë e ${item.emri}`}
                        disabled={item.sasia <= 1}
                        onClick={() =>
                          ndryshoSasine(
                            item.id,
                            item.sasia - 1,
                            stokuIFresket ? stokuSipasId[item.id] : undefined,
                          )
                        }
                      >
                        −
                      </button>
                      <span className={styles.quantity} aria-live="polite">{item.sasia}</span>
                      <button
                        type="button"
                        aria-label={`Rrit sasinë e ${item.emri}`}
                        disabled={
                          stokPoKontrollohet ||
                          !stokuIFresket ||
                          item.sasia >= (stokuSipasId[item.id] ?? 0)
                        }
                        onClick={() =>
                          ndryshoSasine(item.id, item.sasia + 1, stokuSipasId[item.id])
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className={styles.itemTotal}>
                    <strong>{euro.format(item.cmimi * item.sasia)}</strong>
                    <button className={styles.remove} type="button" onClick={() => largoProduktin(item.id)}>
                      Largo
                    </button>
                  </div>
                </article>
              ))}
            </section>

            <div className={styles.summary}>
              <span>Totali</span>
              <strong>{euro.format(totali)}</strong>
            </div>
            <p className={styles.notice}>
              Çmimi dhe stoku konfirmohen nga shitësi. WhatsApp hap porosinë gati; shtyp “Dërgo” në chat për ta dërguar.
            </p>
            {!stokPoKontrollohet && stokuIFresket && !porosiaKaStok && (
              <p className={styles.error} role="alert">
                Një ose më shumë produkte nuk kanë stok të mjaftueshëm. Ule sasinë ose largo produktin para porosisë.
              </p>
            )}
            <div className={styles.actions}>
              {porosiaKaStok ? (
                <a className={styles.whatsapp} href={whatsappUrl} target="_blank" rel="noreferrer">
                  Dërgo porosinë në WhatsApp
                </a>
              ) : (
                <span className={`${styles.whatsapp} ${styles.whatsappDisabled}`} aria-disabled="true">
                  {stokPoKontrollohet ? "Duke kontrolluar stokun…" : "Porosia nuk mund të dërgohet"}
                </span>
              )}
              <a className={styles.call} href={`tel:${TELEFONI_POROSIVE_HREF}`}>
                Telefono {TELEFONI_POROSIVE}
              </a>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
