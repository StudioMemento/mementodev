# Memento Design Studio · DEF49

Il progetto contiene il sito completo per Vercel. Usa Node 24 oppure Node 22 da 22.12. Esegui `npm ci --include=dev`, `npm run build` e `npm run preview`. La cartella pubblicata è `dist/`. La configurazione è in `vercel.json`.

Dopo aver estratto DEF49, seleziona la cartella che contiene `package.json` e `vercel.json` come radice del progetto. Tutti i sorgenti e le risorse sono inclusi nello ZIP. Il comando di build crea `dist/` direttamente su Vercel.

## Home

La home apre Studio. Un collegamento a `/#levelup` posiziona la scena sul diamante, mentre `/levelup/` apre direttamente la pagina. La stessa distinzione vale per `studio`, `services`, `portfolio` e `start`, anche sotto `/en/`.

- Rotellina, scorrimento verticale sul trackpad, trascinamento e frecce su e giù cambiano sezione. La sequenza si chiude tra Start e Studio.
- La barra seleziona la scena. Il titolo, il modello o un secondo tocco sull'icona accesa aprono la pagina. I tasti da 1 a 5 permettono la selezione diretta. Invio apre la pagina dalla scena, R avvia o interrompe un giro delle cinque sezioni.
- Le sagome in `public/js/seta-forms.mjs` pilotano sia il volume a schermo intero sia le lenti delle icone. La build rigenera tutte le mappe con `scripts/dock-glass.mjs`.
- In `public/js/seta-scene.mjs` risiedono la luce, i filamenti, il disegno dei titoli e le transizioni. WebGL 2 disegna in tempo reale la superficie tridimensionale. In assenza di accelerazione il percorso Canvas calcola la stessa geometria. La preferenza di movimento ridotto mostra le scene ferme e cambia subito la selezione.
- `public/js/home.mjs` collega i gesti, la cronologia e le destinazioni della pagina. Il controllo finale verifica i cinque collegamenti di entrambe le lingue. La tipografia segue `--content-width`, mentre firma e barra condividono `--mm-rail`.

## Studio 3D · DEF49

Questa versione completa di mementodev include le modifiche a Studio della revisione 49.1. La build legge i file direttamente da `templates/`, `public/`, `scripts/` e `i18n/`. Il log termina con `Memento DEF49`.

- Su `/studio/` e `/en/studio/`, Interno, Esterno e Azione condividono la stessa riga. L’audio è accanto a IT ed EN.
- In vista interna la camera può attraversare gli arredi. Le pareti e la vetrata delimitano lo spazio di movimento.
- Su mobile la vista esterna permette di variare il FOV da 20° a 48°. Il valore resta impostato al cambio di vista. Tocca di nuovo Esterno per tornare a 32°.
- Il modulo `public/studio/v30/studio-camera.mjs` associa i cartelloni agli otto progetti del portfolio. La build controlla i collegamenti in entrambe le lingue.


Le pagine `/studio/` e `/en/studio/` usano la scena V30, la città, gli avatar di Nuru e Gian, il pannello Azioni e l’audio locale. Il template è in `templates/studio.html` e i file del visore sono in `public/studio/v30/`. Il modulo `studio-stream.mjs` controlla la lunghezza dei modelli GLB sia compressi sia decompressi. Aggiorna entrambe le misure se cambi i modelli.

## LevelUp · DEF47

Apri `/levelup/` oppure `/en/levelup/`. La sequenza e i titoli sono in `templates/levelup.html`. I testi provengono da `public/levelup/src/content.js`, `public/levelup/src/strings-en.js` e `i18n/en/pages.json`. Modifica i componenti React in `levelup-lab/`. A ogni build `scripts/levelup-lab.mjs` rigenera i moduli in `public/levelup/lab/` e il foglio `public/levelup/lab.css`.

### Contenuti e interazioni

