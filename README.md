# Memento Design Studio · R55

La Home usa cinque composizioni in ossidiana e ambra, con un’inquadratura dedicata ai dispositivi verticali. Il fondo comune è carbone `#090909`. Il Portfolio è predisposto per la prossima selezione.

## Avvio e deploy

1. Estrai lo ZIP. Apri la directory che contiene questo file e `vercel.json`.
2. Con Node.js 22 o 24 esegui `npm run dev`. Il sito risponde su `http://localhost:5173/`.
3. Esegui `npm run build` dopo aver modificato testi, immagini o dati fiscali. `npm run preview` serve il risultato. La configurazione Vercel esegue la stessa build e distribuisce `public/`.

## Prima della pubblicazione

- I dati fiscali e le informative di Servizi sono in `templates/services-legal.mjs`. La Home e le altre pagine usano ancora la configurazione R48 in `templates/dati-legali.json`. Gli adempimenti per il sito pubblico sono in [DATI_LEGALI.md](DATI_LEGALI.md).
- Le composizioni dei sei bundle provengono dagli ID dei servizi collegati nel catalogo. Aggiorna questi riferimenti quando cambia l’offerta commerciale.

## Contenuti e componenti

| Area | Dove intervenire |
| --- | --- |
| Navigazione e caroselli | `templates/home-config.mjs`, `public/js/slider.mjs`, `public/js/effects/deck-pose.mjs` e `public/visuals.css`. I gesti del trackpad della Home sono in `public/js/home-wheel.mjs`, l’hover arancione e le onde ambientali e al tocco in `public/js/effects/home-glyph-motion.mjs`. I tracciati Inter dei titoli sono in `templates/home-type.mjs`. |
| Icone Home | I cinque master in `sources/home/` condividono il set fotografico e usano i tracciati M, E, N, T e O. Le WebP orizzontali e verticali sono già in `public/assets/home-r55/`. Per riesportarle dopo una modifica ai master, esegui `node scripts/render-home.mjs` con Inkscape e ImageMagick 7. |
| Servizi | `public/services/src/content.js` raccoglie le 46 voci, le consegne, gli inviti al contatto e le inclusioni dei 6 bundle. |
| Portfolio | La pagina temporanea è in `templates/projects.html` e lo stile in `public/portfolio.css`. Le schede e i media verranno reintegrati nella fase dedicata. |
| LevelUp e Start | Le immagini responsive sono nelle rispettive directory `assets/r48/`. I confronti di LevelUp usano due immagini registrate, in rapporto 21:9. I recapiti di Start sono in `templates/start.json`. |
| Studio3D | La build V7 e le licenze sono in `public/studio/app/`. I controlli di locomozione sono in `public/studio/joystick.mjs`. In vista interna usa la levetta per spostarti e trascina la stanza per guardarti intorno. |

Il Portfolio è accessibile da `/portfolio`. I vecchi percorsi di dettaglio `/projects/progetto/…` e `/portfolio/progetto/…` riportano alla pagina temporanea. Le demo accessibili da LevelUp appartengono alla rispettiva sezione.
