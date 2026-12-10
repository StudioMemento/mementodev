# Memento Design Studio · R53

Sito statico completo per mementostudio.it. La R53 aggiorna la Home della R52. Le cinque tab usano composizioni in ossidiana e ambra. I frammenti riprendono i tracciati del logotipo e i titoli HTML condividono la stessa dimensione per viewport. Il fondo #090909 usa onde lente di glifi e porta la luce del click o del tap attraverso la scena.


## Avvio e deploy

1. Estrai lo ZIP. Apri la directory che contiene questo file e `vercel.json`.
2. Con Node.js 22 o 24 esegui `npm run dev`. Il sito risponde su `http://localhost:5173/`.
3. Esegui `npm run build` dopo aver modificato testi, immagini o dati fiscali. `npm run preview` serve il risultato. La configurazione Vercel esegue la stessa build e distribuisce `public/`.

## Prima della pubblicazione

- I dati fiscali e le informative di Servizi sono in `templates/services-legal.mjs`. La Home e le altre pagine usano ancora la configurazione R48 in `templates/dati-legali.json`. Gli adempimenti per il sito pubblico sono in [DATI_LEGALI.md](DATI_LEGALI.md).
- Otto cinematiche hanno il collegamento esterno già presente nella R47. Per HyperKnife Aurora, HyperKnife Cloudy, HyperKnife Studio e Motion Logo aggiungi il campo `filmLink` con l’URL definitivo nella rispettiva scheda di `public/projects/projects.json`. Le quattro schede presentano già i materiali disponibili.
- Le composizioni dei sei bundle provengono dagli ID dei servizi collegati nel catalogo. Aggiorna questi riferimenti quando cambia l’offerta commerciale.

## Contenuti e componenti

| Area | Dove intervenire |
| --- | --- |
| Navigazione e caroselli | `templates/home-config.mjs`, `public/js/slider.mjs`, `public/js/effects/deck-pose.mjs` e `public/visuals.css`. I gesti del trackpad della Home sono in `public/js/home-wheel.mjs`, le onde in `public/js/effects/home-glyph-motion.mjs`. |
| Icone Home | Le immagini WebP e i livelli di luce sono in `public/assets/home-r53/`. I cinque master SVG modificabili in `sources/home-r53/` incorporano la base fotografica e i frammenti vettoriali M, E, N, T e O. Lo sfondo usa gli stessi tracciati in `templates/glyphs.svg`. |
| Servizi | `public/services/src/content.js` raccoglie le 46 voci, le consegne, gli inviti al contatto e le inclusioni dei 6 bundle. |
| Portfolio | `public/projects/projects.json` raccoglie i 72 lavori. `public/projects/images.json` contiene dimensioni e varianti. La build genera un indice leggero e un file per ciascun progetto in `public/projects/dati/`. |
| LevelUp e Start | Le immagini responsive sono nelle rispettive directory `assets/r48/`. I confronti di LevelUp usano due immagini registrate, in rapporto 21:9. I recapiti di Start sono in `templates/start.json`. |
| Studio3D | La build V7 e le licenze sono in `public/studio/app/`. I controlli di locomozione sono in `public/studio/joystick.mjs`. In vista interna usa la levetta per spostarti e trascina la stanza per guardarti intorno. |

Il Portfolio si apre su `/portfolio`. I vecchi indirizzi `/projects/`, i link con `#progetto/` e i preferiti della Home continuano a portare al contenuto corretto. I film si aprono sulla piattaforma esterna. PDF, modelli e demo interattive si avviano su richiesta.
