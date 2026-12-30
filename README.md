# Memento Design Studio · DEF78 + Seta XXII

Il progetto contiene il sito completo per Vercel. Usa Node 24 oppure Node 22 da 22.12. Esegui `npm ci --include=dev`, `npm run build` e `npm run preview`. La cartella pubblicata è `dist/`. La configurazione è in `vercel.json`.

Dopo aver estratto il pacchetto completo, seleziona la cartella che contiene `package.json` e `vercel.json` come radice del progetto. Tutti i sorgenti e le risorse sono inclusi nello ZIP. Il comando di build crea `dist/` direttamente su Vercel.

## DEF78 Clean

Per una nuova installazione estrai `DEF78-Clean.zip` in una cartella vuota. Se usi già i sorgenti di DEF77, estrai solo `DEF78-Patch-per-DEF77.zip` nella radice di quel progetto, sovrascrivi i file omonimi e ripeti la build.

- Nei titoli grandi il contorno di Inter viene calcolato a fasce, con più campioni per pixel sui display a bassa densità. La finitura del cristallo resta separata dal contorno.
- La pagina entrante sfuma in 520 ms nelle transizioni native e in 490 ms quando viene mostrato il contenuto locale. La richiesta parte al clic. La preferenza di movimento ridotto resta attiva.
- Nel Portfolio i nomi restano bianchi a riposo e si illuminano di arancione sul passaggio del puntatore o con il focus da tastiera. Le tre nuove copertine sono rielaborazioni dei visual di Knives, Memento Dental e Via Roma. I file delle gallerie sono invariati.
- Nei menù a doppia pagina le copertine conservano la propria luce mentre girano. Il bordo è più leggero. Le guide digitali hanno il taglio diagonale sul foglio visibile anche quando cambia il formato della pagina.

## Cronologia · DEF77 Clean

Per una nuova installazione estrai `DEF77-Clean.zip` in una cartella vuota. Se usi già i sorgenti di DEF76, estrai solo `DEF77-Patch-per-DEF76.zip` nella radice di quel progetto, sovrascrivi i file omonimi e ripeti la build.

- Portfolio presenta le copertine senza freccia. La sfocatura segue l'altezza del titolo e conserva il bordo continuo anche su due righe. Il leggero zoom al passaggio del mouse mantiene il fuoco sul soggetto.
- Le copertine quadrate di ProductVis e Via Roma e la verticale di Memento Dental sono ritocchi delle immagini di DEF76. Per Knives, HyperCity, HyperKnife Modeling, HyperKnife Arctic e HyperKnife Concept sono cambiate le inquadrature degli originali. Le gallerie sono invariate.
- Il clic nella barra di navigazione avvia subito la richiesta e attenua il contenuto in 320 ms. Sfondo e comandi restano stabili. In Home l'attenuazione accompagna l'onda. Il movimento ridotto disattiva gli effetti di uscita.

## Cronologia · DEF76 Clean

Per una nuova installazione estrai `DEF76-Clean.zip` in una cartella vuota. Se usi già i sorgenti di DEF75, estrai solo `DEF76-Patch-per-DEF75.zip` nella radice di quel progetto, sovrascrivi i file omonimi e ripeti la build.

- Il Portfolio usa ritagli delle immagini delle schede. Knives mostra Vertex, Memento Dental lo specchietto del catalogo e la poltrona nella variante quadrata. ProductVis usa l'editor, Via Roma la Margherita e HyperCity la veduta 17. HyperKnife Modeling mostra le tavole 01 e 07, HyperKnife Concept il disegno 05.
- In Start, Portfolio, Services, LevelUp e nelle pagine legali le misure dei titoli vengono calcolate con Inter prima dell'ingresso. Il primo fotogramma usa i contorni già decodificati oppure il testo nativo. Il ridimensionamento mantiene la maschera precedente finché è pronta la nuova.
- Il contenuto entra in 290 ms. Il fondo, il marchio e il menu restano visibili. Il movimento ridotto salta la dissolvenza. In caso di problemi di caricamento la pagina torna visibile automaticamente.

## Cronologia · DEF75 Clean

Per una nuova installazione estrai `DEF75-Clean.zip` in una cartella vuota. Se usi già i sorgenti di DEF74, estrai solo `DEF75-Patch-per-DEF74.zip` nella radice di quel progetto, sovrascrivi i file omonimi e ripeti la build.

- Sui titoli si distinguono più chiaramente le sfaccettature del cristallo. Al passaggio del mouse la luce si accende in 110 ms e si spegne in 560 ms. Se il puntatore rientra, riparte dall’intensità raggiunta. La preferenza di movimento ridotto resta attiva.
- Nel Portfolio le copertine di Knives, Memento Dental, HyperCity, HyperKnife Modeling, DIUT, KAI, RAGE e SEPH occupano una colonna e due righe. Le prime quattro hanno nuove immagini, come ProductVis, Via Roma e HyperKnife Concept. Per le altre quattro usiamo le foto verticali ricavate dalle gallerie. Memento Dental e Via Roma si scambiano di posto per alternare i formati.
- I nomi dei progetti sono più piccoli del 7% circa. Conservano il bianco e l’ombra morbida. La sfocatura progressiva prosegue sotto il bordo della cornice.
- In Start tutte le domande mantengono lo stesso peso anche da aperte. Alla domanda “Chi c’è dietro Memento?” la risposta è “Gian e Nuru, due giovani designer!”.

## Cronologia · DEF74 Clean

Per installare il sito completo estrai `DEF74-Clean.zip` in una cartella vuota. Se parti dai sorgenti di DEF73, estrai solo `DEF74-Patch-per-DEF73.zip` nella radice di quel progetto, sovrascrivi i file omonimi e ripeti la build.

- Su LevelUP ogni pagina del menù occupa esattamente metà della doppia pagina. La composizione è la stessa su desktop e telefono. Su mobile il libro, le categorie e la coppia QR e smartphone occupano tre righe diverse. Sotto il QR è stato eliminato il secondo elenco degli ingredienti.
- I titoli in Inter mantengono la luce ambra con una trama più leggera. Per i titoli adattati alla larghezza del contenitore, i browser compatibili calcolano una maschera a risoluzione maggiorata. Il testo rimane nel documento anche quando la maschera è attiva. Le misure incompatibili e le modalità ad alto contrasto mantengono il testo nativo.
- In Portfolio aumenta lo spazio tra le lettere dei nomi dei progetti. La foto dietro al nome si sfoca gradualmente senza velature. Tutti i nomi restano bianchi e hanno un’ombra diffusa che segue il contorno delle lettere.

## Cronologia · DEF73 Clean

Per una nuova installazione estrai `DEF73-Clean.zip` in una cartella vuota. Se hai già i sorgenti di DEF72, puoi invece estrarre `DEF73-Patch-per-DEF72.zip` nella loro radice, sovrascrivere i file omonimi e ripetere la build.