- Su touch, Reel, Servizi e Portfolio usano un binario orizzontale a schede di larghezza fissa. Il gesto verticale resta alla pagina. La selezione cambia alla fine dello spostamento. Su desktop resta la prospettiva a ventaglio.
- Nell’area Reel ogni video mobile rimane nella propria scheda. Solo il video centrale è in riproduzione. Il video precedente conserva l’ultimo fotogramma in pausa per consentire di tornare indietro. Le sorgenti vengono scaricate dalla memoria dopo quattro secondi fuori vista.
- Le otto sezioni riservano il proprio ingombro nel documento e montano i controlli reali avvicinandosi allo schermo. Il visore, il montaggio, il packaging e il telefono del menù si preparano poco prima di entrare in vista. Il risparmio dati riduce l’anticipo. Una linea sottile indica le attese più lunghe.
- I tasti selezionati usano lo stesso bordo e gli stessi riflessi della barra di navigazione. Le variabili condivise sono in `public/visuals.css`. Le dimensioni dell’isola di modifica clip e dei cinque pulsanti sono definite insieme in `levelup-lab/levelup46.css`.
- I dieci titoli si adattano alla larghezza di “Cosa ti rende speciale?” con lo stesso carattere Inter. Su telefono ogni titolo è diviso in due righe. La prima galleria mostra cinque schede su desktop e tre sui dispositivi touch. Le nuove icone in vetro della barra e la scritta “Ready to start?” sono condivise con il resto del sito.
- Su touch, `public/levelup/src/focus.js` attiva i riflessi al centro del viewport. Lo scorrimento mantiene il controllo della pagina. Questa luce non sposta il focus della tastiera e non seleziona mai una risposta. La sfocatura progressiva usa cinque maschere per bordo, con campionamento esteso oltre la zona visibile. La diffusione dietro le didascalie varia con la posizione delle schede.
- “Ogni reel, una storia!” riproduce in linea il video centrale in loop, con audio inizialmente disattivato. I quattro pulsanti sotto il video permettono di passare al reel precedente, cambiare lo stato di riproduzione, regolare l’audio e passare al successivo. Il comando audio conserva la pausa. Puoi anche toccare il video o scorrere lateralmente. Durante lo swipe il video rimane sulla sua scheda fino a fine corsa. Sul telefono lo slider occupa tutta la finestra e mostra le anteprime ai lati. Il video centrale in 9∶16 riempie la larghezza fra i margini in verticale. In orizzontale si adatta all’altezza fra logo e navigazione. Se il browser blocca l’avvio automatico compare Play. Uscendo dalla sezione o nascondendo la scheda la riproduzione si ferma.
- Le copertine sono in `public/levelup/assets/lab/reels/CHIAVE-39.webp`. Lo stesso percorso ospita `CHIAVE-40.mp4` (H.264, 720 × 1280, 30 fps, audio AAC, avvio rapido). Per sostituire un montaggio usa un nuovo nome versionato e aggiorna `levelup-lab/media.js`. La build controlla video e copertine.
- I montaggi locali scelti, in ordine, sono `PHONK-Glitch-B.mp4`, `Memento-Knives-Cinema.mp4`, `Memento-Food-25s-E.mp4`, `ViaRoma-V5-Light.mp4` e `Memento-IG-25s-B.mp4`. La corrispondenza fotogramma per fotogramma con gli Short pubblicati resta da verificare.
- Il player e la barra delle esperienze occupano insieme 80 svh. La sfocatura si applica alla copertina e scompare avviando la demo. Solo l’icona selezionata è a colori. Le otto esperienze usano icone in vetro WebP in `public/levelup/assets/icons/` e cinque proporzioni di copertina per ogni progetto in `preview/`. Le demo esterne richiedono una connessione.

### Modelli 360° · DEF47

Il configuratore usa la larghezza utile della pagina e riserva lo spazio dei comandi. La camera prospettica guarda il centro del prodotto da 15° sopra l’orizzontale, a una distanza pari a 4,8 volte la sua dimensione maggiore. Il riflesso si calcola separatamente. Il diametro di riferimento, il centro e i limiti della scritta dipendono solo dallo spazio disponibile. La scala di ogni modello rimane uniforme durante tutto il giro. La build misura i vertici in `scripts/measure-products.mjs` e verifica il contatto col piano, l’ingombro in rotazione e la coerenza delle inquadrature.

