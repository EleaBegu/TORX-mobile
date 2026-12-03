"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Produkt } from "@/lib/produkte";

const STORAGE_KEY = "torx-shporta-v1";

export interface ArtikullShporte {
  id: string;
  emri: string;
  cmimi: number;
  sasia: number;
  stokuKurUShua: number;
}

interface ShportaContextValue {
  artikujt: ArtikullShporte[];
  gati: boolean;
  gabimi: string | null;
  shtoProduktin: (produkt: Produkt) => "added" | "limit" | "error";
  ndryshoSasine: (id: string, sasia: number, stokuAktual?: number) => boolean;
  largoProduktin: (id: string) => boolean;
  pastroShporten: () => boolean;
}

const ShportaContext = createContext<ShportaContextValue | null>(null);

function lexoArtikujt(value: string): ArtikullShporte[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("Shporta e ruajtur nuk mund të lexohet.");
  }

  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (item) =>
        item &&
        typeof item.id === "string" &&
        /^[A-Za-z0-9_-]{1,64}$/.test(item.id) &&
        typeof item.emri === "string" &&
        item.emri.length <= 200 &&
        Number.isFinite(item.cmimi) &&
        item.cmimi >= 0 &&
        Number.isInteger(item.sasia) &&
        item.sasia >= 1 &&
        Number.isInteger(item.stokuKurUShua) &&
        item.stokuKurUShua === 0 || item.stokuKurUShua >= item.sasia,
    )
  ) {
    throw new Error("Shporta e ruajtur ka të dhëna të pavlefshme.");
  }

  return parsed;
}

export function useShporta() {
  const context = useContext(ShportaContext);
  if (!context) throw new Error("useShporta duhet përdorur brenda CartProvider.");
  return context;
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const [artikujt, setArtikujt] = useState<ArtikullShporte[]>([]);
  const [gati, setGati] = useState(false);
  const [gabimi, setGabimi] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) setArtikujt(lexoArtikujt(saved));
      setGabimi(null);
    } catch (error) {
      setGabimi(error instanceof Error ? error.message : "Shporta nuk mund të lexohet.");
    } finally {
      setGati(true);
    }

    function syncFromOtherTab(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      try {
        setArtikujt(event.newValue === null ? [] : lexoArtikujt(event.newValue));
        setGabimi(null);
      } catch (error) {
        setGabimi(error instanceof Error ? error.message : "Shporta nuk mund të lexohet.");
      }
    }

    window.addEventListener("storage", syncFromOtherTab);
    return () => window.removeEventListener("storage", syncFromOtherTab);
  }, []);

  const ruaj = useCallback((next: ArtikullShporte[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setArtikujt(next);
      setGabimi(null);
      return true;
    } catch (error) {
      setGabimi(error instanceof Error ? error.message : "Shporta nuk mund të ruhet në këtë pajisje.");
      return false;
    }
  }, []);

  const shtoProduktin = useCallback(
    (produkt: Produkt) => {
      if (!Number.isInteger(produkt.sasiaStoqit) || produkt.sasiaStoqit < 1) return "limit" as const;
      const ekzistues = artikujt.find((item) => item.id === produkt.id);
      if (ekzistues && ekzistues.sasia >= produkt.sasiaStoqit) return "limit" as const;

      const next = ekzistues
        ? artikujt.map((item) =>
            item.id === produkt.id
              ? {
                  ...item,
                  cmimi: produkt.cmimi,
                  emri: produkt.emri,
                  sasia: Math.min(item.sasia + 1, produkt.sasiaStoqit),
                  stokuKurUShua: produkt.sasiaStoqit,
                }
              : item,
          )
        : [
            ...artikujt,
            {
              id: produkt.id,
              emri: produkt.emri,
              cmimi: produkt.cmimi,
              sasia: 1,
              stokuKurUShua: produkt.sasiaStoqit,
            },
          ];

      return ruaj(next) ? "added" as const : "error" as const;
    },
    [artikujt, ruaj],
  );

  const ndryshoSasine = useCallback(
    (id: string, sasia: number, stokuAktual?: number) => {
      const item = artikujt.find((entry) => entry.id === id);
      if (
        !item ||
        !Number.isInteger(sasia) ||
        sasia < 1 ||
        (stokuAktual !== undefined && (!Number.isInteger(stokuAktual) || stokuAktual < 0)) ||
        (sasia > item.sasia && sasia > (stokuAktual ?? item.stokuKurUShua))
      ) {
        return false;
      }

      return ruaj(
        artikujt.map((entry) =>
          entry.id === id
            ? {
                ...entry,
                sasia,
                stokuKurUShua: stokuAktual ?? entry.stokuKurUShua,
              }
            : entry,
        ),
      );
    },
    [artikujt, ruaj],
  );

  const largoProduktin = useCallback(
    (id: string) => ruaj(artikujt.filter((item) => item.id !== id)),
    [artikujt, ruaj],
  );

  const pastroShporten = useCallback(() => ruaj([]), [ruaj]);

  const value = useMemo(
    () => ({ artikujt, gati, gabimi, shtoProduktin, ndryshoSasine, largoProduktin, pastroShporten }),
    [artikujt, gati, gabimi, shtoProduktin, ndryshoSasine, largoProduktin, pastroShporten],
  );

  return <ShportaContext.Provider value={value}>{children}</ShportaContext.Provider>;
}