- Il box email di Start e il pulsante del brief aprono lo stesso selettore per l’app di posta, Gmail e Outlook. Senza risposte puoi scrivere direttamente allo studio. Dopo la prima scelta o una modifica, entrambi i punti di accesso usano la bozza aggiornata. L’invio resta a carico del visitatore nella sua app.
- Su Start e LevelUP, “Partiamo dal tuo obiettivo!” propone il lancio di un prodotto o servizio, il rinnovo del brand, l’aumento delle vendite e il rafforzamento della presenza online. Titolo, opzioni e composizione del messaggio sono condivisi in entrambe le lingue.
- I titoli grandi conservano Inter e la luce ambra con una trama meno contrastata. Sotto i 2 pixel fisici per pixel CSS, i browser compatibili utilizzano una maschera di contorno a quattro campioni. Se la maschera è indisponibile o le misure dei caratteri differiscono, rimane il testo nativo.
- Il menù cartaceo mantiene due pagine quadrate affiancate anche su telefono. Su schermi compatti l’intera doppia pagina si riduce in proporzione, inclusi ingredienti, prezzi, immagini e accompagnamenti. Le categorie e il dettaglio del piatto conservano le dimensioni per il tocco.

## Cronologia · DEF72 Clean

Per un’installazione completa estrai `DEF72-Clean.zip` in una cartella vuota. Se hai già i sorgenti di DEF71, puoi estrarre `DEF72-Patch-per-DEF71.zip` nella loro radice e sovrascrivere i file omonimi. La build rimuove le 74 immagini usate esclusivamente dagli slider dei domini.

- **Home**. Quando apri una pagina, i due fasci di seta si ripiegano dai lati verso il centro. La luce prende il colore della destinazione. La chiusura dura 760 ms e funziona anche con Canvas 2D. Con il movimento ridotto la pagina si apre subito.
- **Player**. In Portfolio e LevelUP il bagliore segue i tagli diagonali della cornice. La maschera resta sui contenuti del player. A schermo intero il bordo si disattiva.
- **Start**. Tra il viaggio dalla Via Lattea e le FAQ trovi lo stesso percorso di LevelUP. Le tre scelte compongono un messaggio modificabile. Puoi copiarlo, azzerarlo o usarlo per email e WhatsApp.
- **Servizi**. Restano i bundle e i cataloghi digitali e fisici. I collegamenti ai sei domini puntano alla prima scheda pertinente nel catalogo.

## Cronologia · DEF71 Clean

Per una nuova installazione estrai `DEF71-Clean.zip` in una cartella vuota. Se parti dai sorgenti di DEF70 puoi usare solo `DEF71-Patch-per-DEF70.zip`. Estrai la patch nella radice di DEF70, sovrascrivi i file omonimi e ripeti la build.

- **Navigazione**. La build incorpora la trama dei glifi nel CSS condiviso. Il contenitore `.mm-page` separa i contenuti da questa trama e dal canvas, così il blur progressivo agisce solo sul primo piano. Nei browser che supportano le transizioni tra documenti, i contenuti sfumano mentre logo, dock e trama rimangono fermi. La navigazione standard usa la stessa trama anche con movimento ridotto. Studio conserva la sua scena 3D.
- **Cursore**. La freccia ha un rientro angolare e un contorno a contrasto. Il punto di clic rimane a 4 × 4 pixel anche quando la freccia si inclina sui link.
- **Start**. La barra del viaggio ha più spazio sotto il player. I tre comandi seguono la larghezza della navbar, con icone più piccole e un’area di tocco alta 44 pixel. Le dodici FAQ hanno nuovi testi in italiano e inglese. Il rombo della domanda aperta cresce del 28%.
- **Portfolio**. Una linea ambra segue la categoria attiva sotto l’etichetta. Si centra anche sulle voci più larghe e rispetta la preferenza di movimento ridotto.

## Cronologia · DEF70 Clean

Per una nuova installazione estrai `DEF70-Clean.zip` in una cartella vuota. Se usi già DEF69, puoi applicare `DEF70-Patch-per-DEF69.zip` nella radice di DEF69, sovrascrivere i file omonimi e ripetere la build. La build rimuove le dodici mappe delle tre icone sostituite.

- **Portfolio** usa nuovi simboli per Visual, Design e Branding. Una cornice in vetro si sposta con la selezione. Il filtro mantiene i comandi da tastiera e lo stato accessibile in entrambe le lingue.
- **Player** usa il globo per i siti, il cubo per i modelli e il simbolo di riproduzione per i video e le esperienze di LevelUP. Le anteprime hanno una sfocatura di base e due passaggi radiali senza tinta. La luce delle icone segue il puntatore. Il contenuto avviato resta nitido.
- **Cursore** usa un triangolo di 21 × 24 pixel. Il bordo bianco e il riempimento nero si invertono sugli elementi interattivi. La punta resta ancorata alla stessa posizione.
- **Navigazione** mantiene la trama di glifi su un livello separato e riserva il canvas ai movimenti. Nei browser che supportano le transizioni tra documenti lo sfondo rimane fermo durante la dissolvenza delle pagine. Gli altri browser caricano subito la stessa trama. La preferenza di movimento ridotto disabilita la transizione. Studio conserva la sua scena 3D.

## Cronologia · DEF69 Clean

Per una nuova installazione estrai `DEF69-Clean.zip` in una cartella vuota. Se hai già DEF68, puoi estrarre solo `DEF69-Patch-per-DEF68.zip` nella radice di DEF68, sovrascrivere i file omonimi e ripetere la build.

- **Start** mostra di nuovo le dodici tappe sulla linea di LevelUP. Un clic o un tocco seleziona la tappa più vicina. Trascina il rombo per esplorare il percorso senza interruzioni. La scheda occupa 5 svh in meno e mantiene la sfocatura progressiva. La tappa di Pordenone ha lo stesso nome in entrambe le lingue.
- **FAQ** usa l’arancione per la domanda aperta e al passaggio del mouse. Solo la domanda aperta è in semibold. Le dodici risposte sono in bianco, in due frasi e senza collegamenti. Modifica insieme `templates/start.json` e `i18n/en/pages.json` per aggiornare testi e dati strutturati.
- **Navigazione** mantiene il cursore personalizzato durante il trascinamento. Sugli elementi interattivi cambia inclinazione e colore, con un contorno bianco a dimensione costante. La tastiera continua a funzionare anche senza gli indicatori decorativi.
- **Slider** mantiene il bordo luminoso della scheda centrale davanti alle schede laterali. Il bordo del player di Start segue anche il taglio diagonale.

## Cronologia · DEF68 Clean

