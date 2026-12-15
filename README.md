# Memento Design Studio · DEF23

Il progetto contiene il sito completo per Vercel. Usa Node 24 oppure Node 22 da 22.12. Esegui `npm ci`, `npm run build` e `npm run preview`. La cartella pubblicata è `dist/`. La configurazione è in `vercel.json`.

## LevelUp · DEF23

Apri `/levelup/` oppure `/en/levelup/`. La sequenza e i titoli sono in `templates/levelup.html`. I testi provengono da `public/levelup/src/content.js`, `public/levelup/src/strings-en.js` e `i18n/en/pages.json`. Modifica i componenti React in `levelup-lab/`. A ogni build `scripts/levelup-lab.mjs` rigenera i moduli in `public/levelup/lab/` e il foglio `public/levelup/lab.css`.

### Ordine di lettura

La pagina si apre con le sei immagini di “Cosa ti rende speciale?”. Seguono MEMENTO REEL, gli otto siti, il prodotto a 360°, i tre formati dello scatto, l’editor, il packaging, il menù, il merch e lo shop. I tre confronti di Auren, Food e calzature precedono la proposta commerciale. Gli elementi interattivi si attivano in prossimità della sezione e le animazioni si fermano quando escono dalla vista. Il prodotto e l’ultima inquadratura rimangono disponibili nella pagina mentre la si percorre in entrambi i sensi.

Le immagini delle schede iniziali sono in `public/levelup/assets/desktop/` e `public/levelup/assets/mobile/`. I confronti sono in `public/levelup/assets/vision-creative22/`. I master PNG sono separati dal progetto.

### Gesti e fluidità su mobile

Lo scorrimento verticale rimane nativo. Il carosello iniziale, i reel e il selettore dei siti limitano ogni gesto orizzontale a un passaggio. Per cambiare sito puoi trascinare anche la copertina mentre il player è chiuso. I cursori lasciano scorrere la pagina in verticale. Su touch e sui piccoli schermi le domande finali seguono il flusso della pagina. Su desktop resta la sovrapposizione delle schede.

Su touch e fino a 767 px, `levelup-lab/mobile.js` attende la fine dello scorrimento per avviare le scene in vista. I moduli già visitati conservano lo stato. Il carosello mobile disegna solo il bordo metallico dei telefoni in un’unica chiamata WebGL per fotogramma. Il visualizzatore a 360° mantiene il modello completo. Il fondale a glifi si adatta alla larghezza senza ridisegnarsi a ogni movimento della barra del browser.

### Caricamento e anteprime

Le otto sezioni interattive hanno una coppia di immagini WebP in `public/levelup/assets/stills/`. Fino a 767 px viene scelta la versione `-mobile`. Ogni anteprima rimane visibile fino al primo rendering del suo modulo. Se cambi l’inquadratura o gli elementi visibili all’avvio, aggiorna entrambe le immagini.

La navigazione, le esperienze e il percorso di richiesta sono indipendenti dai moduli React. Nella versione pubblicata `scripts/finish.mjs` incorpora lo stile di LevelUp nei due HTML e verifica la sequenza delle otto anteprime. Per controllare la pubblicazione avvia `npm run preview` dopo la build, poi verifica entrambe le lingue con e senza JavaScript.

### Reel e siti dimostrativi

- I sette Short di @mementostudio_it sono una selezione del 15 dicembre 2026. Per aggiornare l’ordine modifica `reels` in `levelup-lab/media.js`. Per ogni ID prepara la copertina `public/levelup/assets/lab/reels/ID.webp`. Aggiorna il conteggio in `scripts/check-levelup.mjs` se varia il numero di filmati.
- Il carosello dispone le istanze del telefono su un arco e risponde al trascinamento, allo scorrimento orizzontale del dito e alle frecce della tastiera. Solo il telefono centrale carica il player YouTube. L’avvio è silenzioso e la fine del video fa avanzare il carosello. Se YouTube è bloccato si alternano le copertine con un link al filmato. Nell’anteprima aperta come file locale si usa questa stessa modalità. Verifica l’autoplay su HTTPS, anche da Safari mobile, dopo il deploy di prova. Non ci sono file video locali per i reel.
- Per gli otto siti ci sono cinque catture per esperienza in `public/levelup/assets/preview/`. La proporzione del riquadro determina la variante più vicina e viene ricontrollata anche in apertura a schermo intero. Se cambia una pagina esterna rinnova le viste wide, desk, mid, tall e phone. Le otto icone SVG in `public/levelup/assets/icons/` usano la cornice e l’illuminazione della navbar. Le sfaccettature e la luce in movimento simulano la rifrazione durante lo swipe.