In `levelup-lab/reflection.js` il piano è trasparente. Il riflesso mantiene la sagoma del prodotto e sfuma fino a diventare trasparente prima dei comandi. In `levelup-lab/backdrop.js` si misurano i contorni dell’intera parola. Tutte le scritte partono dallo stesso margine superiore e occupano la larghezza disponibile mantenendo le proporzioni di Inter. La parte inferiore della scritta viene specchiata nello stesso canvas lungo la linea di base, anche quando i glifi arrotondati la oltrepassano leggermente. Le 600 viste di riserva usano la stessa proiezione con un’ombra semplificata. Se modifichi una geometria o una finitura aggiorna anche le 24 viste WebP della variante.

Le icone mostrano OFF, 918S, 17PRO, RTX30 e TRX40. Sui telefoni in orizzontale, i comandi occupano una sola riga sopra la navigazione. Ogni prodotto conserva finitura e angolo. Trascina orizzontalmente oppure usa le frecce della tastiera sull’oggetto. La fotocamera applica il prodotto isolato ai tre formati della campagna. Le due istanze di 17PRO condividono mesh e materiali. Nella vista iniziale il telefono verticale mostra il display sulla sinistra. Dietro, il secondo è appoggiato sul lato lungo con le fotocamere a destra. Dopo mezzo giro i ruoli si invertono. Il montaggio video WebGL conserva l’iPhone singolo e le sue riprese prospettiche. La RTX poggia sulla punta della staffa e sullo spigolo opposto della scocca. Entrambe le composizioni sono definite in `levelup-lab/composition.js`.

| Prodotto | Triangoli | File GLB | GLB con texture della prima finitura |
| --- | ---: | ---: | ---: |
| OFF con scatola | 27.271 | 304.180 B | 815.632 B |
| 17PRO · iPhone 17 Pro Max | 30.155 per istanza | 743.404 B | 888.776 B |
| Porsche 918 Spyder | 84.341 | 1.022.384 B | 1.022.384 B |
| ROG Strix RTX 3090 | 64.556 | 431.612 B | 431.612 B |
| Gigabyte TRX40 Aorus Xtreme | 48.352 | 1.034.468 B | 1.034.468 B |

La Strix nera è un adattamento della mesh 3090 White Edition di Marcseus già presente nel progetto. La piastra ha una nuova triangolazione. Le alette interne sono semplificate, i tre mozzi sono neri con lo stemma in grafite e il logo ROG posteriore ha la propria mappa emissiva sfumata. La staffa posteriore della Strix è in metallo satinato, i connettori di alimentazione superiori sono in plastica grigia e il pettine PCIe è dorato. La feritoia posteriore sopra il logo è nera. Per la Strix e la TRX40, il codice in `levelup-lab/hardware.js` applica le cinque varianti RGB soltanto alle zone illuminate.

I pesi escludono codice del visore, elementi comuni e immagini di attesa. I cinque GLB usano Meshopt. Il browser richiede le texture di OFF e il display di iPhone da WebP separati. I materiali della carrozzeria e le luci RGB vengono configurati a runtime. Per i modelli adattati da terzi si vedano gli autori, i collegamenti alle opere e le condizioni di licenza in `levelup-lab/credits.txt`, pubblicato anche in `/levelup/lab/credits.txt`.

### Carico del visore

Il configuratore scarica il prodotto selezionato. Al primo cambio la vista precedente rimane visibile durante il caricamento. I file GLB richiesti restano disponibili come dati compressi per il riuso. Dopo il cambio, il visore mantiene una scena 3D sui telefoni e sui dispositivi che segnalano fino a 4 GB di RAM. Sugli altri dispositivi può conservare anche la scena precedente. Senza WebGL o con risparmio dati sono disponibili 24 viste WebP per variante.

Le sezioni interattive si attivano quando rallenta lo scorrimento. Se una nuova sezione 3D si attiva, quella uscita dallo schermo libera il contesto grafico. Altrimenti la pausa consente di tornare indietro entro 2,4 secondi su mobile e 5 su desktop. Il montaggio limita la risoluzione delle anteprime e aspetta che la GPU completi un fotogramma prima di accodare il successivo. Il filmato esportato resta 720 × 1280 a 24 fotogrammi al secondo.

| Ingresso nel 360 con OFF | DEF35 | DEF36 |
| --- | ---: | ---: |
| Modelli GLB trasferiti | 5 | 1 |
| Byte dei soli GLB | 3.517.968 | 304.180 |
| Programmi WebGL creati | 40 | 4 |
| Chiamate di disegno WebGL | 159 | 7 |