Usa `DEF68-Clean.zip` da solo, in una cartella vuota. Se hai già DEF67, puoi invece estrarre `DEF68-Patch-per-DEF67.zip` nella sua radice, sovrascrivere i file omonimi e rifare la build. La build rimuove le vecchie miniature, le anteprime social e le icone sostituite.

- **Start** usa una sfocatura progressiva senza tinta sulla scena del viaggio. Lo slider continuo riprende la barra e il cursore a rombo di LevelUP. I pulsanti e le frecce della tastiera passano tra le dodici tappe.
- **FAQ** presenta quattro domande per ciascuna delle tre categorie. Ogni risposta usa due frasi separate da `\n`. Aggiorna insieme `templates/start.json` e `i18n/en/pages.json` per mantenere coerenti le pagine e i dati strutturati.
- **Portfolio** usa sette icone con un indicatore mobile. Le nuove copertine hanno un taglio quadrato e uno panoramico. HyperWatch e HyperKnife Concept riprendono le tavole originali. Memento Brochure e Cardoheaven usano gli asset dei progetti. Studio 3D mostra la scena senza avatar e Memento Fashion mostra il dettaglio della felpa.
- **LevelUP** rende disponibili il link al sito e lo schermo intero sopra l’anteprima. La X appare all’avvio e chiude l’esperienza. Uscire dallo schermo intero permette di continuare nella pagina.

## Cronologia · DEF67 Clean

Estrai la versione completa in una cartella vuota. Se parti da DEF66, puoi usare la sola patch nella sua radice e sovrascrivere i file omonimi. Esegui i comandi riportati sopra. La build rimuove anche le sei varianti dei disegni sostituiti.

- Su Start la scheda della sede mantiene foto, indirizzo, orari e link a Maps. Il viaggio subito sotto ne segue i margini. Il viewport stabilisce lo spazio verticale disponibile per scena e comandi.
- Le dodici FAQ si trovano in `templates/start.json`. Per modificarle aggiorna anche `i18n/en/pages.json`. Gli stessi testi alimentano i dati strutturati. Le categorie sono Studio, Progetto e Collaborazione.
- Le immagini dedicate alle tre categorie sono disponibili in due misure WebP nella cartella `public/start/assets/faq/`. La prima risposta rimanda direttamente al portfolio nella lingua della pagina.

## Cronologia · DEF66 Clean

La versione completa si estrae in una cartella vuota. Chi ha già DEF65 può estrarre la sola patch nella radice di DEF65, accettare la sovrascrittura e rifare la build con i comandi indicati sopra.

- **Start** conserva la vetrina, gli orari, l’indirizzo e il collegamento a Google Maps. Il viaggio interattivo è un blocco separato tra la scheda della sede e le domande frequenti. Sono disponibili gli indirizzi diretti `/start/#atlante` e `/en/start/#atlante`.
- **Atlante XIV** usa gli originali del file fornito da Memento. Le dodici tappe e le scale della camera sono in `public/start/atlas/data.mjs`. Le immagini e i video sono in `public/start/assets/atlante-xiv/` insieme ai crediti. Il materiale è locale, compreso il carattere Inter già presente nel sito.
- **Interazione**. I tasti laterali cambiano tappa. Il tasto centrale riproduce, mette in pausa o ricomincia il viaggio. Si può anche trascinare la scena, toccare i rombi e usare la tastiera quando i controlli hanno il focus. Sul telefono lo swipe verticale scorre la pagina. La riproduzione si sospende quando la scena esce dalla vista. Movimento ridotto e risparmio dati prevedono l’avvio manuale.
- **FAQ**. Studio, Progetto e Investimento condividono un foglio antracite con disegni bianchi. I tre comandi si trovano sotto il foglio. Le frecce della tastiera passano tra gli argomenti e ciascuno conserva la domanda aperta. Le risposte e i dati strutturati continuano a usare `templates/start.json` e i dizionari inglesi.

## DEF65 Clean

Questa versione parte da DEF64. L’archivio completo contiene tutti i sorgenti. Se usi la patch, estraila nella radice di DEF64 sovrascrivendo i file omonimi. In entrambi i casi esegui una nuova installazione delle dipendenze di sviluppo e la build. Il pacchetto `sharp` serve soltanto durante la build per generare le miniature dai file originali.

- La Home anticipa la foto di apertura al clic su LevelUP. La prima galleria ha sorgenti responsive già nel documento. Durante il caricamento ogni scheda mostra una versione ridotta della sua foto sotto la didascalia.
- Le otto sezioni ricevono un’anteprima nel documento da `templates/levelup-arrival.mjs`. La fustella usa la stessa geometria della scatola. Le copertine dei reel e il primo scatto di OFF hanno precedenza nel caricamento in background.
- Il selettore a 360° indica il modello richiesto con un anello luminoso. La fotocamera e la rotazione si riattivano quando il nuovo fotogramma è disponibile. È possibile scegliere un’altra icona durante l’attesa. Con movimento ridotto l’anello rimane fisso.
- La finestra «Da dove vuoi inviare?» presenta le tre app e il comando di chiusura. I collegamenti contengono la bozza solo finché la finestra è aperta.

## Funzioni conservate da DEF64

- **Home**. Il titolo appare con il primo fotogramma della scena. Le icone usano un atlante con bordi filtrati e il cubo ha un passaggio antialias dedicato alla sua area.
- **LevelUP**. Il primo slider ha la precedenza. Durante la lettura il browser prepara moduli, controlli, modelli, rivestimenti, copertine e menù. Sulle connessioni veloci la pagina prepara i video locali uno alla volta. In WebKit prepara direttamente il primo video nel player nativo e le copertine degli altri per evitare un doppio scaricamento. Le esperienze esterne si aprono solo su richiesta.
- **Packaging e menù**. La scatola parte dalla fustella chiara allo 0%. Su telefono il libro mostra due facciate, con gli ingredienti del piatto scelto accanto all’anteprima.
- **Contatto**. La bozza riserva subito lo spazio per le tre scelte. Orb, Threads e Silk reagiscono al puntatore, al tocco e alla tastiera. Il banner finale di LevelUP, Servizi e Portfolio usa la stessa spaziatura fra i caratteri.

## Novità precedenti in DEF63

Questa versione parte da DEF61 e conserva la grafica, i testi e il percorso di navigazione. Estrai lo ZIP in una cartella vuota. Non occorre applicare patch.