### Fotografia, video e packaging

- I tre GLB con compressione Meshopt si trovano in `public/levelup/assets/lab/model/`. Il nuovo `auren-23.glb` deriva da `3D/Auren-Impulso-V3.glb` nell’archivio AUREN. La versione per il web usa la posa assemblata, 26.415 triangoli e le texture originali di marchio e firma. Pesa 170.032 byte. La sequenza esplosa rimane nel file sorgente. Per i materiali del flacone vedi `levelup-lab/auren.js`. LVX deriva dal modello DEFCON della raccolta SHOES COLLECTION ONE. L’iPhone 17 Pro Max Cosmic Orange di TechFreak usa licenza CC BY 4.0. I due file conservano il suffisso `-20.glb`. Crediti, collegamenti e interventi sono in `levelup-lab/credits.txt`, distribuito anche in `/levelup/lab/credits.txt`. Conservali quando aggiorni i file.
- Per sostituire un prodotto aggiorna `models` in `media.js` e le 24 viste WebP trasparenti a intervalli di 15° per la modalità senza WebGL. Le tre varianti di AUREN in `finishes` condividono il modello e usano viste distinte. Con iPhone e LVX si arriva a 120 immagini. L’asse verticale è Y. Il primo prodotto è anche il flacone del packaging, il secondo è il modello del carosello.
- Il rilascio dopo la rotazione aggiorna poster, shop e storia. La fotocamera porta ai tre formati. Il pulsante di download salva un PNG del poster a 1080 × 1350, dello shop con trasparenza a 1920 × 1500 oppure della storia a 1080 × 1920. La fragranza scelta per AUREN si ritrova anche nelle foto, nel montaggio e nel packaging.
- L’editor usa il modello e l’angolo scelti, con cinque movimenti definiti in `motion.jsx`. Trascina una clip o selezionala e usa le frecce. I cursori regolano ciascuna clip da 0,5 a 5 secondi e dal 60% al 200% di ingrandimento. Le anteprime orizzontale e verticale sono sincronizzate. Su un browser con WebGL 2 e WebCodecs compatibili puoi esportare un reel verticale senza audio a 720 × 1280 e 24 fps. Il browser genera il file localmente in MP4 con H.264 oppure, se disponibile, in WebM con VP9 o VP8. Puoi annullare il rendering. Se il risparmio dati impedisce il caricamento del 3D rimane disponibile la simulazione con le immagini.
- La confezione riprende le pieghe delle tavole di Packaging sketch, nel portfolio. `carton.js` descrive pannelli e cerniere, `box-view.js` modella i due lati del cartoncino e inserisce il profumo lungo l’asse della scatola prima della chiusura. I riflessi della lamina sono distinti da quelli della carta. La build verifica 1.001 posizioni, le connessioni e l’apertura durante il passaggio. Con WebGL 2 puoi ruotare l’astuccio durante la piega e ispezionare il retro. Su dispositivi privi di WebGL è disponibile una simulazione semplificata.
- Ambra, Iris e Bergamotto hanno illustrazioni e retro dedicati. I Code 128-B AUR01, AUR02 e AUR03 sono identificativi interni del campione grafico. Prima di stampare servono dati definitivi di prodotto e marchio, verifica dei testi, codici commerciali e approvazione cartotecnica della fustella.

### Menù, merch e richieste