Prova locale su Chromium con SwiftShader a 390 × 844 e 1280 × 840. Apertura diretta di LevelUp con cache vuota, ingresso nel configuratore e attesa di 9 secondi senza cambiare selezione. Le misure usano Resource Timing per i GLB e contatori sulle chiamate WebGL a createProgram, drawArrays e drawElements. Il risparmio del 91,4% riguarda i soli GLB durante questa prova. Il peso di tutta la pagina e la fluidità su un dispositivo fisico dipendono anche dalle altre risorse, dalla connessione e dal display.

Il file lossless `studio-light-36.webp` (101.026 byte) contiene la mappa di riflessione già calcolata in formato CubeUV. Le due metà codificano separatamente i byte alti e bassi dei colori HDR. Conservare il file originale se si ottimizzano le immagini. Se la decodifica fallisce, il visore rigenera la mappa dalle luci descritte in `levelup-lab/turntable.js`. Le miniature della grafica, il primo motivo e la grana del merch sono precalcolati. L’adattamento al rapporto del logo caricato avviene nel browser.

### Configuratore, montaggio e scatola

- L’interno della linguetta OFF viene chiuso al caricamento con 55 triangoli indicizzati che riusano il bordo. La suola di OFF è bianca per White · Decal e Oltremare, nera per Ossidiana e Menta, beige per Mandarino. Le cinque finiture del 17PRO sono Arancione cosmico, Argento, Blu profondo, Black e Gun Metal. Ogni finitura ha il proprio sfondo astratto coordinato allo chassis. La 918 usa cromo liquido, rubino candy, aurora bicolore, perla champagne e smeraldo dorato. In `levelup-lab/paint.js` ogni vernice combina pigmento, riflesso radente, grana metallica e trasparente. Le 25 varianti hanno 24 viste WebP ciascuna per i dispositivi senza WebGL. I modelli, gli atlanti OFF e il cartone sono in `public/levelup/assets/lab/model/`. Le attribuzioni sono in `levelup-lab/credits.txt`.
- La scatola usa un motivo di punti, diagonali e croci. Il carattere è Inter come sul fondale OFF. Il marchio Memento mantiene le sue proporzioni. Nel packaging il pulsante con le scintille genera nuove stampe combinando sei motivi, tredici palette e variazioni parametriche in `levelup-lab/print.js`. Cambiano insieme la fustella e le facce della scatola. La forma, l’apertura, la rotazione e la finitura della scarpa rimangono invariate. La personalizzazione riguarda solo il packaging. La mappatura include la fascia nascosta dal coperchio. Le varianti colorano le facce e le relative patelle, lasciando il solo timbro nero all’interno.
- Durante la rotazione il visore tiene in coda solo l’angolo più recente. Al rilascio, poster, negozio e storia ricevono la vista più vicina fra le 24 disponibili. Con WebGL attivo la fotocamera crea in modo asincrono lo scatto dell’angolo preciso. Senza WebGL rimane disponibile la vista più vicina. Seleziona un’inquadratura nel negozio per applicarla ai tre formati.
- `levelup-lab/scene.js` definisce dodici riprese. La sequenza iniziale ha cinque clip da due secondi. I campi larghi e le miniature usano la sagoma proiettata in prospettiva. Le miniature si adattano alle proporzioni della singola clip. Le macro seguono dettagli distinti per prodotto e possono tagliare intenzionalmente i bordi. Sul telefono si vede solo l’anteprima verticale. In modalità risparmio dati o senza WebGL le viste WebP approssimano il movimento.
- Tocca una clip per mettere in pausa e attivare i comandi sotto la timeline. Le icone diventano bianche e lo sparkle si illumina di ambra. Un tocco esterno o il tasto Esc riporta i comandi al grigio, conservando il montaggio e il fotogramma corrente. Le due maniglie regolano la durata da 0,75 a 4,5 secondi, le frecce spostano la clip, la scintilla cambia la ripresa e il cestino la elimina. Su tastiera usa i tasti freccia e Canc. Il pulsante “+” aggiunge una ripresa. Mescola rispetta il numero di clip e la durata di ciascuna. L’esportazione locale richiede WebGL 2 e WebCodecs. Il video è verticale e senza audio, a 720 × 1280 e 24 fps, in MP4 o WebM secondo il browser.
- In “Crea il tuo pack!” la camera si avvicina al paio di scarpe a scatola aperta. La scala dipende dalla fase di piega, dall’inclinazione e dalle dimensioni dello schermo. Il calcolo in `levelup-lab/carton.js` riserva spazio per una rotazione completa a ogni inclinazione. Il centro della base resta fisso durante la rotazione orizzontale. Trascina orizzontalmente la fustella per vedere l’altro lato. Il packaging usa la variante di OFF selezionata nel 360. Le isole del pack e del montaggio usano la larghezza della barra di navigazione definita da `--mm-rail`. Su telefono in orizzontale i cinque pulsanti del pack si dispongono in una sola riga. Tre pulsanti portano alla fustella, alla scatola aperta con le due scarpe e alla confezione chiusa. La timeline è sopra i tre pulsanti. Il cursore segue il montaggio reale e si ferma al 74,5% per la scatola aperta. Il supporto compare in dissolvenza nella posizione finale. Le scarpe scendono leggermente e diventano visibili dopo il supporto. L’esterno usa una grafica continua su tutti i 19 pannelli, incluse le patelle nascoste. Il verso è kraft con la sola icona Memento in nero sul coperchio. La simulazione delle abbondanze in `levelup-lab/print-sheet.js` è riferita alle unità del modello. Per la stampa serve una fustella esecutiva con misure e tolleranze del fornitore. Le scarpe sono speculari e disposte in versi opposti in due incavi. A scatola aperta e chiusa il trascinamento orizzontale ruota il prodotto intorno alla verticale del centro della base. Trascina sul modello con il mouse o con un dito per inclinarlo in verticale o combinare gli assi in diagonale. Le aree libere ai lati consentono lo scorrimento della pagina. Il pulsante di ripristino a destra delle scintille, il doppio clic e il tasto Home ricentrano la vista conservando grafica e apertura. Se il browser non supporta WebGL viene usato un disegno Canvas con lo stesso movimento e una vista della variante scelta.
- La build controlla i 19 pannelli in 1.001 posizioni. `scripts/check-insert.mjs` legge il GLB e verifica i contorni di entrambe le scarpe rispetto ai due incavi, lo spazio sotto il coperchio e l’ordine delle fasi. Le misure e l’etichetta sono dimostrative.