- **Navbar su iOS**. Le cinque sagome sono già nel documento HTML e restano visibili mentre arriva la finitura in vetro. Una sola immagine contiene tutti gli stati delle icone. Anche i filtri del Portfolio usano maschere separate dalla texture.
- **Studio**. Il caricamento anticipato della stanza e il motore 3D condividono la stessa richiesta. Se la connessione si interrompe resta disponibile il tentativo del worker.
- **Portfolio**. Il visore, i tre modelli meccanici e le 90 immagini per la rotazione senza WebGL sono inclusi nel sito. I GLB conservano le superfici originali e riutilizzano i vertici identici.
- **Dettagli IT/EN**. Il controllo di scorrimento indica il contenitore della scheda aperta. La build controlla il collegamento su tutte le pagine dotate della barra.
- **Cache**. La build calcola i nomi dei CSS sul contenuto ottimizzato, incluse le regole responsive condivise. LevelUP riusa il foglio di stile passando da italiano a inglese e viceversa.

### Verifica rapida su iPhone

I test in WebKit con profilo mobile hanno coperto il cambio pagina, la cronologia, il cambio lingua e la rotazione. Per la verifica sul dispositivo fisico, apri la home in una scheda privata di Safari e tocca in sequenza Services, LevelUP, Portfolio e Start. Torna indietro con uno swipe, passa ad EN e ruota il telefono. Durante il caricamento devono restare riconoscibili tutte e cinque le sagome, compreso il diamante di LevelUP. Verifica anche il ritorno da Studio dopo aver caricato la stanza.

## Navigazione della home

Il dock apre ogni pagina con un solo clic o tocco, anche mentre cambia la scena. I cinque link conservano il nome accessibile e l’indirizzo della lingua corrente. Un clic sul titolo o sul cubo apre la sezione in primo piano.

- Il chevron inferiore passa alla scena successiva. Puoi muoverti in entrambe le direzioni con la rotellina, i tasti ↑ e ↓ o il trascinamento verticale. Dopo Start si torna a Studio. Il trackpad cambia scena una volta per gesto. Gli ultimi impulsi dovuti all’inerzia e i piccoli movimenti di ritorno al rilascio vengono assorbiti.
- Il puntatore inclina il vetro. Trascinando in orizzontale con mouse o dito ruoti il cubo e sposti insieme lettere e onde. Al rilascio, la scena torna a riposo. Il gesto non apre la pagina.
- I tasti da 1 a 5 selezionano una scena. Invio apre la pagina corrente quando il focus è sullo sfondo. R avvia o interrompe un giro completo.
- La home usa i titoli Studio, Services, Portfolio, LevelUP e Start in entrambe le lingue. Il selettore IT/EN resta nelle pagine interne. Nel sito, `/#levelup` mostra la scena del diamante, mentre `/levelup/` apre direttamente la pagina. La stessa distinzione vale per `studio`, `services`, `portfolio` e `start`, anche sotto `/en/`.

## Composizione e materiali

Il modulo `public/js/seta-scene.mjs` calcola la composizione in `homeLayout`. I cinque titoli condividono corpo e linea di base. Le aste di “u” e “d” in Studio e di “a” in Start toccano il riflesso grazie a una correzione verticale calcolata sui contorni. Le lettere passano davanti al cubo. Dove le lettere incrociano il cubo, il secondo passaggio WebGL rifrange la luce del primo lungo il profilo dei caratteri. I canali RGB seguono percorsi leggermente diversi e le due superfici producono un bagliore. In Canvas 2D la fusione usa la modalità screen. Il riflesso ripete il titolo in scala 1:1, capovolto rispetto alla linea di base. Lo spazio disponibile regola solo la sfumatura. Il cubo si riflette in WebGL dove l’altezza lo consente. La versione Canvas 2D riflette solo il titolo. Il chevron si trova a metà dello spazio fra la linea di base e il bordo superiore della navbar. Quando cambia il formato della finestra, le aree cliccabili si spostano con la scena.

Il testo e il chevron usano lo stesso shader in `public/js/seta-shaders.mjs`. Il simbolo luminoso sta dentro il vetro e ruota con il cubo. I contorni dei caratteri si trovano in `public/js/seta-glyphs.mjs`.

Le palette comuni sono in `public/js/seta-forms.mjs`. Studio va dal rosso all’arancione, Services dal blu al verde acqua, Start dal beige al vaniglia. Portfolio e LevelUP mantengono le palette della DEF56. Il generatore `scripts/dock-glass.mjs` ricrea le cinque icone della home e le mappe di vetro delle pagine interne durante la build. Nella home solo l’icona attiva prende il colore della scena. Le altre icone rimangono in scala di grigi. I glifi sul fondo `#090909` si illuminano in bianco al passaggio del puntatore.

Un cambio di sezione dura normalmente 1,72 secondi. Un clic sul titolo, sul cubo o su un collegamento della navbar comprime la seta per 510 ms e lascia visibili i glifi del fondo. Nei browser compatibili la pagina successiva compare in dissolvenza. Indietro ripristina la scena. Con movimento ridotto il collegamento si apre subito. In assenza di WebGL 2 o se il browser perde il contesto, Canvas 2D disegna le sagome e preserva la navigazione.

## Studio 3D · DEF60

I due ologrammi del logo e l’insegna sul monolite usano i tre profili dello stesso marchio della home e della navbar. `public/studio/v30/studio-mark.mjs` li riceve da `public/js/seta-forms.mjs`. Gli anelli del proiettore rimangono sotto il simbolo. Le proiezioni partono dalle sommità degli edifici. In WebGL le linee luminose si sommano allo sfondo e lasciano visibili le facciate attraverso la proiezione. I comandi condividono la superficie della navbar, i tagli diagonali e gli accenti ambra dei selettori.

Apri `/studio/` oppure `/en/studio/`. Il cursore separa la navbar dai comandi 3D. Sopra il cursore trovi il selettore Esterno / Interno, poi Musica e Azione. La levetta a destra occupa l’altezza di entrambe le righe. Il rombo centrale, uguale a quello dello slider, controlla l’orbita all’esterno e il movimento fra le pareti all’interno. Una nota arancione luminosa indica che la musica è attiva. Quando la disattivi la stessa nota diventa grigio scuro.