- Il menù abbina ciascun piatto a una pagina di Memento Food. Per aggiornare il menù mantieni coerenti `menu` in `media.js`, la cattura mobile e il QR del relativo indirizzo `https://mementofood.vercel.app/#item/…`. Su mobile un tap sul telefono attiva la pagina del piatto. La X chiude la pagina incorporata. Nell’anteprima HTML locale il telefono mostra la cattura del piatto. Il tap e il QR aprono il sito, che richiede la connessione.
- I controlli del merch si trasferiscono al negozio dimostrativo. Il logo PNG, JPG, WebP o SVG fino a 5 MB viene elaborato nel browser e rimane nella pagina. Il carrello permette di provare taglia e quantità e di preparare una richiesta. Non acquisisce ordini o pagamenti.
- Il finale “Partiamo dalla tua idea” in `public/levelup/src/brief.js` usa quattro obiettivi e tre fasce indicative di investimento, più “Da definire”. I limiti di 1.500 e 5.000 euro sono parametri di esempio, da adattare all’offerta. La data di partenza e i riferimenti scelti, inclusi il sito esplorato e il carrello dimostrativo, entrano nel riepilogo. Le proposte non impegnano lo studio su un costo o una scadenza.
- WhatsApp ed email aprono bozze sui contatti di Start. Solo il visitatore decide se inviarle. Il sito non raccoglie le risposte in un database. Anche il collegamento a Start mantiene il riepilogo.
- “Salva PDF” apre la stampa del browser su una pagina A4. Per il lancio di un prodotto il riepilogo usa l’ultimo scatto del modello selezionato, se disponibile. Le immagini restano nel browser e non vengono allegate ai messaggi.
- Per la verifica su Vercel controlla le due lingue, lo scorrimento del carosello fino al secondo filmato, le demo a schermo intero e un QR per piatto. Gli incorporamenti dipendono dal servizio esterno e dalle impostazioni di riproduzione automatica del dispositivo.

## Portfolio · DEF17

- Le 73 schede hanno una Vision in italiano e inglese. La prima frase descrive il lavoro tecnico, la seconda il suo valore per il cliente. La build controlla il punto finale e la separazione con un solo `\n`.
- Le prime undici esperienze hanno tra sei e nove immagini ciascuna. In una scheda, `vision.index` indica la foto dietro il testo, `players[].posterIndex` seleziona il poster del player e `sharingIndex` controlla la foto di condivisione. Gli indici partono da zero. Con `vision.useWideCover` la Vision usa la copertina orizzontale per evitare scritte sovrapposte.
- I nomi cambiano senza modificare gli indirizzi delle schede esistenti. `pairNext` accosta le fotografie dello studio. `mobileWide` assegna due colonne anche su telefono alle schede Coricama Dark e HyperKnife Chaos.
- Nella galleria il lato della scheda intermedia a contatto con quella esterna rimane libero da ombre interne.

## Navigazione e interazioni · DEF16

- In Servizi i sei domini hanno altezza minima di una schermata stabile (`100svh`). La distanza interna tra titolo, immagine e indicatori resta indipendente da quella fra le sezioni. Su telefono i due titoli del catalogo sono sempre su due righe.
- Le misure dei titoli usano il font Inter del sito e tengono conto dello spazio necessario a dipingere anche l’ultima lettera. Il calcolo si aggiorna al caricamento del font e al cambio di larghezza.
- In Home la foto e il titolo condividono la stessa maschera. Sui telefoni il movimento viene calcolato una volta per fotogramma, con la stessa geometria di piega su WebKit e Chromium. Dopo il caricamento delle foto visibili, le altre due vengono preparate a bassa priorità se il risparmio dati è disattivato.
- Sui dispositivi touch la luce diffusa del bordo viene disegnata una volta per sagoma. Durante lo scorrimento variano la posizione della maschera e l’intensità.
- La X dei Servizi mantiene un tratto neutro, anche al focus. La X nel dettaglio Portfolio si trova sopra il titolo, sul margine destro del contenuto. Scorrendo resta sotto il marchio.
- Il passaggio luminoso di Ready to Start attraversa una griglia fissa. Il ciclo automatico dura 7,8 secondi inclusa la pausa. A riposo il puntatore e il focus da tastiera avviano un passaggio più rapido. L’effetto si ferma fuori campo e con la preferenza di movimento ridotto.

## Funzioni conservate dalla DEF15

- Durante lo swipe in Home, la parete di glifi conserva l’ultimo fotogramma. Il colore della foto, l’ombra e la luce seguono la stessa rotazione. Sui telefoni il bordo misura 1,12 px. Il focus raggiunge anche le righe adiacenti con circa un terzo dell’intensità.
- La prossimità del puntatore tiene conto delle card laterali. Le etichette della barra restano visibili e l’ultima voce è START in entrambe le lingue.
- Le distanze interne di Servizi usano `--catalogue-gap` per titoli, griglia e indicatori. Il popup divide l’altezza disponibile fra tre pannelli e quattro spazi uguali, oltre alle aree di sicurezza. Sui telefoni in orizzontale il testo si dispone su due colonne.
- Il bordo di Ready to Start usa lo shader della DEF13 a velocità ridotta. La freccia esterna a destra fa parte dello stesso link.
- Le variabili `--chevron-nav-size` e `--chevron-nav-gap` in `public/visuals.css` regolano le frecce. Lo spazio del selettore IT/EN dipende da `--memento-safe-top` in `public/site.css`.

