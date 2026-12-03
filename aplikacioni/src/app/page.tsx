import { lexoProduktet, type Produkt } from "@/lib/produkte";
import KartaProduktit from "@/components/KartaProduktit";
import { TELEFONI_POROSIVE, TELEFONI_POROSIVE_HREF } from "@/lib/kontakti";
import Link from "next/link";
import styles from "./HomePage.module.css";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let produktet: Produkt[];

  try {
    produktet = await lexoProduktet();
  } catch (error) {
    console.error("Failed to load products from the database:", error);

    return (
      <main className={styles.page}>
        <div className={styles.container}>
          <p><Link className={styles.panelLink} href="/panel">Paneli im</Link></p>
          <p role="alert" className={styles.error}>
            Produktet nuk mund të ngarkoheshin. Ju lutemi provoni përsëri më vonë.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Link className={styles.brand} href="/" aria-label="TORX, faqja kryesore">
            <span className={styles.brandMark} aria-hidden="true">
              <svg viewBox="0 0 32 32" focusable="false">
                <path d="M4 4h24v6h-9v3h-6v-3H4z" />
                <path d="M13 13h6v12l-3 5-3-5z" />
                <path d="m13.5 14 5 2.5m-5 1 5 2.5m-5 1 5 2.5m-5 1 4.5 2.25" className={styles.brandThread} />
              </svg>
            </span>
            <span>
              <strong>TORX</strong>
            </span>
          </Link>
          <nav className={styles.navigation} aria-label="Navigimi kryesor">
            <a href="#produktet">Produktet</a>
            <a href={`tel:${TELEFONI_POROSIVE_HREF}`}>Porosi: {TELEFONI_POROSIVE}</a>
            <Link href="/panel" className={styles.accountLink}>Hyr / Paneli im</Link>
          </nav>
        </header>

        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>VEGLA &amp; PAJISJE PUNE</span>
            <h1 id="hero-title">Pajisjet e duhura për çdo punë.</h1>
            <p>Shfleto veglat dhe materialet TORX, kontrollo çmimin dhe disponueshmërinë në depo.</p>
            <a className={styles.heroAction} href="#produktet">Shiko produktet <span aria-hidden="true">↓</span></a>
            <span className={styles.heroNote}>Porositë bëhen në shportë ose me telefon · {TELEFONI_POROSIVE}</span>
          </div>
          <div className={styles.heroPhoto} role="img" aria-label="Vegla pune, pamje ilustruese">
            <span>Për punë që kërkojnë saktësi</span>
          </div>
        </section>

        <section className={styles.benefits} aria-label="Si funksionon faqja">
          <div>
            <span>01</span>
            <strong>Shfleto produktet</strong>
            <p>Gjej veglën që të duhet në katalog.</p>
          </div>
          <div>
            <span>02</span>
            <strong>Kontrollo disponueshmërinë</strong>
            <p>Shiko çmimin dhe sasinë në depo.</p>
          </div>
          <div>
            <span>03</span>
            <strong>Na telefono për porosi</strong>
            <p>Porosit nga shporta, me WhatsApp ose telefono në {TELEFONI_POROSIVE}.</p>
          </div>
        </section>

        <section id="produktet" className={styles.products} aria-labelledby="products-title">
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.eyebrow}>KATALOGU</span>
              <h2 id="products-title">Produktet tona</h2>
            </div>
            <span>{produktet.length} produkte</span>
          </div>
          {produktet.map((item) => (
            <KartaProduktit key={item.id} produkt={item} />
          ))}
        </section>
        <footer className={styles.footer}>TORX <span>·</span> Podujevë <span>·</span> Porosi: <a href={`tel:${TELEFONI_POROSIVE_HREF}`}>{TELEFONI_POROSIVE}</a></footer>
      </div>
    </main>
  );
}