- **Esterno**. La camera ortografica V30 mantiene i raggi paralleli. Cursore, pinch e rotella cambiano solo lo zoom. Seleziona di nuovo Esterno per tornare alla vista iniziale.
- **Interno**. Trascina per guardarti attorno. Sposta il cursore verso destra per avvicinarti alla scena. A sinistra la lente supergrandangolare copre 124° sul lato lungo in verticale e fino a 130° sui monitor larghi. A destra la lente naturale arriva a 74°. Puoi anche usare due dita per lo zoom. La posizione del cursore si conserva quando ruoti lo schermo. La rotella sposta la camera in profondità. Usa la levetta o W, A, S e D per camminare.
- **Azioni**. Tocca direttamente Nuru o Gian per aprire il pannello delle attività con il personaggio selezionato. Puoi anche toccare Azione, la TV o premere T. Scegli i ritratti o il cerchio sotto Nuru, Entrambi o Gian, poi l’attività. I tasti freccia spostano il focus nella griglia. Invio avvia l’attività. Auto ripristina le attività spontanee. La sigla sui tasti riservati indica chi esegue il gesto.
- **Movimento degli avatar**. Il modulo `studio-contacts.mjs` controlla la presa del bracciolo, lo spostamento della sedia, i movimenti dei polsi e dei tasti e le reazioni durante le azioni. La tastiera usa gruppi di vertici di `studio-room.glb.gz`. Se sostituisci la mesh, controlla anche gli intervalli dei due gruppi di tasti nei renderer WebGL e software.
- **TV dello studio**. `studio-tv.mjs` riproduce le cinque scene della home in un ciclo di circa 17 secondi. Il file `seta-idle.webp` contiene 120 fotogrammi di 448 × 256 pixel su una griglia di otto colonne e quindici righe. Aggiorna questa sequenza quando cambi la grafica della home. Con il movimento ridotto la TV mostra un fotogramma della home.
- **Città**. Le superfici sono costruite in `studio-city.mjs`. Il modulo `studio-roads.mjs` genera i tre viadotti chiusi e il traffico. Cambia i punti dei percorsi solo dopo aver verificato gli ingombri delle terrazze e delle insegne. Le quote dei viadotti si misurano sulla superficie stradale. In `studio-district.mjs`, `court` riserva lo spazio libero intorno al monolito e `parcels3D` distribuisce torri, piazze sospese, statue e distretti più lontani su più livelli. I proiettori, i veicoli in volo e le sculture di luce sono in `studio-metropolis.mjs`. Il comando `node scripts/check-studio.mjs` verifica le distanze fra i veicoli e i punti di incrocio dei viadotti. `studio-signals.mjs` disegna i fasci di luce e i fari con il test di profondità WebGL. I due renderer usano gli stessi edifici e le stesse traiettorie.
- **Video**. I dodici display corrispondono a cinque Shorts del portfolio. WebGL decodifica una sola anteprima MP4 muta da 720 × 256 pixel, creata dai cinque master LevelUp già presenti. Un browser senza H.264 o WebGL usa la sequenza WebP. Con movimento ridotto l’anteprima resta ferma. Seleziona un display per aprire YouTube in loop. Alla chiusura il sito rimuove il player.
- Su una parete abbastanza grande, a camera ferma, il sito può montare un solo player YouTube direttamente sulla facciata, dopo aver verificato visibilità, ingombri, orientamento e dimensioni. Sono esclusi il movimento ridotto e il risparmio dati. L’avvio dipende dai permessi del browser e dalla disponibilità del video. Il player incorporato usa `youtube-nocookie.com`. Una richiesta esterna può partire anche senza clic quando la parete soddisfa queste condizioni.
- In `public/studio/v30/studio-reels.mjs`, `reelScreens` associa posizione e indice del filmato. `films` indica ID e progetti. Per sostituire i contenuti, aggiorna entrambe le anteprime nello stesso ordine di colonne, da sinistra a destra, Food, Knives, PHONK, Via Roma, Studio. Il file WebP ha otto righe. I controlli di build confrontano tutti gli ID con il portfolio.
- Il template è in `templates/studio.html` e i file del visore sono in `public/studio/v30/`. Il modulo `studio-stream.mjs` controlla la lunghezza dei modelli GLB sia compressi sia decompressi. Aggiorna entrambe le misure se cambi i modelli.

## LevelUp · DEF65

Apri `/levelup/` oppure `/en/levelup/`. La sequenza e i titoli sono in `templates/levelup.html`. I testi provengono da `public/levelup/src/content.js`, `public/levelup/src/strings-en.js` e `i18n/en/pages.json`. Modifica i componenti React in `levelup-lab/`. A ogni build `scripts/levelup-lab.mjs` rigenera i moduli in `public/levelup/lab/` e il foglio `public/levelup/lab.css`.

### Contenuti e interazioni

- Su touch, Reel, Servizi e Portfolio usano un binario orizzontale a schede di larghezza fissa. Il gesto verticale resta alla pagina. La selezione cambia alla fine dello spostamento. Su desktop resta la prospettiva a ventaglio.
- Nell’area Reel ogni video mobile rimane nella propria scheda. Solo il video centrale è in riproduzione. Il video precedente conserva l’ultimo fotogramma in pausa per consentire di tornare indietro. Le sorgenti vengono scaricate dalla memoria dopo quattro secondi fuori vista.
- Le otto sezioni riservano il proprio ingombro nel documento. Dopo la prima slide, `levelup-lab/prepare.js` monta i controlli a piccoli gruppi e precarica le risorse locali a bassa priorità. Le nuove attività attendono la fine dello scroll e la visibilità della pagina. Su reti 2G e con Risparmio dati il caricamento segue lo scorrimento. Su 3G o con una stima inferiore a 2,5 Mbit/s i Reel si scaricano alla riproduzione. Il visore, il montaggio e il packaging attivano il rendering in prossimità dello schermo. Per il montaggio e il packaging una linea sottile indica le attese più lunghe.
- I tasti selezionati usano lo stesso bordo e gli stessi riflessi della barra di navigazione. Le variabili condivise sono in `public/visuals.css`. Le dimensioni dell’isola di modifica clip e dei cinque pulsanti sono definite insieme in `levelup-lab/levelup46.css`.
- I dieci titoli si adattano alla larghezza di “Cosa ti rende speciale?” con lo stesso carattere Inter. Su telefono ogni titolo è diviso in due righe. La prima galleria mostra cinque schede su desktop e tre sui dispositivi touch. Le nuove icone in vetro della barra e la scritta “Ready to start?” sono condivise con il resto del sito.
- Su touch, `public/levelup/src/focus.js` attiva i riflessi al centro del viewport. Lo scorrimento mantiene il controllo della pagina. Questa luce non sposta il focus della tastiera e non seleziona mai una risposta. La sfocatura progressiva usa cinque maschere per bordo, con campionamento esteso oltre la zona visibile. La diffusione dietro le didascalie varia con la posizione delle schede.
- “Ogni reel, una storia!” riproduce in linea il video centrale in loop, con audio attivo di default. La scelta di attivare o disattivare il suono vale per tutti i reel della pagina. Se il browser blocca l’avvio con audio, il video parte in muto e puoi riattivare il suono con il pulsante. I quattro pulsanti sotto il video permettono di passare al reel precedente, cambiare lo stato di riproduzione, regolare l’audio e passare al successivo. Il comando audio conserva la pausa. Puoi anche toccare il video o scorrere lateralmente. Durante lo swipe il video rimane sulla sua scheda fino a fine corsa. Sul telefono lo slider occupa tutta la finestra e mostra le anteprime ai lati. Il video centrale in 9∶16 riempie la larghezza fra i margini in verticale. In orizzontale si adatta all’altezza fra logo e navigazione. Se il browser blocca l’avvio automatico compare Play. Uscendo dalla sezione o nascondendo la scheda la riproduzione si ferma.
- Le copertine sono in `public/levelup/assets/lab/reels/CHIAVE-39.webp`. Lo stesso percorso ospita `CHIAVE-40.mp4` (H.264, 720 × 1280, 30 fps, audio AAC, avvio rapido). Per sostituire un montaggio usa un nuovo nome versionato e aggiorna `levelup-lab/media.js`. La build controlla video e copertine.
- I montaggi locali scelti, in ordine, sono `PHONK-Glitch-B.mp4`, `Memento-Knives-Cinema.mp4`, `Memento-Food-25s-E.mp4`, `ViaRoma-V5-Light.mp4` e `Memento-IG-25s-B.mp4`. La corrispondenza fotogramma per fotogramma con gli Short pubblicati resta da verificare.
- Il player e la barra delle esperienze occupano insieme 80 svh. La sfocatura si applica alla copertina e scompare avviando la demo. Solo l’icona selezionata è a colori. Le otto esperienze usano icone in vetro WebP in `public/levelup/assets/icons/` e cinque proporzioni di copertina per ogni progetto in `preview/`. Le demo esterne richiedono una connessione.

