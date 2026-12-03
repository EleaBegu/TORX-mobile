import Link from "next/link";
import type { Produkt } from "@/lib/produkte";
import ShtoNeShporte from "@/components/ShtoNeShporte";
import styles from "./KartaProduktit.module.css";

interface Props {
  produkt: Produkt;
}

const fototProdukteve: Record<string, { src: string; alt: string }> = {
  "1": {
    src: "/products/kendore-torx-t25.jpg",
    alt: "Çelës këndor Torx T25 prej çeliku S2",
  },
  "2": {
    src: "/products/set-shraufa-torx-m6x20.jpg",
    alt: "Set shraufa Torx M6 x 20 mm me 20 copa",
  },
  "3": {
    src: "/products/bit-torx-t30-magnetic.jpg",
    alt: "Bit magnetik Torx T30 prej çeliku S2",
  },
  "4": {
    src: "/products/set-bitash-32.jpg",
    alt: "Set profesional me 32 bit dhe vegla dorë në kuti",
  },
  "5": {
    src: "/products/vida-torx-m5x16.jpg",
    alt: "Vida të zeza Torx me kokë dhe çelës në paketë",
  },
  "6": {
    src: "/products/celes-torx-t20.jpg",
    alt: "Çelës me dorëzim T20 për kokat Torx",
  },
  "7": {
    src: "/products/doreza-ballkoni-e-bardhe.png",
    alt: "Dorezë e bardhë për derë ballkoni",
  },
  "8": {
    src: "/products/shkume-soudal.png",
    alt: "Kanaçe shkumë montimi Soudal PU Foam",
  },
  "9": {
    src: "/products/rrip-bartje-dritareve.png",
    alt: "Rrip për bartjen e dritares",
  },
  "10": {
    src: "/products/bruse-torx-70mm.png",
    alt: "Brusë TORX me fije dhe dorezë ergonomike prej druri",
  },
  "11": {
    src: "/products/skallper-torx-75mm.png",
    alt: "Skallper TORX me teh çeliku 75 mm dhe dorezë ergonomike",
  },
  "12": {
    src: "/products/doreza-pune-torx.png",
    alt: "Doreza pune TORX portokalli dhe të zeza",
  },
};

const pershkrimeTeShkurtra: Record<string, string> = {
  "10": "Brushë për lyerje me dorezë druri.",
  "11": "Skallper me teh çeliku 75 mm.",
};

export default function KartaProduktit({ produkt }: Props) {
  const kaStok = produkt.sasiaStoqit > 0;
  const foto = produkt.fotoUrl
    ? { src: produkt.fotoUrl, alt: `Foto e ${produkt.emri}` }
    : fototProdukteve[produkt.id];
  const pershkrimi = pershkrimeTeShkurtra[produkt.id] ?? produkt.pershkrimi;

  return (
    <article className={styles.card}>
      <div className={styles.photoWrap}>
        {foto ? (
          <img className={styles.photo} src={foto.src} alt={foto.alt} />
        ) : (
          <div className={styles.photoFallback} aria-label="Fotoja e produktit do të shtohet">
            Foto e produktit së shpejti
          </div>
        )}
        <span className={`${styles.stockBadge} ${kaStok ? styles.inStock : styles.outOfStock}`}>
          <span className={styles.statusDot} aria-hidden="true" />
          {kaStok ? "Në stok" : "Jashtë stokut"}
        </span>
        <span className={styles.photoCaption}>{produkt.fotoUrl ? "Foto e produktit" : "Pamje ilustruese"}</span>
      </div>

      <div className={styles.cardContent}>
        <span className={styles.category}>{produkt.kategoria}</span>
        <h2 className={styles.title}>{produkt.emri}</h2>
        <p className={styles.description}>{pershkrimi}</p>
        <ShtoNeShporte produkt={produkt} />

        <div className={styles.cardFooter}>
          <div>
            <div className={styles.priceLabel}>Çmimi</div>
            <span className={styles.price}>€{produkt.cmimi.toFixed(2)}</span>
            <div className={styles.quantity}>
              {kaStok ? `${produkt.sasiaStoqit} copë në depo` : "Nuk ka në depo"}
            </div>
          </div>
          <Link href={`/produkt/${produkt.id}`} className={styles.action}>Shiko detajet <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </article>
  );
}