## Avvio locale

Con Node.js 22.12 o successivo nella serie 22, oppure Node.js 24, esegui questi comandi dalla cartella che contiene `vercel.json`.

```sh
npm ci
npm run dev
```

Apri `http://localhost:5173/levelup/#lu-shorts`. Con `npm run build` il generatore aggiorna le pagine e controlla i riferimenti alle risorse. `npm run preview` serve la build. Su Vercel la directory di output è `dist/` (generata dalla build, non va modificata a mano).

Le destinazioni della navbar sono in `templates/home-config.mjs`, le cinque icone in `public/navigation/` e lo stile dei box in `public/visuals.css`.

## Contenuti

| Area | File e cartelle |
| --- | --- |
| Cookie, Privacy e Note legali | Testi e struttura in `templates/legal.mjs`, anagrafiche in `templates/dati-legali.json`, recapiti in `templates/start.json`, stile in `public/legal.css`. |
| Home e navigazione | Destinazioni in `templates/home-config.mjs`, fotografie in `public/assets/home/`, glifi e icone in `public/navigation/`. |
| Ready to Start | Fotografia e varianti responsive in `public/assets/ready/`, componente in `templates/ready-card.mjs`, bordo elettrico in `public/js/effects/ready-electric-shaders.mjs`. |
| Servizi | Catalogo in `public/services/src/content.js`. Ogni servizio o bundle ha una propria cartella in `public/services/assets/`, con le immagini delle schede, le miniature e le varianti per il carosello. |
| Portfolio | Griglia e popup in `public/projects/`. Ogni scheda ha un file in `dati/` e una cartella in `assets/` per copertine responsive, galleria e documenti. |
| LevelUp | Esperienze, confronti e percorsi in `public/levelup/src/content.js`. Le tre coppie di fotografie dei confronti sono in `public/levelup/assets/vision-creative22/`. Ogni coppia serve tutti i formati. |
| Start | Recapiti e FAQ in `templates/start.json`. Le immagini sono in `public/start/assets/contatti/`, `faq/` e `ingresso/`. |
| Studio 3D | Visore, modelli compressi e texture in `public/studio/app/`. |

Ogni servizio e ogni bundle ha una pagina indicizzabile in `/services/servizio/<id>/` e `/services/bundle/<id>/`, generata da `templates/service-page.mjs` con lo stesso contenuto del popup. Dal catalogo il clic normale apre ancora il popup, mentre il link diretto, la condivisione e i crawler ricevono la pagina completa. I dati strutturati schema.org sono in `templates/structured-data.mjs` e leggono recapiti e orari da `templates/start.json`.

La pagina `/legal` raccoglie le informative e i dati fiscali. I footer di Servizi, Portfolio, LevelUp, Start e 404 collegano le singole sezioni. La build genera anche i reindirizzamenti delle schede Servizi, così i collegamenti diretti continuano ad aprire il dettaglio corretto.

## Versione inglese (DEF2)

Il sito è bilingue: l'italiano resta la fonte, l'inglese vive sotto `/en/` con gli stessi file condivisi (immagini, script, stili).

- `node scripts/build.mjs` genera i dizionari, costruisce prima l'italiano e poi l'inglese (`public/en/`), quindi scrive la sitemap bilingue (con `hreflang` it/en/x-default), `robots.txt` e controlla le risorse.
- Le traduzioni stanno in `i18n/en/`:
  - `services.json`, `levelup.json`, `projects.json`: contenuti di catalogo, Level Up e schede Portfolio (chiave = testo italiano, valore = testo inglese; i titoli su più righe usano `\n`).
  - `ui.json`: testi dell'interfaccia usati dagli script (`t('…')`).
  - `pages.json`: testi fissi delle pagine (template, note legali, contatti).
  - `names.json`: nomi propri che restano uguali; `patterns.json`: etichette composte (es. "Apri progetto X").