### Modelli 360° · DEF60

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

Il configuratore riusa la richiesta anticipata del prodotto selezionato, se disponibile. Il selettore mantiene visibile la scena corrente finché il nuovo modello è pronto. Le richieste superate non cambiano la selezione. Se il trasferimento del modello supera 30 secondi o WebGL non è disponibile, il visore usa la sequenza di viste WebP. I file GLB richiesti restano disponibili come dati compressi per il riuso. Dopo il cambio, il visore mantiene una scena 3D sui telefoni e sui dispositivi che segnalano fino a 4 GB di RAM. Sugli altri dispositivi può conservare anche la scena precedente. Senza WebGL o con risparmio dati sono disponibili 24 viste WebP per variante.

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
- `levelup-lab/scene.js` definisce dodici riprese. La sequenza iniziale ha cinque clip da due secondi. I campi larghi e le miniature usano la sagoma proiettata in prospettiva. Le miniature si adattano alle proporzioni della singola clip. Le macro seguono dettagli distinti per prodotto e possono tagliare intenzionalmente i bordi. In “Monta il tuo reel!” il tempo continua a scorrere mentre si sposta la pagina. La riproduzione si sospende fuori vista o quando premi Pausa. Sul telefono si vede solo l’anteprima verticale. In modalità risparmio dati o senza WebGL le viste WebP approssimano il movimento.
- Tocca una clip per mettere in pausa e attivare i comandi sotto la timeline. Le icone diventano bianche e lo sparkle si illumina di ambra. Un tocco esterno o il tasto Esc riporta i comandi al grigio, conservando il montaggio e il fotogramma corrente. Le due maniglie regolano la durata da 0,75 a 4,5 secondi, le frecce spostano la clip, la scintilla cambia la ripresa e il cestino la elimina. Su tastiera usa i tasti freccia e Canc. Il pulsante “+” aggiunge una ripresa. Mescola rispetta il numero di clip e la durata di ciascuna. L’esportazione locale richiede WebGL 2 e WebCodecs. Il video è verticale e senza audio, a 720 × 1280 e 24 fps, in MP4 o WebM secondo il browser.
- In “Crea il tuo pack!” la fustella rimane stesa fino al primo comando. La camera si avvicina al paio di scarpe a scatola aperta. La scala dipende dalla fase di piega, dall’inclinazione e dalle dimensioni dello schermo. Il calcolo in `levelup-lab/carton.js` riserva spazio per una rotazione completa a ogni inclinazione. Il centro della base resta fisso durante la rotazione orizzontale. Trascina orizzontalmente la fustella per vedere l’altro lato. Il packaging usa la variante di OFF selezionata nel 360. Le isole del pack e del montaggio usano la larghezza della barra di navigazione definita da `--mm-rail`. Su telefono in orizzontale i cinque pulsanti del pack si dispongono in una sola riga. Tre pulsanti portano alla fustella, alla scatola aperta con le due scarpe e alla confezione chiusa. La timeline è sopra i tre pulsanti. Il cursore segue il montaggio reale e si ferma al 74,5% per la scatola aperta. Il supporto compare in dissolvenza nella posizione finale. Le scarpe scendono leggermente e diventano visibili dopo il supporto. L’esterno usa una grafica continua su tutti i 19 pannelli, incluse le patelle nascoste. Il verso è kraft con la sola icona Memento in nero sul coperchio. La simulazione delle abbondanze in `levelup-lab/print-sheet.js` è riferita alle unità del modello. Per la stampa serve una fustella esecutiva con misure e tolleranze del fornitore. Le scarpe sono speculari e disposte in versi opposti in due incavi. A scatola aperta e chiusa il trascinamento orizzontale ruota il prodotto intorno alla verticale del centro della base. Trascina sul modello con il mouse o con un dito per inclinarlo in verticale o combinare gli assi in diagonale. Le aree libere ai lati consentono lo scorrimento della pagina. Il pulsante di ripristino a destra delle scintille, il doppio clic e il tasto Home ricentrano la vista conservando grafica e apertura. Se il browser non supporta WebGL viene usato un disegno Canvas con lo stesso movimento e una vista della variante scelta.
- La build controlla i 19 pannelli in 1.001 posizioni. `scripts/check-insert.mjs` legge il GLB e verifica i contorni di entrambe le scarpe rispetto ai due incavi, lo spazio sotto il coperchio e l’ordine delle fasi. Le misure e l’etichetta sono dimostrative.

### Merch, layout, menù e richieste

