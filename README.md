# Memento Navigation R35

Sito statico di mementostudio.it con una home a scorrimento verticale e cinque sezioni. La navbar apre Studio, Services, Projects, Level Up e Start. Il logotipo riporta alla home sulla sezione di provenienza.

## Avvio e pubblicazione

Estrai lo ZIP e usa come radice la cartella che contiene `vercel.json` e `package.json`. Vercel esegue `node scripts/build.mjs` e pubblica `public/`. Il pacchetto include le pagine generate, lo Studio compilato e le risorse locali.

Per lavorare in locale usa Node 22 o 24. `npm run dev` avvia il sito su `http://localhost:5173/`. `npm run build` rigenera le pagine dai template.

## Contenuti

| Area | Sorgenti |
| --- | --- |
| Home e navigazione | `templates/home-config.mjs`, `templates/navigation.mjs`, `templates/nav-icons.mjs` |
| Favicon e icone del dock | `public/favicon.svg`, `public/navigation/*-facet.webp` |
| Titoli e metadati | `templates/site.json` |
| Studio 3D | `public/studio/app/`, `templates/studio.html` |
| Servizi e bundle | `public/services/src/content.js` |
| Progetti e immagini | `public/projects/projects.json`, `public/projects/images.json` |
| Esperienze e confronti | `public/levelup/src/content.js` |
| Start, contatti e FAQ | `templates/start.json` |

## Navbar e layout

`public/site.css` definisce i margini responsive, `public/visuals.css` il dock e gli effetti condivisi. Il dock usa cinque icone sfaccettate con fondo trasparente. La sezione corrente mostra i riflessi ambra del disegno originale. La piastra misura 40 px su desktop e 38 px su telefono, con un’area interattiva rispettivamente di 46 e 44 px. Le estremità delle piastre satinate si allineano alle estremità del logotipo anche su telefono. Il blur usa cinque fasce progressive da 0,6 a 12 px. Il filo sul bordo destro indica la porzione di pagina percorsa.

## Slider e luce

Services, Projects e Level Up usano `public/js/slider.mjs` per trascinamento, touch, rotella orizzontale, tastiera e selezione. Il trascinamento segue il puntatore al ritmo del rendering. Al rilascio una molla raccorda posizione e velocità. La posa delle card in prospettiva è definita in `public/js/effects/deck-pose.mjs`. La home usa lo stesso stato di movimento per il suo slider verticale.

La faccia ritagliata e il bordo luminoso di una slide condividono la trasformazione e l’ordine di sovrapposizione della card. La faccia opaca copre i bordi posteriori e il bagliore si estende all’esterno del contorno. Durante il gesto la luce si attenua e riprende sulla posizione finale. In Level Up il player carica la demo selezionata quando lo slider si ferma. Il comando di apertura esplicito la carica subito.

| File in `public/js/effects/` | Funzione |
| --- | --- |
| `edge-light.mjs` | Disegna il filo e l’alone sul contorno locale della card |
| `type-light.mjs` | Misura le parole e dosa l’ambra in funzione della distanza del cursore |
| `surface-targets.mjs` | Tiene traccia di superfici e titoli visibili e del ritaglio della faccia |
| `surfaces.mjs` | Coordina puntatore, focus da tastiera, area centrale su touch e finestre di dialogo |
| `glyph-tile.mjs`, `glyph-cells.mjs` | Definiscono la griglia di lettere condivisa |
| `glyph-field.mjs`, `glyph-surfaces.mjs` | Animano i margini e le scie sulle superfici |
| `surface-intro.mjs` | Rivela le superfici all’apertura della pagina |

`templates/facet-texture.mjs` genera la trama dei titoli. `INTRO` in `scripts/build.mjs` controlla il reveal iniziale. Con la preferenza di movimento ridotto la parete resta statica e gli slider passano direttamente alla selezione.

Su touch la fascia centrale illumina i contorni delle card da entrambi i lati con un unico tratto sottile e accompagna anche i titoli. Un tap genera una piccola onda tra i glifi e un riflesso sul bordo della tab toccata. I tap ravvicinati mantengono il feedback immediato, con un massimo di tre fronti manuali ancora in propagazione.

## Dettagli dei servizi

Il catalogo dispone quattro servizi per riga su desktop, tre su tablet e due su telefono. Ogni servizio e bundle apre un dialogo sopra il catalogo. «Cosa facciamo?» presenta il servizio, «Cosa ottieni?» mostra le consegne o i componenti del bundle e «Ready to start?» porta a Start. La X, Esc o un clic sullo sfondo e sui contenuti di lettura chiudono il dettaglio. I percorsi `#servizio/` e `#bundle/` mantengono link diretti e cronologia.

La card finale e i richiami su Servizi, Projects e Level Up usano lo stesso componente in `public/js/ready-card.mjs` e le tre risoluzioni dello sparkle in `public/ready-to-start/`.

## Studio 3D

La pagina Studio monta direttamente la V6 Clean fornita, con le viste Esterno e Interno. Rotella, pinch e tastiera controllano lo zoom. L’HTML di ingresso è in `templates/studio.html`. Moduli, worker, WebAssembly, modelli e licenze originali sono in `public/studio/app/`. Il build principale integra questa distribuzione precompilata nella navigazione del sito.