### Merch, layout, menù e richieste

- Il libro e il telefono usano tutti i 72 prodotti delle 8 categorie in `public/levelup/food/catalog.json`. Dolci, birre, vini e amari hanno sei prodotti a sinistra e una foto di categoria a destra. Le 16 pagine in cartoncino nero opaco si sfogliano a coppie su desktop e singolarmente su mobile, dove il formato è verticale. Le foto occupano la pagina e sfumano sotto il logo. I nomi usano Inter. Gli ingredienti comuni a tutti i panini sono indicati in fondo a ciascuna pagina della categoria. Ogni piatto conserva la lista completa per i lettori di schermo e nel menù digitale. Le icone sotto il libro cambiano categoria. Le frecce e il trascinamento cambiano pagina. Sul telefono il piatto si apre composto. Per vedere gli ingredienti separati si tocca la miniatura centrale o si scorre in alto. Il QR apre Memento Food.
- Colore, grafica e finitura hanno otto opzioni ciascuno. Su telefono si apre una sola palette alla volta. I tre comandi mostrano sempre i valori selezionati. La personalizzazione passa anche a Responsive Layout. I tre comandi di confronto sono nella prima riga, i cinque formati nella seconda. Il browser elabora localmente loghi fino a 5 MB in PNG, JPG, WebP, AVIF o SVG. Gli SVG sono rasterizzati per la stampa. Le aree esterne trasparenti sono rifilate, conservando il rapporto tra larghezza e altezza del disegno. La X rimuove il logo e ripristina il marchio Memento mantenendo le scelte di stile. Il carrello del merch serve a preparare una richiesta e non acquisisce ordini o pagamenti.
- Le tre domande sono facoltative. Le grafiche Orb, Threads e Silk di React Bits sono in `public/levelup/assets/brief/`. Le trame si muovono a riposo. Alla selezione, il movimento si accentua, la scheda si illumina e accanto alla risposta compare una spunta. Tocca nuovamente per deselezionarla. Le trame restano ferme con movimento ridotto. La bozza conserva le note personali mentre cambiano le opzioni. Copia trasferisce il messaggio negli appunti. Azzera ripristina il testo iniziale e cancella le risposte, i riferimenti e le note personali. L’invio va confermato nel programma di posta o in WhatsApp.
- Il banner condiviso “Ready to start?” usa tre risoluzioni della nuova immagine `ignition` in `public/assets/ready/`.