- Il libro e il telefono usano tutti i 72 prodotti delle 8 categorie in `public/levelup/food/catalog.json`. Dolci, birre, vini e amari hanno sei prodotti a sinistra e una foto di categoria a destra. Le 16 pagine in cartoncino nero opaco si sfogliano a coppie su desktop e su mobile. Su telefono il libro affianca nomi e prezzi e il riepilogo del piatto mostra tutti gli ingredienti. Le foto occupano la pagina e sfumano sotto il logo. I nomi usano Inter. Su desktop gli ingredienti comuni a tutti i panini sono indicati in fondo a ciascuna pagina della categoria. Ogni piatto conserva la lista completa per i lettori di schermo e nel menù digitale. Le icone sotto il libro cambiano categoria. Le frecce e il trascinamento cambiano pagina. Sul telefono il piatto si apre composto. Per vedere gli ingredienti separati si tocca la miniatura centrale o si scorre in alto. Il QR apre Memento Food.
- Colore, grafica e finitura hanno otto opzioni ciascuno. Su telefono si apre una sola palette alla volta. I tre comandi mostrano sempre i valori selezionati. La personalizzazione passa anche a Responsive Layout. I tre comandi di confronto sono nella prima riga, i cinque formati nella seconda. Il browser elabora localmente loghi fino a 5 MB in PNG, JPG, WebP, AVIF o SVG. Gli SVG sono rasterizzati per la stampa. Le aree esterne trasparenti sono rifilate, conservando il rapporto tra larghezza e altezza del disegno. La X rimuove il logo e ripristina il marchio Memento mantenendo le scelte di stile. Il carrello del merch serve a preparare una richiesta e non acquisisce ordini o pagamenti.
- Puoi scrivere direttamente nella bozza. Per compilarla con le schede, scegli prima l’obiettivo, poi la partenza e infine il budget. Le schede grigie si illuminano in sequenza. Cambiare risposta conserva le altre scelte. Deselezionarla azzera anche i passaggi successivi. Gli shader Orb, Threads e Silk di React Bits in `levelup-lab/brief-shaders.js` condividono il canvas WebGL 2 di `levelup-lab/brief-fx.js`. Il puntatore deforma l’anello, separa i fili e muove il tessuto. Le immagini statiche in `public/levelup/assets/brief/` mantengono le tre grafiche quando WebGL è assente o il movimento è ridotto. La bozza occupa lo spazio del testo completo nella lingua scelta e scorre al suo interno se aggiungi righe. Alla selezione, il movimento si accentua, la scheda si illumina e accanto alla risposta compare una spunta. Tocca nuovamente per deselezionarla. Le trame restano ferme con movimento ridotto. La bozza conserva le note personali mentre cambiano le opzioni. Copia trasferisce il messaggio negli appunti. Azzera ripristina il testo iniziale e cancella le risposte, i riferimenti e le note personali. “Invia email” apre la scelta fra app di posta, Gmail e Outlook.com. Il destinatario, l’oggetto e la bozza sono già compilati. Il visitatore conferma l’invio nell’app scelta o in WhatsApp.
- Il banner condiviso “Ready to start?” usa tre risoluzioni della nuova immagine `ignition` in `public/assets/ready/`.

## Portfolio · DEF64

Il catalogo “Esplora i nostri progetti!” contiene 74 schede in italiano e inglese. La build verifica i sette filtri su griglie da due, tre e quattro colonne, gli abbinamenti dei video e la sequenza delle pagine. Il layout iniziale e i filtri usano la stessa funzione in `public/projects/grid.js`. Le icone delle categorie usano il materiale della navbar e le sagome di `scripts/category-glass.mjs`.

Nel dock delle categorie le sette etichette sono sotto le icone. I titoli delle copertine 1×1 e 2×1 usano la stessa misura, calcolata sulla larghezza di una colonna. Nei dettagli, il triangolo avvia il filmato, la finestra con il puntatore apre il sito e il cubo carica il modello 3D. Scegli la categoria con un tocco oppure usa i tasti freccia con il focus sul dock. Le miniature rimangono a colori. La X chiude il progetto anche dopo aver navigato in un sito incorporato e ripristina il filtro e la posizione precedenti.

Se il ritaglio è al massimo del 5% per lato, l’immagine riempie la scheda senza fascia sfocata. Negli altri casi si vede tutta la foto. Per cambiare la soglia modifica `coverFits` in `public/projects/project-layout.js`. Desk apre il modello Modern Office Desk su Sketchfab.

Ogni scheda è in `public/projects/dati/`. Gli indici delle immagini partono da zero. I contenuti editoriali in `vision.copy` hanno due righe. Le foto panoramiche in `vision.image` e le composizioni dello showroom sono illustrative. Per le geometrie dei componenti meccanici fa fede il modello nel visore.

- I siti usano le catture in `players[].previews`. Ogni coppia indica il rapporto fra larghezza e altezza, poi il percorso della cattura. Il player sceglie la proporzione più vicina e dissolve l’anteprima durante l’apertura. YouTube si carica solo quando si avvia un video. I reel verticali usano `type: "reel"` e mantengono il link allo Short.
- Le guide di Via Roma, Cardoheaven e Casa Runcis si leggono a pagina singola. Da 540 px di larghezza del player i menù quadrati si sfogliano a doppia pagina. Il dorso rimane al centro, la copertina a destra e il retro a sinistra. Sotto questa soglia si vede una pagina alla volta. Sono disponibili tastiera, tocco e scorrimento orizzontale. Il collegamento sopra il riquadro apre il PDF originale.
- Per aggiornare un PDF, esportare le pagine in WebP, inserire gli indirizzi in ordine di lettura in `players[].pages` e assegnare la prima pagina a `poster`. Le gallerie di Casa Runcis e Antica Coltelleria mostrano le applicazioni stampate. I file di lavorazione restano fuori dal pacchetto.
- Per provare le viste locali, eseguire `npm run preview` dopo la build, poi visitare `/portfolio/`, `/portfolio/#progetto/via-roma` e `/en/portfolio/#progetto/casa-runcis`.

## Navigazione e interazioni

- La distanza della navbar dal bordo inferiore coincide con quella tra il marchio e il bordo superiore, salvo gli spazi di sicurezza del dispositivo. Le cinque icone mantengono le stesse dimensioni durante la navigazione.
- In Start, “Siamo qui!” conserva la foto della vetrina, gli orari e il collegamento a Google Maps. Il percorso fino alla Via Lattea è sospeso.
- Le dodici domande frequenti sono raccolte in un solo pannello. Per cambiare categoria usa un tocco oppure, con la categoria a fuoco, le frecce orizzontali, Home e Fine. Ciascuna mantiene la domanda aperta e la propria illustrazione. Il file `templates/start.json` alimenta anche i dati strutturati. Le traduzioni sono in `i18n/en/pages.json`.
- Servizi, Portfolio e LevelUp condividono la scheda finale “Ready to start?” in `templates/ready-card.mjs`. La larghezza delle due righe è calcolata con il font caricato. Il chevron si trova dentro la scheda, a metà altezza.
- “Più servizi insieme, una soluzione più efficace.” introduce i sei bundle. Ogni anteprima usa le due righe di `caption` in `public/services/src/content.js` e la descrizione completa resta nel dettaglio. Aprendo ciascun dettaglio si leggono i servizi inclusi e le note sotto “Cosa ottieni?”. I nomi nel catalogo hanno una sfocatura locale dietro al testo.