- Non modificare a mano i file `strings-en.js`: sono generati da `scripts/i18n.mjs`.
- Se un testo italiano nuovo non ha traduzione, la build lo elenca alla fine ("Testi senza traduzione"): basta aggiungerlo al JSON giusto e rilanciare la build. La pagina inglese intanto mostra il testo italiano.
- Il selettore IT/EN si trova sotto il logo e conserva il progetto o il servizio aperto al cambio di lingua.

## Performance e mobile (DEF3, Sprint 2)

- Intro: le superfici partono da opacità 0,01 (non 0), così l'LCP non aspetta l'animazione.
- `scripts/module-preload.mjs`: la build aggiunge a ogni pagina i `<link rel="modulepreload">` di tutto il grafo degli import (in inglese anche i dizionari). `document-input.js` è in `defer`; il flag dell'intro è un piccolo script inline nell'`<head>`.
- Studio: foto-poster durante il caricamento. Su telefoni, dispositivi con poca memoria e risparmio dati il modello (circa 5 MB) parte solo con il pulsante "Esplora lo studio in 3D", e le texture arrivano nelle copie `surface-…-2048.webp` (circa 1 MB in tutto invece di 22 MB). Il preload del modello vale solo per desktop.
- Cache (`vercel.json`): un anno `immutable` per i file con hash nel nome (texture dello Studio, chunk, font); un giorno + stale-while-revalidate per `.glb`, `.gz`, `.bin`, `.wasm`, video, PDF e immagini.
- Font: `InterVariable-<hash>.woff2` è un subset (stessi caratteri e assi, solo le funzioni tipografiche usate): da 98 a 62 KB. Se cambiate font, rigenerate il nome con l'hash.
- Carosello Home e slider: subito solo la slide in primo piano; le vicine dopo il caricamento della pagina.
- Le etichette della barra sono sempre leggibili. Le frecce hanno un’area di tocco larga almeno 44 px.

## Sprint 3 (DEF4)

