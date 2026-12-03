# TORX-mobile

## Hyrja me GitHub

1. Krijo një OAuth App në GitHub me URL-në bazë `http://localhost:3000` dhe callback `http://localhost:3000/api/auth/callback/github`.
2. Nga dosja `aplikacioni`, instalo varësitë me `npm install`.
3. Gjenero një sekret privat të sesionit:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

4. Shto vlerat e OAuth App dhe sekretin te `aplikacioni/.env.local`; ruaj `DATABASE_URL` ekzistues:

   ```dotenv
   GITHUB_ID="ID-ja_e_OAuth_App"
   GITHUB_SECRET="Sekreti_i_OAuth_App"
   NEXTAUTH_SECRET="Sekreti_i_gjeneruar"
   NEXTAUTH_URL="http://localhost:3000"
   ```

   Mos publiko `.env.local` ose vlerat sekrete.
5. Nis aplikacionin nga `aplikacioni` me `npm run dev`. Hyrja ruan sesionin si JWT.

## Java 5: menaxhimi i produkteve dhe stokut

Ky projekt është katalog i pajisjeve Torx, prandaj Java 5 përshtatet për të menaxhuar stokun e produkteve, jo udhëtime.

1. Ekzekuto `aplikacioni/schema-java05.sql` në Neon SQL Editor të databazës ekzistuese. Kjo shton tabelën e profileve dhe pronësinë e produkteve pa i fshirë produktet.
2. Hyr me GitHub dhe hap **Paneli**. Profili i ri krijohet automatikisht si `perdorues`; shëno ID-në numerike të GitHub që shfaqet aty.
3. Në Neon, zëvendëso `ID_GITHUB` me atë ID. Kërkesa e dytë cakton produktet që ende nuk kanë menaxher:

   ```sql
   UPDATE profilet SET roli = 'menaxher' WHERE github_id = 'ID_GITHUB';
   UPDATE produkte SET menaxher_id = 'ID_GITHUB' WHERE menaxher_id IS NULL;
   ```

4. Ekzekuto `aplikacioni/schema-product-foto.sql` në Neon SQL Editor për kolonën opsionale të URL-së së fotos.
5. Në Vercel, krijo një Blob store për projektin dhe lidhe me Production; sigurohu që `BLOB_READ_WRITE_TOKEN` të jetë i disponueshëm. Për zhvillim lokal, vendose tokenin vetëm në `aplikacioni/.env.local`; mos e publiko.
6. Rifresko **Paneli**. Menaxheri mund të shtojë produkte të reja dhe të ndryshojë stokun e produkteve që i janë caktuar. Kontrolli i sesionit dhe rolit bëhet në server; produkti i ri caktohet automatikisht te menaxheri që e krijon.
7. Për produkt të ri, plotëso emrin, kategorinë, përshkrimin, çmimin dhe stokun fillestar; fotografia është opsionale. Fotot JPG, PNG dhe WebP deri në 4 MB ngarkohen në Vercel Blob. Përdor vetëm imazhe që ke të drejtë t'i publikuash. ID-ja krijohet automatikisht.

## Produkte shtesë

Për t'i shtuar dorezën e bardhë të ballkonit, Shkumën Soudal, rripin për bartje të dritareve, brushën TORX 50 mm, Skallperin TORX 75 mm dhe Dorezat Pune TORX në databazën ekzistuese, ekzekuto `aplikacioni/schema-produkte-shtese.sql` në Neon SQL Editor. Skripti nuk i mbishkruan produktet që ekzistojnë; përjashtim janë emri dhe përshkrimi i brushës TORX, si dhe përshkrimi i shkurtër i Dorezave Pune TORX, të cilat i përditëson shprehimisht. Çmimet dhe sasitë fillestare për brushën, Skallperin dhe dorezat janë dhënë nga përdoruesja; vlerat e produkteve të tjera janë vlerësime demonstrimi.

## Java 6: katalogu offline

Hape aplikacionin një herë me internet që service worker-i të ruajë faqen offline, ikonat dhe përgjigjen publike nga `/api/produkte`. Pastaj `/offline.html` shfaq kopjen e fundit të produkteve edhe kur serveri nuk arrihet. Kopja përfshin vetëm katalogun publik; paneli, hyrja dhe veprimet e menaxherit nuk ruhen. Manifesti dhe ikonat janë te `aplikacioni/src/app/manifest.ts` dhe `aplikacioni/public/icons/`.

Service worker-i çaktivizohet në `npm run dev`, që kopja offline të mos ndërhyjë gjatë zhvillimit. Për të testuar PWA-në, përdor `npm run build` dhe `npm start`.

## Java 8: lokacioni i depos

Faqja e demonstrimit tregon numrin publik për porosi si lidhje `tel:`. Aplikacioni nuk kërkon GPS-in e klientit dhe nuk ruan vendndodhje.

## Shporta dhe porositja

Klienti mund t'i shtojë produktet në shportën e ruajtur lokalisht në pajisjen e shfletuesin e vet, të ndryshojë sasitë dhe të hapë WhatsApp me artikujt e porosisë dhe totalin e përafërt të përgatitur. Mesazhi nuk dërgohet vetvetiu: klienti e kontrollon dhe shtyp **Dërgo** në WhatsApp. Disponueshmëria dhe çmimi konfirmohen nga shitësi. Butonat e telefonimit përdorin numrin `044 185 334`.

Fotot ilustruese të katalogut janë shkarkuar nga Wikimedia Commons: [Dornbirn-A4 Screws assortment — Asurnipal, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Dornbirn-A4_Screws_assortment-01ASD.jpg), [Torx drivers — Phasmatisnox, CC BY 3.0](https://commons.wikimedia.org/wiki/File:Torx_drivers.jpg) dhe [Torx screwdriver bits — Pittigrilli, CC BY 4.0](https://commons.wikimedia.org/wiki/File:Torx_screwdriver_bits_from_set,_from_T8_to_T45_and_same_with_middle_pin.jpg). Fotot janë vetëm orientuese, jo fotografi të artikujve realë të depos.

## Java 11: përgjigja bëhet njoftim në TORX

Ekzekuto `aplikacioni/schema-java11.sql` pasi të jetë krijuar skema e Java 5. Kjo krijon kërkesat e produkteve dhe njoftimet e klientit.

Përdor dy llogari GitHub: një menaxher dhe një klient. Hyr si menaxher te `/panel`, hap një produkt si klient dhe dërgo kërkesën për disponueshmërinë. Menaxheri mund ta pranojë ose refuzojë kërkesën.

Përgjigja krijon një njoftim personal me një `id` të qëndrueshëm `N-...`. Klienti e sheh njoftimin dhe numrin e palexuarve çdo 5 sekonda në faqen e produktit. Hapja e njoftimit të çon te produkti i saktë dhe shënohet si e lexuar vetëm pasi serveri e konfirmon. Leximi i përsëritur nuk krijon njoftime të reja.