- In Servizi i sei domini hanno altezza minima di una schermata stabile (`100svh`). La distanza interna tra titolo, immagine e indicatori resta indipendente da quella fra le sezioni. Su telefono i due titoli del catalogo sono sempre su due righe.
- Le misure dei titoli usano il font Inter del sito e tengono conto dello spazio necessario a dipingere anche l’ultima lettera. Il calcolo si aggiorna al caricamento del font e al cambio di larghezza.
- Nei popup del sito restano la firma in alto e la X in basso al centro. La barra e il selettore lingua riappaiono alla chiusura. La gestione del livello superiore dei dialoghi nativi è in `public/js/site.mjs`.
- Il passaggio luminoso di Ready to Start attraversa una griglia fissa. Il ciclo automatico dura 7,8 secondi inclusa la pausa. A riposo il puntatore e il focus da tastiera avviano un passaggio più rapido. L’effetto si ferma fuori campo e con la preferenza di movimento ridotto.

## Funzioni conservate dalla DEF15

- La prossimità del puntatore tiene conto delle card laterali. L’ultima voce del dock è START in entrambe le lingue.
- Le distanze interne di Servizi usano `--catalogue-gap` per titoli, griglia e indicatori. Il popup divide l’altezza disponibile fra tre pannelli, i relativi intervalli e le fasce riservate alla firma e alla chiusura. Sui telefoni in orizzontale il testo si dispone su due colonne.
- Il bordo di Ready to Start usa lo shader della DEF13 a velocità ridotta. La freccia esterna a destra fa parte dello stesso link.
- Le variabili `--chevron-nav-size` e `--chevron-nav-gap` in `public/visuals.css` regolano le frecce nelle sezioni. La home calcola `--arrow-width` in base allo spazio disponibile. Lo spazio del selettore IT/EN dipende da `--memento-safe-top` in `public/site.css`.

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
- Nelle pagine interne il selettore IT/EN si trova sotto il logo e conserva il progetto o il servizio aperto al cambio di lingua.

## Performance e mobile (DEF3, Sprint 2)

- Intro: le superfici partono da opacità 0,01 (non 0), così l'LCP non aspetta l'animazione.
- `scripts/module-preload.mjs`: la build aggiunge a ogni pagina i `<link rel="modulepreload">` di tutto il grafo degli import (in inglese anche i dizionari). `document-input.js` è in `defer`; il flag dell'intro è un piccolo script inline nell'`<head>`.
- Lo Studio V30 avvia subito il caricamento del modello esterno, circa 4,9 MB, anche su telefono. La barra di avanzamento è nel marchio. Il visore conserva le texture ridotte e l’opzione per riprovare in caso di errore.
- Cache (`vercel.json`): un anno `immutable` per i file con hash nel nome (texture dello Studio, chunk, font); un giorno + stale-while-revalidate per `.glb`, `.gz`, `.bin`, `.wasm`, video, PDF e immagini.
- Font: `InterVariable-<hash>.woff2` è un subset (stessi caratteri e assi, solo le funzioni tipografiche usate): da 98 a 62 KB. Se cambiate font, rigenerate il nome con l'hash.
- Gli slider preparano le immagini vicine e aggiornano le schede una volta per fotogramma. Il rilascio del dito prosegue dalla posizione visualizzata. Nei Reel, video e copertine sono locali e viene attivato un solo video alla volta.
- I nomi delle icone sono disponibili ai lettori di schermo. Le frecce hanno un’area di tocco larga almeno 44 px.

## Sprint 3 (DEF4)

- **Indirizzi**: tutte le pagine finiscono con lo slash (`/portfolio/`, `/legal/`); `vercel.json` ha `trailingSlash: true` e i redirect permanenti dai vecchi indirizzi (`/projects`, `/memento`, `/portfolio/progetto/<id>`), anche per `/en/`.
- **Casi studio**: ogni progetto ha una pagina `/portfolio/<id>/` (e `/en/portfolio/<id>/`) generata da `templates/project-page.mjs`, con JSON-LD CreativeWork e breadcrumb. Testo e immagini vengono da `public/projects/dati/<id>.json`; per un racconto più lungo si possono aggiungere i campi facoltativi `need`, `work` e `delivered` (testo in italiano; la traduzione va in `i18n/en/projects.json`).
- **Immagini di condivisione**: JPEG 1200×630 in `public/assets/og/` per ogni pagina, servizio, bundle e progetto, con meta og/twitter da `templates/sharing.mjs`. Dopo aver cambiato copertine o titoli: `node scripts/og-sources.mjs > .build/og-sources.json && python3 scripts/og-images.py` (serve Python con Pillow).
- **Design token**: colori, font, angolo tagliato, curve, durate e scala z-index sono in `:root` di `public/site.css` (`--color-*`, `--font-sans`, `--radius-cut`, `--ease-out`, `--dur-*`, `--z-*`). I fogli delle singole sezioni usano alias di questi valori.
- **Un solo H1**: Legal, LevelUp e Start hanno un H1 con il testo una sola volta; le versioni a due righe per telefono sono copie decorative `aria-hidden`.
- **Nomi con hash**: `scripts/fingerprint.mjs` copia `public/` in `dist/` e rinomina ogni `.js/.mjs/.css` in `nome.<hash>.ext` aggiornando import, worker, `<script>` e `<link>`. Questi file hanno cache di un anno (`immutable`); le pagine HTML restano sempre fresche.
- **Sicurezza**: `vercel.json` imposta una Content-Security-Policy con `script-src` (solo file del sito, lo script inline dell'intro tramite hash e WebAssembly), `frame-ancestors 'self'`, `frame-src` limitato agli host usati (sito, *.vercel.app, Sketchfab, YouTube nocookie) e `Permissions-Policy`. Se cambi lo script inline nei template, la build si ferma e indica l'hash da aggiungere a `script-src`. Il visore 3D (`/projects/viewer/`) usa la stessa policy e importa `model-viewer` dal sito.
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

- Le pagine interne con lo sfondo tipografico usano una sola combinazione di glifi su un'unica griglia, un solo canvas e un solo orologio. Il muro (`glyph-field.mjs`) è lo strato 0; i posti vuoti della stessa griglia appartengono a due strati più profondi (`STRATA` in `glyph-cells.mjs`: disegnati più piccoli e più tenui nella propria cella, nessuna sovrapposizione). Ogni glifo acceso, su qualsiasi strato, è una cella dello stesso campo: decodifica, colore, luce e dissolvenza hanno le stesse proprietà ovunque. `neon-depth.mjs` contiene solo le reazioni (hover irregolare, reazione a catena a click/tocco e impulsi, eco negli strati profondi, easter egg "memento"/5 tocchi) ed è eseguito nel tick del muro (`handle.tick`). Uguale su tutte le pagine, Home compresa; sfuma verso il contenuto con la maschera del margine; niente parallasse. Corretto in DEF12: in DEF10–11 il muro finiva per disegnare sul canvas degli strati, che lo cancellava a ogni frame (artefatti e scatti).