## Portfolio · DEF38

- La pagina si apre con “Ecco alcuni progetti!”. Le copertine mostrano il nome. I domini compaiono sotto il titolo del progetto e restano disponibili per filtrare il catalogo.
- Il nome e i domini precedono un player per ogni elemento di `players`. Ogni riquadro ha i suoi comandi. I siti e i filmati partono su richiesta. I PDF mostrano subito la copertina, con il collegamento al documento originale nella barra.
- `public/projects/paper.js` usa le immagini WebP di `players[].pages` in ordine di lettura. Per un nuovo documento esportare ogni pagina e la relativa anteprima, indicando URL e dimensioni nel JSON. La copertina resta a destra, il retro a sinistra. Si sfoglia con le frecce, toccando il foglio o scorrendo in orizzontale. Con lo zoom attivo si può trascinare la pagina. La preferenza per il movimento ridotto disattiva la rotazione.
- La scheda VISION chiude ogni progetto con la scritta grande quanto il margine interno e con spazio per la X.

- Portfolio Hero V2 aggiorna 52 WebP per 23 progetti. I percorsi delle immagini aggiornate usano il parametro `v=30` per rinnovare la cache in entrambe le lingue. Le gallerie e le altre 50 copertine restano invariate.

- Le 73 schede hanno una Vision in italiano e inglese. La prima frase descrive il lavoro tecnico, la seconda il suo valore per il cliente. La build controlla il punto finale e la separazione con un solo `\n`.
- Le prime undici esperienze hanno tra sei e nove immagini ciascuna. In una scheda, `vision.index` indica la foto dietro il testo, `players[].posterIndex` seleziona il poster del player e `sharingIndex` controlla la foto di condivisione. Gli indici partono da zero. Con `vision.useWideCover` la Vision usa la copertina orizzontale per evitare scritte sovrapposte.
- I nomi cambiano senza modificare gli indirizzi delle schede esistenti. `pairNext` accosta le fotografie dello studio. `mobileWide` assegna due colonne anche su telefono alle schede Coricama Dark e HyperKnife Chaos.
- Nella galleria il lato della scheda intermedia a contatto con quella esterna rimane libero da ombre interne.

## Navigazione e interazioni

- La barra riprende le cinque sagome della home in vetro, con la sezione attiva illuminata in ambra. Firma e barra condividono gli allineamenti orizzontali.
- In Start, “Siamo qui!” conserva la foto della vetrina e il collegamento alla sede. Otto checkpoint portano da Piazza Trento 12 a Maniago, Pordenone, Friuli Venezia Giulia, Italia, Europa, Terra e Via Lattea. Il globo è centrato sulle coordinate 46.1728195, 12.7091736. La galassia è illustrativa. I centri vicini sono posizionati in coordinate della tavola. Il perimetro di Piazza Trento segue i tracciati delle vie. La “i” conserva l’accesso alle attribuzioni dopo la comparsa iniziale. I crediti sono in `public/start/assets/atlante/credits.txt`. Lo slider supporta tocco, tastiera e trascinamento.
- Su Start le dodici domande sono organizzate in tre schede illustrate. Il file `templates/start.json` alimenta anche i dati strutturati. Le traduzioni sono in `i18n/en/pages.json`.
- La scheda finale “Ready to start?” di Servizi, Portfolio e LevelUp è generata da `templates/ready-card.mjs`. Le pagine condividono la misura dei titoli in `public/js/chapter-titles.mjs`.
- “Più servizi insieme, una soluzione più efficace.” introduce i sei bundle. Ogni anteprima usa le due righe di `caption` in `public/services/src/content.js` e la descrizione completa resta nel dettaglio. Aprendo ciascun dettaglio si leggono i servizi inclusi e le note sotto “Cosa ottieni?”. I nomi nel catalogo hanno una sfocatura locale dietro al testo.