- **Indirizzi**: tutte le pagine finiscono con lo slash (`/portfolio/`, `/legal/`); `vercel.json` ha `trailingSlash: true` e i redirect permanenti dai vecchi indirizzi (`/projects`, `/memento`, `/portfolio/progetto/<id>`), anche per `/en/`.
- **Casi studio**: ogni progetto ha una pagina `/portfolio/<id>/` (e `/en/portfolio/<id>/`) generata da `templates/project-page.mjs`, con JSON-LD CreativeWork e breadcrumb. Testo e immagini vengono da `public/projects/dati/<id>.json`; per un racconto più lungo si possono aggiungere i campi facoltativi `need`, `work` e `delivered` (testo in italiano; la traduzione va in `i18n/en/projects.json`).
- **Immagini di condivisione**: JPEG 1200×630 in `public/assets/og/` per ogni pagina, servizio, bundle e progetto, con meta og/twitter da `templates/sharing.mjs`. Dopo aver cambiato copertine o titoli: `node scripts/og-sources.mjs > .build/og-sources.json && python3 scripts/og-images.py` (serve Python con Pillow).
- **Design token**: colori, font, angolo tagliato, curve, durate e scala z-index sono in `:root` di `public/site.css` (`--color-*`, `--font-sans`, `--radius-cut`, `--ease-out`, `--dur-*`, `--z-*`). I fogli delle singole sezioni usano alias di questi valori.
- **Un solo H1**: Legal, LevelUp e Start hanno un H1 con il testo una sola volta; le versioni a due righe per telefono sono copie decorative `aria-hidden`.
- **Nomi con hash**: `scripts/fingerprint.mjs` copia `public/` in `dist/` e rinomina ogni `.js/.mjs/.css` in `nome.<hash>.ext` aggiornando import, worker, `<script>` e `<link>`. Questi file hanno cache di un anno (`immutable`); le pagine HTML restano sempre fresche.
- **Sicurezza**: `vercel.json` imposta una Content-Security-Policy con `script-src` (solo file del sito, lo script inline dell'intro tramite hash e WebAssembly), `frame-ancestors 'self'`, `frame-src` limitato agli host usati (sito, *.vercel.app, Sketchfab, YouTube nocookie) e `Permissions-Policy`. Se cambi lo script inline nei template, la build si ferma e indica l'hash da aggiungere a `script-src`. Il visore 3D (`/projects/viewer/`) non ha `script-src` perché carica model-viewer da mementodev.vercel.app.
- La preferenza di movimento ridotto disattiva animazioni e transizioni automatiche.
- `npm run preview` serve `dist/` con gli stessi header di `vercel.json`, così CSP e cache si provano in locale.

## Sistema unico (DEF5)

- **Token** in `:root` di `public/site.css`: palette (`--color-*`, ogni colore piatto del sito è uno di questi), pesi e tracking (`--weight-*`, `--tracking-*`), dimensioni del testo di interfaccia (`--text-xs` … `--text-lg`), durate (`--dur-fast/base/slow`), curva `--ease-out` e livelli (`--z-*`). I colori dentro i gradienti dei materiali (vetro, metallo) restano scritti a mano.
- **Breakpoint**: definiti una volta come `@custom-media` in cima a `site.css` (`--phone`, `--small-phone`, `--desktop`, `--reduced-motion`, `--forced-colors`, `--fine-hover`, `--touch`, …) e usati come `@media (--phone)`. La build li espande in `dist/`. Gli script usano gli stessi valori da `public/js/media.mjs` (`matchMedia(MEDIA.phone)`).
- **Titoli di sezione**: classe `.mm-section-title` dentro `.mm-section-heading`, testo normale nel template (si traduce come gli altri testi). `public/js/section-title.mjs` lo dispone in maiuscolo sottile spaziato su tutta la larghezza e lo spezza su due righe sul telefono quando le lettere diventerebbero troppo piccole. Usato da Servizi, LevelUp e Contatti.
- **Componenti**: `.mm-button` (e `.mm-button.is-quiet`) per le call to action, `.mm-eyebrow` per le etichette sopra i titoli, `.skip-link` unico in `site.css`.
- Le schede statiche prendono colore sotto il puntatore e al centro della finestra touch. La classe `mm-true-colour` mantiene il colore originale.
- **Niente `<base href>`**: Servizi, Start e LevelUp sono scritti con indirizzi relativi alla loro cartella; la build li riscrive per intero (`scripts/absolute-urls.mjs`). Gli script di Servizi usano indirizzi completi (`/services/assets/…`).
- **Slot dei template**: `<!--nome-->` riempiti con `fill()` e inserimenti con `insert()` in `scripts/build-site.mjs`; se un template perde uno slot la build si ferma con il nome mancante.

## Palette ambra (DEF7)

- **Una sola rampa** in `public/site.css`: `--amber-50` … `--amber-950` (OKLCH, tinta 48–58°, croma massima; base `--amber-500 #ff8210`). Niente salmone (sotto 45°), niente giallo (sopra 62°), niente arancio spento.
- **Ruoli**: `--accent` (500, glow e VFX), `--accent-strong` (600), `--accent-text` (400, eyebrow e link), `--accent-hover` (300, unico hover), `--accent-active` (200, voce attiva), `--accent-quiet-bg`/`--accent-quiet-ink` (800/50, chip attivi), `--accent-focus` (400). Usa i ruoli, non i gradini.
- Gli effetti (edge glow, glyph, filamento Ready, shader) usano gli stessi valori della rampa; lo shader del Ready legge `--memento-orange`.
- Restano fuori: carta e inchiostro della FAQ di Start e i materiali delle scene dello Studio 3D.

## Sfondo · DEF12

- Il sito usa una sola combinazione di glifi su un'unica griglia, un solo canvas e un solo orologio. Il muro (`glyph-field.mjs`) è lo strato 0; i posti vuoti della stessa griglia appartengono a due strati più profondi (`STRATA` in `glyph-cells.mjs`: disegnati più piccoli e più tenui nella propria cella, nessuna sovrapposizione). Ogni glifo acceso, su qualsiasi strato, è una cella dello stesso campo: decodifica, colore, luce e dissolvenza hanno le stesse proprietà ovunque. `neon-depth.mjs` contiene solo le reazioni (hover irregolare, reazione a catena a click/tocco e impulsi, eco negli strati profondi, easter egg "memento"/5 tocchi) ed è eseguito nel tick del muro (`handle.tick`). Uguale su tutte le pagine, Home compresa; sfuma verso il contenuto con la maschera del margine; niente parallasse. Corretto in DEF12: in DEF10–11 il muro finiva per disegnare sul canvas degli strati, che lo cancellava a ogni frame (artefatti e scatti).