- In Servizi i sei domini hanno altezza minima di una schermata stabile (`100svh`). La distanza interna tra titolo, immagine e indicatori resta indipendente da quella fra le sezioni. Su telefono i due titoli del catalogo sono sempre su due righe.
- Le misure dei titoli usano il font Inter del sito e tengono conto dello spazio necessario a dipingere anche l’ultima lettera. Il calcolo si aggiorna al caricamento del font e al cambio di larghezza.
- Nei popup del sito restano la firma in alto e la X in basso al centro. La barra e il selettore lingua riappaiono alla chiusura. La gestione del livello superiore dei dialoghi nativi è in `public/js/site.mjs`.
- Il passaggio luminoso di Ready to Start attraversa una griglia fissa. Il ciclo automatico dura 7,8 secondi inclusa la pausa. A riposo il puntatore e il focus da tastiera avviano un passaggio più rapido. L’effetto si ferma fuori campo e con la preferenza di movimento ridotto.

## Funzioni conservate dalla DEF15

- La prossimità del puntatore tiene conto delle card laterali. Le etichette della barra restano visibili e l’ultima voce è START in entrambe le lingue.
- Le distanze interne di Servizi usano `--catalogue-gap` per titoli, griglia e indicatori. Il popup divide l’altezza disponibile fra tre pannelli, i relativi intervalli e le fasce riservate alla firma e alla chiusura. Sui telefoni in orizzontale il testo si dispone su due colonne.
- Il bordo di Ready to Start usa lo shader della DEF13 a velocità ridotta. La freccia esterna a destra fa parte dello stesso link.
- Le variabili `--chevron-nav-size` e `--chevron-nav-gap` in `public/visuals.css` regolano le frecce. Lo spazio del selettore IT/EN dipende da `--memento-safe-top` in `public/site.css`.

## Avvio locale

Con Node.js 22.12 o successivo nella serie 22, oppure Node.js 24, esegui questi comandi dalla cartella che contiene `vercel.json`.

```sh
npm ci
npm run dev
```

Apri `http://localhost:5173/#levelup`. Con `npm run build` il generatore aggiorna le pagine e controlla i riferimenti alle risorse. `npm run preview` serve la build. Su Vercel la directory di output è `dist/` (generata dalla build, non va modificata a mano).

Le destinazioni della navbar sono in `templates/home-config.mjs`. Lo shader in `scripts/dock-glass.mjs` calcola luci, trasparenze e mappe di rifrazione durante la build. Nei browser compatibili il filtro SVG in `templates/navigation.mjs` rifrange anche il contenuto sottostante. Lo stile e il fallback sono in `public/visuals.css`.

## Contenuti

| Area | File e cartelle |
| --- | --- |
| Cookie, Privacy e Note legali | Testi e struttura in `templates/legal.mjs`, anagrafiche in `templates/dati-legali.json`, recapiti in `templates/start.json`, stile in `public/legal.css`. |
| Home e navigazione | Pagine in `templates/home-config.mjs`, scena in `public/js/seta-scene.mjs`, sagome in `public/js/seta-forms.mjs`, glifi e lenti in `public/navigation/`. |
| Ready to Start | Fotografia e varianti responsive in `public/assets/ready/`, componente in `templates/ready-card.mjs`, bordo elettrico in `public/js/effects/ready-electric-shaders.mjs`. |
| Servizi | Catalogo in `public/services/src/content.js`. Ogni servizio o bundle ha una propria cartella in `public/services/assets/`, con le immagini delle schede, le miniature e le varianti per il carosello. |
| Portfolio | Griglia e popup in `public/projects/`. Ogni scheda ha un file in `dati/` e una cartella in `assets/` per copertine responsive, galleria e documenti. |
| LevelUp | Testi e interazioni in `public/levelup/src/`, componenti in `levelup-lab/`, contenuti delle esperienze in `public/levelup/assets/` e bozze di contatto in `public/levelup/src/brief.js`. |
| Start | Recapiti e FAQ in `templates/start.json`. Le immagini sono in `public/start/assets/contatti/`, `faq/` e `ingresso/`. |
| Studio 3D | Visore, modelli compressi e texture in `public/studio/v30/`. |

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
- Lo Studio V30 avvia subito il caricamento del modello esterno, circa 4,9 MB, anche su telefono. La barra di avanzamento è nel marchio. Il visore conserva le texture ridotte e l’opzione per riprovare in caso di errore.
- Cache (`vercel.json`): un anno `immutable` per i file con hash nel nome (texture dello Studio, chunk, font); un giorno + stale-while-revalidate per `.glb`, `.gz`, `.bin`, `.wasm`, video, PDF e immagini.
- Font: `InterVariable-<hash>.woff2` è un subset (stessi caratteri e assi, solo le funzioni tipografiche usate): da 98 a 62 KB. Se cambiate font, rigenerate il nome con l'hash.
- Gli slider preparano le immagini vicine e aggiornano le schede una volta per fotogramma. Il rilascio del dito prosegue dalla posizione visualizzata. Nei Reel, video e copertine sono locali e viene attivato un solo video alla volta.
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
- I titoli di sezione usano `.mm-chapter` e `data-fit`. In `public/js/chapter-titles.mjs` la misura dei caratteri avviene sulla larghezza disponibile. Gli spazi ottici di Inter si trovano in `public/js/fit-ink.mjs`.
- **Componenti**: `.mm-button` (e `.mm-button.is-quiet`) per le call to action, `.mm-eyebrow` per le etichette sopra i titoli, `.skip-link` unico in `site.css`.
- Le schede statiche prendono colore sotto il puntatore e al centro della finestra touch. La classe `mm-true-colour` mantiene il colore originale.
- **Niente `<base href>`**: Servizi, Start e LevelUp sono scritti con indirizzi relativi alla loro cartella; la build li riscrive per intero (`scripts/absolute-urls.mjs`). Gli script di Servizi usano indirizzi completi (`/services/assets/…`).
- **Slot dei template**: `<!--nome-->` riempiti con `fill()` e inserimenti con `insert()` in `scripts/build-site.mjs`; se un template perde uno slot la build si ferma con il nome mancante.

## Palette ambra (DEF7)

- **Una sola rampa** in `public/site.css`: `--amber-50` … `--amber-950` (OKLCH, tinta 48–58°, croma massima; base `--amber-500 #ff8210`). Niente salmone (sotto 45°), niente giallo (sopra 62°), niente arancio spento.
- **Ruoli**: `--accent` (500, glow e VFX), `--accent-strong` (600), `--accent-text` (400, eyebrow e link), `--accent-hover` (300, unico hover), `--accent-active` (200, voce attiva), `--accent-quiet-bg`/`--accent-quiet-ink` (800/50, chip attivi), `--accent-focus` (400). Usa i ruoli, non i gradini.
- Gli effetti (edge glow, glyph, filamento Ready, shader) usano gli stessi valori della rampa; lo shader del Ready legge `--memento-orange`.
- Fanno eccezione la carta e l’inchiostro delle FAQ di Start, i materiali delle scene dello Studio 3D e le tre schede di contatto di LevelUp.

## Sfondo · DEF12

- Il sito usa una sola combinazione di glifi su un'unica griglia, un solo canvas e un solo orologio. Il muro (`glyph-field.mjs`) è lo strato 0; i posti vuoti della stessa griglia appartengono a due strati più profondi (`STRATA` in `glyph-cells.mjs`: disegnati più piccoli e più tenui nella propria cella, nessuna sovrapposizione). Ogni glifo acceso, su qualsiasi strato, è una cella dello stesso campo: decodifica, colore, luce e dissolvenza hanno le stesse proprietà ovunque. `neon-depth.mjs` contiene solo le reazioni (hover irregolare, reazione a catena a click/tocco e impulsi, eco negli strati profondi, easter egg "memento"/5 tocchi) ed è eseguito nel tick del muro (`handle.tick`). Uguale su tutte le pagine, Home compresa; sfuma verso il contenuto con la maschera del margine; niente parallasse. Corretto in DEF12: in DEF10–11 il muro finiva per disegnare sul canvas degli strati, che lo cancellava a ogni frame (artefatti e scatti).
