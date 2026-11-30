// Canonical catalogue: edit content here, never through runtime overrides.
const freeze = (value) => {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
export const catalogue = freeze({
  config: {
    startUrl: '/start/',
    email: 'info@mementostudio.it',
  },
  categories: [
    {
      id: 'web',
      label: 'WEB DESIGN',
      titleUnits: 6.65,
      featured: [
        'sito',
        'landing',
        'ecommerce',
        'menu-digitale',
        'app-dedicata',
        'catalogo',
        'vetrina',
      ],
      services: [
        'sito',
        'landing',
        'ecommerce',
        'menu-digitale',
        'app-dedicata',
        'catalogo',
        'vetrina',
      ],
    },
    {
      id: '3d',
      label: '3D DESIGN',
      titleUnits: 5.7,
      featured: [
        'esperienza-digitale',
        'configuratore',
        'render-animazione',
        'showroom',
        'realta-aumentata',
        'modello-3d',
      ],
      services: [
        'esperienza-digitale',
        'configuratore',
        'render-animazione',
        'showroom',
        'realta-aumentata',
        'modello-3d',
      ],
    },
    {
      id: 'video',
      label: 'VIDEO',
      titleUnits: 3.1,
      featured: [
        'video-lancio',
        'video-aziendali',
        'video-esplicativi',
        'motion',
        'logo-animato',
        'video-social',
        'teaser',
        'trailer',
      ],
      services: [
        'video-lancio',
        'video-aziendali',
        'video-esplicativi',
        'motion',
        'logo-animato',
        'video-social',
        'teaser',
        'trailer',
      ],
    },
    {
      id: 'visual',
      label: 'VISUAL',
      titleUnits: 3.57,
      featured: ['foto-prodotti', 'foto-spazi', 'foto-food', 'foto-emozionali'],
      services: ['foto-prodotti', 'foto-spazi', 'foto-food', 'foto-emozionali'],
    },
    {
      id: 'design',
      label: 'DESIGN',
      titleUnits: 4.1,
      featured: [
        'grafiche-pubblicitarie',
        'template-social',
        'presentazione',
        'brochure',
        'menu-listini',
        'espositori',
      ],
      services: [
        'grafiche-pubblicitarie',
        'template-social',
        'presentazione',
        'brochure',
        'menu-listini',
        'espositori',
        'moduli',
      ],
    },
    {
      id: 'branding',
      label: 'BRANDING',
      titleUnits: 5.3,
      featured: ['branding', 'guida-brand', 'scatole', 'merchandising', 'insegne', 'grafica-spazi'],
      services: [
        'branding',
        'guida-brand',
        'scatole',
        'merchandising',
        'insegne',
        'grafica-spazi',
        'biglietti',
        'carta',
        'tessere',
        'gadget',
        'shopper',
        'etichette',
      ],
    },
  ],
  services: [
    {
      id: 'modello-3d',
      kind: 'service',
      title: 'Modello 3D',
      medium: 'digital',
      cover: 'modello-3d-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/modello-3d/01-servizio-v28',
          title: ['Modello 3D'],
          copy: [
            'Ricostruiamo il tuo prodotto in 3D.',
            'Per immagini, video e contenuti interattivi.',
          ],
          titleUnits: 5.4,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/modello-3d/02-cosa-ottieni-v28',
          title: ['Il prodotto in 3D.'],
          list: [
            'Il modello con geometria e dettagli del prodotto.',
            'Materiali e finiture digitali concordati.',
            'I file per immagini, video o interattività.',
          ],
          titleUnits: 7.2299,
        },
        {
          key: 'start',
          copy: [
            'Vuoi portare il tuo prodotto in digitale?',
            'Parliamone e definiamo il modello che ti serve.',
          ],
        },
      ],
    },
    {
      id: 'render-animazione',
      kind: 'service',
      title: 'Render & animazione 3D',
      medium: 'digital',
      cover: 'render-animazione-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/render-animazione/01-servizio-v28',
          title: ['Render &', 'animazione 3D.'],
          copy: [
            'Creiamo immagini e animazioni del prodotto.',
            'Per mostrarne materiali, dettagli e movimento.',
          ],
          titleUnits: 6.9214,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/render-animazione/02-cosa-ottieni-v28',
          title: ['Render e animazioni.'],
          list: [
            'Le immagini o sequenze animate concordate.',
            'Luce, inquadrature e finitura dei visual.',
            'File nei formati adatti ai canali previsti.',
          ],
          titleUnits: 9.1971,
        },
        {
          key: 'start',
          copy: [
            'Vuoi mostrare meglio il tuo prodotto?',
            'Valutiamo insieme immagini e animazioni.',
          ],
        },
      ],
    },
    {
      id: 'realta-aumentata',
      kind: 'service',
      title: 'Realtà aumentata',
      medium: 'digital',
      cover: 'realta-aumentata-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/realta-aumentata/01-servizio-v28',
          title: ['Realtà', 'aumentata.'],
          copy: [
            'Mostriamo il prodotto nello spazio del cliente.',
            'Dal telefono o tablet, sui device compatibili.',
          ],
          titleUnits: 5.0707,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/realta-aumentata/02-cosa-ottieni-v28',
          title: ['Il prodotto in AR.'],
          list: [
            'Il modello ottimizzato per la visione in AR.',
            'Una pagina o un accesso dedicato al prodotto.',
            'Verifica sui dispositivi scelti per il progetto.',
          ],
          titleUnits: 7.2269,
        },
        {
          key: 'start',
          copy: [
            'Vuoi far vedere come sta il tuo prodotto?',
            'Contattaci per valutare l’esperienza in AR.',
          ],
        },
      ],
    },
    {
      id: 'configuratore',
      kind: 'service',
      title: 'Configuratore di prodotto',
      medium: 'digital',
      cover: 'configuratore-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/configuratore/01-servizio-v28',
          title: ['Configuratore', 'di prodotto.'],
          copy: [
            'Realizziamo un configuratore del tuo prodotto.',
            'Per esplorare materiali, colori e varianti.',
          ],
          titleUnits: 6.2146,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/configuratore/02-cosa-ottieni-v28',
          title: ['Le varianti da scegliere.'],
          list: [
            'Un’interfaccia per esplorare il prodotto.',
            'Le opzioni e combinazioni concordate.',
            'Un percorso per richiedere informazioni.',
          ],
          titleUnits: 10.2749,
        },
        {
          key: 'start',
          copy: [
            'Il tuo prodotto ha più versioni possibili?',
            'Parliamone e valutiamo come farle scegliere.',
          ],
        },
      ],
    },
    {
      id: 'showroom',
      kind: 'service',
      title: 'Showroom interattivo',
      medium: 'digital',
      cover: 'showroom-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/showroom/01-servizio-v28',
          title: ['Showroom', 'interattivo.'],
          copy: [
            'Creiamo uno showroom digitale esplorabile.',
            'Per presentare i prodotti nel loro contesto.',
          ],
          titleUnits: 5.0261,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/showroom/02-cosa-ottieni-v28',
          title: ['Il tuo showroom online.'],
          list: [
            'Uno spazio digitale in cui muoversi.',
            'Schede prodotto e interazioni concordate.',
            'Un’esperienza adatta ai dispositivi previsti.',
          ],
          titleUnits: 10.1572,
        },
        {
          key: 'start',
          copy: [
            'Vuoi rendere esplorabile la tua offerta?',
            'Contattaci e valutiamo il tuo showroom.',
          ],
        },
      ],
    },
    {
      id: 'esperienza-digitale',
      kind: 'service',
      title: 'Esperienza digitale',
      medium: 'digital',
      cover: 'esperienza-digitale-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/esperienza-digitale/01-servizio-v28',
          title: ['Esperienza', 'digitale.'],
          copy: [
            'Creiamo un percorso online per il tuo brand.',
            'Con immagini, movimento e interazioni su misura.',
          ],
          titleUnits: 5.026,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/esperienza-digitale/02-cosa-ottieni-v28',
          title: ['Un percorso interattivo.'],
          list: [
            'Il concept e il racconto dell’esperienza.',
            'Le animazioni e le interazioni concordate.',
            'La realizzazione per i dispositivi previsti.',
          ],
          titleUnits: 10.2744,
        },
        {
          key: 'start',
          copy: [
            'Vuoi far esplorare il tuo brand in modo nuovo?',
            'Parliamone e definiamo il percorso adatto.',
          ],
        },
      ],
    },
    {
      id: 'landing',
      kind: 'service',
      title: 'Landing page',
      medium: 'digital',
      cover: 'landing-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/landing/01-servizio-v28',
          title: ['Landing', 'page.'],
          copy: [
            'Realizziamo una pagina per la tua offerta.',
            'Per guidare chi arriva verso il contatto.',
          ],
          titleUnits: 3.712,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/landing/02-cosa-ottieni-v28',
          title: ['La tua offerta online.'],
          list: [
            'Una pagina dedicata alla tua offerta.',
            'Layout per computer e smartphone.',
            'Un invito al contatto chiaro e accessibile.',
          ],
          titleUnits: 8.9507,
        },
        {
          key: 'start',
          copy: [
            'Hai un’offerta da presentare online?',
            'Parliamone e definiamo la pagina che serve.',
          ],
        },
      ],
    },
    {
      id: 'sito',
      kind: 'service',
      title: 'Sito web',
      medium: 'digital',
      cover: 'sito-v27',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/sito/01-servizio-v27',
          title: ['Sito', 'web.'],
          copy: [
            'Progettiamo e realizziamo il tuo sito web.',
            'Per mostrare ciò che fai e farti contattare.',
          ],
          titleUnits: 2.3781,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/sito/02-cosa-ottieni-v27',
          title: ['Il tuo sito, online.'],
          list: [
            'Pagine per presentare attività e servizi.',
            'Design per computer, tablet e smartphone.',
            'Percorsi chiari verso i tuoi contatti.',
          ],
          titleUnits: 7.2329,
        },
        {
          key: 'start',
          copy: [
            'Vuoi creare o rinnovare il tuo sito?',
            'Contattaci: valutiamo insieme il progetto.',
          ],
        },
      ],
    },
    {
      id: 'catalogo',
      kind: 'service',
      title: 'Catalogo online',
      medium: 'digital',
      cover: 'catalogo-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/catalogo/01-servizio-v28',
          title: ['Catalogo', 'online.'],
          copy: [
            'Realizziamo il catalogo online dei tuoi prodotti.',
            'Categorie e schede per esplorare l’offerta.',
          ],
          titleUnits: 4.1232,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/catalogo/02-cosa-ottieni-v28',
          title: ['Prodotti da esplorare.'],
          list: [
            'Il catalogo navigabile dei tuoi prodotti.',
            'Categorie, filtri e schede concordati.',
            'Un percorso per chiedere informazioni.',
          ],
          titleUnits: 9.4047,
        },
        {
          key: 'start',
          copy: [
            'Vuoi presentare meglio la tua offerta?',
            'Parliamone e organizziamo il catalogo.',
          ],
        },
      ],
    },
    {
      id: 'ecommerce',
      kind: 'service',
      title: 'E-commerce & gestionale',
      medium: 'digital',
      cover: 'ecommerce-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/ecommerce/01-servizio-v28',
          title: ['E-commerce', '& gestionale.'],
          copy: [
            'Realizziamo il tuo negozio online.',
            'Dai prodotti al pagamento, in un percorso chiaro.',
          ],
          titleUnits: 5.9264,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/ecommerce/02-cosa-ottieni-v28',
          title: ['Il tuo negozio online.'],
          list: [
            'Catalogo e schede dei tuoi prodotti.',
            'Carrello e percorso di acquisto configurati.',
            'I collegamenti gestionali concordati.',
          ],
          titleUnits: 8.9649,
        },
        {
          key: 'start',
          copy: [
            'Vuoi iniziare o migliorare le vendite online?',
            'Valutiamo insieme negozio e strumenti.',
          ],
        },
      ],
    },
    {
      id: 'vetrina',
      kind: 'service',
      title: 'Vetrina digitale',
      medium: 'digital',
      cover: 'vetrina-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/vetrina/01-servizio-v28',
          title: ['Vetrina', 'digitale.'],
          copy: [
            'Presentiamo la tua attività in una pagina.',
            'Orari, indicazioni e contatti facili da trovare.',
          ],
          titleUnits: 3.5163,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/vetrina/02-cosa-ottieni-v28',
          title: ['La tua pagina vetrina.'],
          list: [
            'Una pagina che presenta la tua attività.',
            'Orari e indicazioni organizzati.',
            'Collegamenti diretti ai tuoi contatti.',
          ],
          titleUnits: 9.3554,
        },
        {
          key: 'start',
          copy: [
            'Vuoi farti trovare con informazioni chiare?',
            'Parliamone e costruiamo la tua pagina.',
          ],
        },
      ],
    },
    {
      id: 'menu-digitale',
      kind: 'service',
      title: 'Menù digitale',
      medium: 'digital',
      cover: 'menu-digitale-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/menu-digitale/01-servizio-v28',
          title: ['Menù', 'digitale.'],
          copy: [
            'Realizziamo il menù online del tuo locale.',
            'Piatti e bevande, leggibili dal telefono.',
          ],
          titleUnits: 3.5163,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/menu-digitale/02-cosa-ottieni-v28',
          title: ['Il menù a portata di QR.'],
          list: [
            'Il menù consultabile da smartphone.',
            'Il link e il QR per accedere al menù.',
            'La struttura di aggiornamento concordata.',
          ],
          titleUnits: 10.12,
        },
        {
          key: 'start',
          copy: [
            'Vuoi rendere il tuo menù più accessibile?',
            'Parliamone e troviamo la struttura adatta.',
          ],
        },
      ],
    },
    {
      id: 'video-aziendali',
      kind: 'service',
      title: 'Video aziendali',
      medium: 'digital',
      cover: 'video-aziendali-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/video-aziendali/01-servizio-v28',
          title: ['Video', 'aziendali.'],
          copy: [
            'Realizziamo video che raccontano la tua attività.',
            'Spazi e lavorazioni mostrano come lavori.',
          ],
          titleUnits: 4.2445,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/video-aziendali/02-cosa-ottieni-v28',
          title: ['La tua attività in video.'],
          list: [
            'Il video completo, selezionato e montato.',
            'La lavorazione visiva e sonora concordata.',
            'I file pronti per i canali che utilizzi.',
          ],
          titleUnits: 9.6122,
        },
        {
          key: 'start',
          copy: [
            'Vuoi raccontare meglio la tua attività?',
            'Valutiamo insieme scene, messaggio e formati.',
          ],
        },
      ],
    },
    {
      id: 'video-esplicativi',
      kind: 'service',
      title: 'Video esplicativi',
      medium: 'digital',
      cover: 'video-esplicativi-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/video-esplicativi/01-servizio-v28',
          title: ['Video', 'esplicativi.'],
          copy: [
            'Spieghiamo prodotti e procedure con un video.',
            'Passaggi e funzioni diventano più chiari.',
          ],
          titleUnits: 4.6613,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/video-esplicativi/02-cosa-ottieni-v28',
          title: ['La spiegazione in video.'],
          list: [
            'Un video con i passaggi in ordine chiaro.',
            'Grafica e titoli che aiutano a capire.',
            'Le esportazioni previste dal progetto.',
          ],
          titleUnits: 10.5039,
        },
        {
          key: 'start',
          copy: [
            'Hai un prodotto o una procedura da spiegare?',
            'Parliamone e scegliamo come mostrarli.',
          ],
        },
      ],
    },
    {
      id: 'video-social',
      kind: 'service',
      title: 'Video social & reel',
      medium: 'digital',
      cover: 'video-social-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/video-social/01-servizio-v28',
          title: ['Video social', '& reel.'],
          copy: [
            'Creiamo video brevi per i tuoi canali social.',
            'Un messaggio leggibile anche da smartphone.',
          ],
          titleUnits: 5.4352,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/video-social/02-cosa-ottieni-v28',
          title: ['Video pronti per i social.'],
          list: [
            'I video montati nei formati concordati.',
            'Titoli e adattamenti previsti dal progetto.',
            'I file finali pronti per la pubblicazione.',
          ],
          titleUnits: 10.4216,
        },
        {
          key: 'start',
          copy: [
            'Vuoi dare forma ai tuoi prossimi contenuti?',
            'Valutiamo insieme messaggi e canali social.',
          ],
        },
      ],
    },
    {
      id: 'video-lancio',
      kind: 'service',
      title: 'Video di lancio',
      medium: 'digital',
      cover: 'video-lancio-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/video-lancio/01-servizio-v28',
          title: ['Video', 'di lancio.'],
          copy: [
            'Presentiamo un prodotto o una collezione in video.',
            'Mettiamo in evidenza ciò che li distingue.',
          ],
          titleUnits: 3.985,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/video-lancio/02-cosa-ottieni-v28',
          title: ['Il tuo lancio in video.'],
          list: [
            'Il video di lancio completo e montato.',
            'Titoli ed elementi grafici concordati.',
            'I file nei formati scelti per la campagna.',
          ],
          titleUnits: 8.7825,
        },
        {
          key: 'start',
          copy: [
            'Hai un prodotto o una collezione in arrivo?',
            'Valutiamo insieme come presentarli in video.',
          ],
        },
      ],
    },
    {
      id: 'teaser',
      kind: 'service',
      title: 'Teaser',
      medium: 'digital',
      cover: 'teaser-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/teaser/01-servizio-v28',
          title: ['Teaser.'],
          copy: [
            'Creiamo una breve anteprima del tuo progetto.',
            'Mostriamo l’essenziale per accendere curiosità.',
          ],
          titleUnits: 3.4946,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/teaser/02-cosa-ottieni-v28',
          title: ['La tua prima anteprima.'],
          list: [
            'Un teaser breve, selezionato e montato.',
            'I titoli e la chiusura concordati.',
            'I file per i canali di diffusione scelti.',
          ],
          titleUnits: 10.3034,
        },
        {
          key: 'start',
          copy: [
            'Stai per annunciare qualcosa di nuovo?',
            'Valutiamo insieme come creare l’attesa.',
          ],
        },
      ],
    },
    {
      id: 'motion',
      kind: 'service',
      title: 'Motion Graphics',
      medium: 'digital',
      cover: 'motion-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/motion/01-servizio-v28',
          title: ['Motion', 'Graphics.'],
          copy: [
            'Animiamo testi, forme ed elementi grafici.',
            'Per dare ritmo a video, schermi e contenuti.',
          ],
          titleUnits: 4.3522,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/motion/02-cosa-ottieni-v28',
          title: ['Le tue grafiche animate.'],
          list: [
            'Le sequenze animate previste dal progetto.',
            'Le versioni in loop, quando concordate.',
            'I file nei formati adatti ai tuoi canali.',
          ],
          titleUnits: 10.5425,
        },
        {
          key: 'start',
          copy: [
            'Vuoi dare movimento alla tua comunicazione?',
            'Valutiamo insieme contenuti e applicazioni.',
          ],
        },
      ],
    },
    {
      id: 'foto-prodotti',
      kind: 'service',
      title: 'Foto prodotti e servizi',
      medium: 'digital',
      cover: 'foto-prodotti-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/foto-prodotti/01-servizio-v28',
          title: ['Foto prodotti', 'e servizi.'],
          copy: [
            'Fotografiamo prodotti, materiali e dettagli.',
            'Per rendere chiaro ciò che proponi.',
          ],
          titleUnits: 5.722,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/foto-prodotti/02-cosa-ottieni-v28',
          title: ['Le tue foto di prodotto.'],
          list: [
            'Scatti selezionati e lavorati con cura.',
            'Una serie coerente per luce e composizione.',
            'File nei formati concordati per web e stampa.',
          ],
          titleUnits: 9.9474,
        },
        {
          key: 'start',
          copy: [
            'Vuoi presentare meglio i tuoi prodotti?',
            'Parliamo delle immagini che ti servono.',
          ],
        },
      ],
    },
    {
      id: 'foto-spazi',
      kind: 'service',
      title: 'Foto di spazi e ambienti',
      medium: 'digital',
      cover: 'foto-spazi-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/foto-spazi/01-servizio-v28',
          title: ['Foto di spazi', 'e ambienti.'],
          copy: [
            'Fotografiamo interni, esterni e dettagli.',
            'Per far percepire il carattere dei tuoi spazi.',
          ],
          titleUnits: 5.6494,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/foto-spazi/02-cosa-ottieni-v28',
          title: ['I tuoi spazi, in foto.'],
          list: [
            'Fotografie selezionate e post-prodotte.',
            'Viste d’insieme e dettagli degli ambienti.',
            'File pronti per i canali di utilizzo scelti.',
          ],
          titleUnits: 8.0955,
        },
        {
          key: 'start',
          copy: [
            'Il tuo spazio merita immagini all’altezza?',
            'Valutiamo insieme come raccontarlo.',
          ],
        },
      ],
    },
    {
      id: 'foto-emozionali',
      kind: 'service',
      title: 'Foto emozionali',
      medium: 'digital',
      cover: 'foto-emozionali-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/foto-emozionali/01-servizio-v28',
          title: ['Foto', 'emozionali.'],
          copy: [
            'Creiamo immagini attorno al tuo messaggio.',
            'Per dare carattere alla tua campagna.',
          ],
          titleUnits: 5.1163,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/foto-emozionali/02-cosa-ottieni-v28',
          title: ['Immagini di campagna.'],
          list: [
            'Un concept visivo condiviso con il brand.',
            'Le immagini della campagna lavorate.',
            'Gli adattamenti nei formati concordati.',
          ],
          titleUnits: 10.2167,
        },
        {
          key: 'start',
          copy: [
            'Quale sensazione deve lasciare il tuo brand?',
            'Parliamo delle immagini per comunicarla.',
          ],
        },
      ],
    },
    {
      id: 'template-social',
      kind: 'service',
      title: 'Template social',
      medium: 'digital',
      cover: 'template-social-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/template-social/01-servizio-v28',
          title: ['Template', 'social.'],
          copy: [
            'Creiamo modelli grafici per post e storie.',
            'Per pubblicare contenuti sempre riconoscibili.',
          ],
          titleUnits: 4.3279,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/template-social/02-cosa-ottieni-v28',
          title: ['Modelli da riutilizzare.'],
          list: [
            'Una serie di layout coordinati al brand.',
            'Modelli modificabili nello strumento scelto.',
            'Indicazioni essenziali per utilizzarli.',
          ],
          titleUnits: 9.4101,
        },
        {
          key: 'start',
          copy: [
            'Vuoi rendere più coerenti i tuoi social?',
            'Contattaci e definiamo i modelli che ti servono.',
          ],
        },
      ],
    },
    {
      id: 'grafiche-pubblicitarie',
      kind: 'service',
      title: 'Grafiche pubblicitarie',
      medium: 'digital',
      cover: 'grafiche-pubblicitarie-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/grafiche-pubblicitarie/01-servizio-v28',
          title: ['Grafiche', 'pubblicitarie.'],
          copy: [
            'Progettiamo il visual della tua campagna.',
            'Un messaggio chiaro, nei formati che ti servono.',
          ],
          titleUnits: 5.6742,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/grafiche-pubblicitarie/02-cosa-ottieni-v28',
          title: ['Il visual della campagna.'],
          list: [
            'Il visual che presenta la tua offerta.',
            'Gli adattamenti per i canali concordati.',
            'I file pronti per pubblicazione o stampa.',
          ],
          titleUnits: 10.6085,
        },
        {
          key: 'start',
          copy: [
            'Hai un’offerta o un evento da comunicare?',
            'Parliamone e scegliamo i formati più adatti.',
          ],
        },
      ],
    },
    {
      id: 'insegne',
      kind: 'service',
      title: 'Insegne e vetrofanie',
      medium: 'physical',
      cover: 'insegne-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/insegne/01-servizio-v28',
          title: ['Insegne e', 'vetrofanie.'],
          copy: [
            'Disegniamo insegne e grafiche per le vetrine.',
            'Per far riconoscere la tua attività dall’esterno.',
          ],
          titleUnits: 4.8122,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/insegne/02-cosa-ottieni-v28',
          title: ['Il progetto d’insegna.'],
          list: [
            'La proposta grafica sulle tue superfici.',
            'Gli adattamenti alle misure concordate.',
            'I file esecutivi da consegnare al fornitore.',
          ],
          titleUnits: 9.1716,
        },
        {
          key: 'start',
          copy: [
            'La tua attività si riconosce dalla strada?',
            'Studiamo insieme insegna e vetrina.',
          ],
        },
      ],
    },
    {
      id: 'espositori',
      kind: 'service',
      title: 'Espositori e fiere',
      medium: 'physical',
      cover: 'espositori-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/espositori/01-servizio-v28',
          title: ['Espositori', 'e fiere.'],
          copy: [
            'Progettiamo grafiche per pannelli e fondali.',
            'Per coordinare il tuo stand e farlo riconoscere.',
          ],
          titleUnits: 4.4303,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/espositori/02-cosa-ottieni-v28',
          title: ['Le grafiche del tuo stand.'],
          list: [
            'Una grafica coerente per l’allestimento.',
            'Gli adattamenti ai supporti scelti.',
            'I file esecutivi pronti per la produzione.',
          ],
          titleUnits: 11.0416,
        },
        {
          key: 'start',
          copy: [
            'Stai preparando una fiera o un allestimento?',
            'Parliamo dei supporti e del messaggio da mostrare.',
          ],
        },
      ],
    },
    {
      id: 'grafica-spazi',
      kind: 'service',
      title: 'Grafica per gli spazi',
      medium: 'physical',
      cover: 'grafica-spazi-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/grafica-spazi/01-servizio-v28',
          title: ['Grafica', 'per gli spazi.'],
          copy: [
            'Progettiamo grafiche e segnaletica d’ambiente.',
            'Per dare identità e orientamento ai tuoi spazi.',
          ],
          titleUnits: 5.5727,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/grafica-spazi/02-cosa-ottieni-v28',
          title: ['Identità negli spazi.'],
          list: [
            'Un concept grafico per i tuoi ambienti.',
            'Le grafiche e la segnaletica concordate.',
            'File sulle misure richieste dal fornitore.',
          ],
          titleUnits: 8.3515,
        },
        {
          key: 'start',
          copy: [
            'Vuoi rendere riconoscibili i tuoi ambienti?',
            'Valutiamo superfici, grafiche e percorsi.',
          ],
        },
      ],
    },
    {
      id: 'branding',
      kind: 'service',
      title: 'Branding & restyling',
      medium: 'digital',
      cover: 'branding-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/branding/01-servizio-v28',
          title: ['Branding &', 'restyling.'],
          copy: [
            'Progettiamo il marchio e la tua identità visiva.',
            'Per rendere riconoscibile la tua attività.',
          ],
          titleUnits: 4.9569,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/branding/02-cosa-ottieni-v28',
          title: ['La tua identità.'],
          list: [
            'Il marchio e le sue versioni concordate.',
            'Palette e caratteri scelti per il tuo brand.',
            'I file per le applicazioni previste.',
          ],
          titleUnits: 6.4069,
        },
        {
          key: 'start',
          copy: [
            'Vuoi creare o rinnovare il tuo brand?',
            'Parliamone e valutiamo la direzione insieme.',
          ],
        },
      ],
    },
    {
      id: 'guida-brand',
      kind: 'service',
      title: 'Guida del brand',
      medium: 'digital',
      cover: 'guida-brand-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/guida-brand/01-servizio-v28',
          title: ['Guida', 'del brand.'],
          copy: [
            'Raccogliamo le regole visive del tuo brand.',
            'Per applicarlo con coerenza su ogni supporto.',
          ],
          titleUnits: 4.5339,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/guida-brand/02-cosa-ottieni-v28',
          title: ['Le regole del brand.'],
          list: [
            'Una guida digitale da consultare e condividere.',
            'Le indicazioni per logo, colori e caratteri.',
            'Esempi sui supporti concordati.',
          ],
          titleUnits: 8.7583,
        },
        {
          key: 'start',
          copy: [
            'Il tuo brand viene applicato in modi diversi?',
            'Contattaci: valutiamo quali regole servono.',
          ],
        },
      ],
    },
    {
      id: 'presentazione',
      kind: 'service',
      title: 'Presentazione aziendale',
      medium: 'digital',
      cover: 'presentazione-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/presentazione/01-servizio-v28',
          title: ['Presentazione', 'aziendale.'],
          copy: [
            'Creiamo slide per attività, progetti e offerte.',
            'Per accompagnare il tuo racconto con chiarezza.',
          ],
          titleUnits: 6.4157,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/presentazione/02-cosa-ottieni-v28',
          title: ['Le tue slide coordinate.'],
          list: [
            'Una presentazione coerente con il brand.',
            'Contenuti ordinati in una sequenza chiara.',
            'I file nel formato digitale concordato.',
          ],
          titleUnits: 10.1444,
        },
        {
          key: 'start',
          copy: [
            'Devi presentare un’attività o un progetto?',
            'Parliamone e diamo ordine al tuo racconto.',
          ],
        },
      ],
    },
    {
      id: 'menu-listini',
      kind: 'service',
      title: 'Menù & listini',
      medium: 'physical',
      cover: 'menu-listini-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/menu-listini/01-servizio-v28',
          title: ['Menù', '& listini.'],
          copy: [
            'Impaginiamo piatti, prodotti, servizi e prezzi.',
            'Per trovare subito ciò che la tua attività offre.',
          ],
          titleUnits: 3.3614,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/menu-listini/02-cosa-ottieni-v28',
          title: ['La tua offerta in ordine.'],
          list: [
            'Il progetto grafico del menù o listino.',
            'Le pagine con i contenuti forniti e verificati.',
            'I file per stampa o consultazione digitale.',
          ],
          titleUnits: 10.0687,
        },
        {
          key: 'start',
          copy: [
            'Il tuo menù o listino va creato o rinnovato?',
            'Parliamone e rendiamo più chiara la tua offerta.',
          ],
        },
      ],
    },
    {
      id: 'brochure',
      kind: 'service',
      title: 'Cataloghi & brochure',
      medium: 'physical',
      cover: 'brochure-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/brochure/01-servizio-v28',
          title: ['Cataloghi', '& brochure.'],
          copy: [
            'Impaginiamo prodotti, servizi e collezioni.',
            'Per presentare la tua offerta, pagina dopo pagina.',
          ],
          titleUnits: 5.254,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/brochure/02-cosa-ottieni-v28',
          title: ['La tua offerta da sfogliare.'],
          list: [
            'Un impaginato completo di testi e immagini.',
            'Un PDF per la consultazione digitale.',
            'Gli esecutivi per la stampa concordata.',
          ],
          titleUnits: 11.3812,
        },
        {
          key: 'start',
          copy: [
            'Hai un’offerta da raccogliere in un catalogo?',
            'Contattaci e valutiamo formato e contenuti.',
          ],
        },
      ],
    },
    {
      id: 'biglietti',
      kind: 'service',
      title: 'Biglietti da visita',
      medium: 'physical',
      cover: 'biglietti-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/biglietti/01-servizio-v28',
          title: ['Biglietti', 'da visita.'],
          copy: [
            'Progettiamo biglietti con nome, ruolo e contatti.',
            'Per lasciare un riferimento chiaro e riconoscibile.',
          ],
          titleUnits: 3.9611,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/biglietti/02-cosa-ottieni-v28',
          title: ['I tuoi contatti, pronti.'],
          list: [
            'Il layout del fronte e del retro.',
            'Le personalizzazioni concordate.',
            'Gli esecutivi pronti per la stampa.',
          ],
          titleUnits: 8.7906,
        },
        {
          key: 'start',
          copy: [
            'Vuoi creare o rinnovare i tuoi biglietti?',
            'Parliamone e scegliamo formato e finitura.',
          ],
        },
      ],
    },
    {
      id: 'carta',
      kind: 'service',
      title: 'Carta intestata',
      medium: 'physical',
      cover: 'carta-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/carta/01-servizio-v28',
          title: ['Carta', 'intestata.'],
          copy: [
            'Progettiamo l’intestazione dei tuoi documenti.',
            'Per rendere riconoscibili lettere e comunicazioni.',
          ],
          titleUnits: 4.1023,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/carta/02-cosa-ottieni-v28',
          title: ['Documenti coordinati.'],
          list: [
            'Il layout della carta intestata.',
            'La versione digitale concordata.',
            'I file per la stampa, se prevista.',
          ],
          titleUnits: 9.6698,
        },
        {
          key: 'start',
          copy: [
            'I tuoi documenti riflettono la tua identità?',
            'Contattaci e valutiamo come coordinarli.',
          ],
        },
      ],
    },
    {
      id: 'moduli',
      kind: 'service',
      title: 'Moduli & strumenti',
      medium: 'physical',
      cover: 'moduli-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/moduli/01-servizio-v28',
          title: ['Moduli', '& strumenti.'],
          copy: [
            'Disegniamo moduli per il lavoro quotidiano.',
            'Campi ordinati, informazioni facili da compilare.',
          ],
          titleUnits: 5.3387,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/moduli/02-cosa-ottieni-v28',
          title: ['Moduli pronti all’uso.'],
          list: [
            'I moduli operativi impaginati.',
            'Una struttura di compilazione chiara.',
            'I file per gli utilizzi concordati.',
          ],
          titleUnits: 9.0004,
        },
        {
          key: 'start',
          copy: [
            'I tuoi documenti sono difficili da compilare?',
            'Contattaci e valutiamo come organizzarli.',
          ],
        },
      ],
    },
    {
      id: 'merchandising',
      kind: 'service',
      title: 'Merchandising & kit brand',
      medium: 'physical',
      cover: 'merchandising-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/merchandising/01-servizio-v28',
          title: ['Merchandising &', 'kit brand.'],
          copy: [
            'Portiamo il tuo brand su capi e accessori.',
            'Per coordinare il team, gli eventi e i kit.',
          ],
          titleUnits: 7.5038,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/merchandising/02-cosa-ottieni-v28',
          title: ['Il tuo kit coordinato.'],
          list: [
            'Le proposte grafiche sui supporti scelti.',
            'Le applicazioni del marchio concordate.',
            'I file pronti per il tuo fornitore.',
          ],
          titleUnits: 8.5185,
        },
        {
          key: 'start',
          copy: [
            'Vuoi coordinare capi e accessori del team?',
            'Contattaci: valutiamo il kit adatto.',
          ],
        },
      ],
    },
    {
      id: 'tessere',
      kind: 'service',
      title: 'Gift card & tessere NFC',
      medium: 'physical',
      cover: 'tessere-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/tessere/01-servizio-v28',
          title: ['Gift card &', 'tessere NFC.'],
          copy: [
            'Disegniamo gift card e tessere coordinate.',
            'Con collegamento NFC quando previsto.',
          ],
          titleUnits: 5.847,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/tessere/02-cosa-ottieni-v28',
          title: ['Le tue card coordinate.'],
          list: [
            'La grafica di card e tessere su misura.',
            'I file esecutivi per la produzione.',
            'Il link NFC verificato, se previsto.',
          ],
          titleUnits: 10.1201,
        },
        {
          key: 'start',
          copy: [
            'Ti servono gift card o tessere per i clienti?',
            'Parliamone e scegliamo come utilizzarle.',
          ],
        },
      ],
    },
    {
      id: 'gadget',
      kind: 'service',
      title: 'Gadget & regali aziendali',
      medium: 'physical',
      cover: 'gadget-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/gadget/01-servizio-v28',
          title: ['Gadget &', 'regali aziendali.'],
          copy: [
            'Personalizziamo oggetti e regali aziendali.',
            'Per lasciare un ricordo legato al tuo brand.',
          ],
          titleUnits: 6.7943,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/gadget/02-cosa-ottieni-v28',
          title: ['Regali con il tuo brand.'],
          list: [
            'Una proposta di oggetti da personalizzare.',
            'Le grafiche coordinate della serie.',
            'I file per i fornitori concordati.',
          ],
          titleUnits: 9.8956,
        },
        {
          key: 'start',
          copy: [
            'Vuoi un regalo riconoscibile e coerente?',
            'Contattaci: valutiamo oggetti e personalizzazione.',
          ],
        },
      ],
    },
    {
      id: 'scatole',
      kind: 'service',
      title: 'Scatole & confezioni',
      medium: 'physical',
      cover: 'scatole-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/scatole/01-servizio-v28',
          title: ['Scatole &', 'confezioni.'],
          copy: [
            'Progettiamo la grafica delle tue confezioni.',
            'Per dare identità e chiarezza ai prodotti.',
          ],
          titleUnits: 4.962,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/scatole/02-cosa-ottieni-v28',
          title: ['Il tuo packaging.'],
          list: [
            'La grafica esterna e interna concordata.',
            'L’impaginazione sulla fustella fornita.',
            'I file esecutivi per la produzione.',
          ],
          titleUnits: 7.2244,
        },
        {
          key: 'start',
          copy: [
            'Il tuo prodotto merita una confezione curata?',
            'Parliamone: valutiamo formato e grafica.',
          ],
        },
      ],
    },
    {
      id: 'shopper',
      kind: 'service',
      title: 'Shopper & sacchetti',
      medium: 'physical',
      cover: 'shopper-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/shopper/01-servizio-v28',
          title: ['Shopper &', 'sacchetti.'],
          copy: [
            'Disegniamo borse e sacchetti con il tuo brand.',
            'Per accompagnare acquisti, prodotti e regali.',
          ],
          titleUnits: 4.7869,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/shopper/02-cosa-ottieni-v28',
          title: ['La tua shopper.'],
          list: [
            'La proposta grafica coordinata al brand.',
            'Gli adattamenti ai formati concordati.',
            'I file esecutivi per la produzione.',
          ],
          titleUnits: 6.9031,
        },
        {
          key: 'start',
          copy: [
            'Vuoi curare anche la consegna dei prodotti?',
            'Parliamone: valutiamo shopper e sacchetti.',
          ],
        },
      ],
    },
    {
      id: 'etichette',
      kind: 'service',
      title: 'Etichette & cartellini',
      medium: 'physical',
      cover: 'etichette-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/etichette/01-servizio-v28',
          title: ['Etichette &', 'cartellini.'],
          copy: [
            'Progettiamo etichette e cartellini coordinati.',
            'Per riconoscere il prodotto e leggerne i dettagli.',
          ],
          titleUnits: 4.8,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/etichette/02-cosa-ottieni-v28',
          title: ['Etichette coordinate.'],
          list: [
            'La grafica di etichette o cartellini.',
            'Le varianti per le referenze concordate.',
            'I file nel formato richiesto dal fornitore.',
          ],
          titleUnits: 9.0366,
        },
        {
          key: 'start',
          copy: [
            'Le informazioni sul prodotto sono poco chiare?',
            'Contattaci: valutiamo grafica e formati.',
          ],
        },
      ],
    },
    {
      id: 'trailer',
      kind: 'service',
      title: 'Trailer',
      medium: 'digital',
      cover: 'trailer-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/trailer/01-servizio-v28',
          title: ['Trailer.'],
          copy: [
            'Montiamo i momenti chiave del tuo progetto.',
            'Un’anteprima che ne racconta tono e contenuto.',
          ],
          titleUnits: 3.1701,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/trailer/02-cosa-ottieni-v28',
          title: ['Il trailer del progetto.'],
          list: [
            'Il trailer completo, selezionato e montato.',
            'I titoli e la struttura narrativa concordati.',
            'Le versioni per i canali di diffusione scelti.',
          ],
          titleUnits: 8.8729,
        },
        {
          key: 'start',
          copy: [
            'Hai un progetto da presentare al pubblico?',
            'Valutiamo insieme come costruirne il trailer.',
          ],
        },
      ],
    },
    {
      id: 'logo-animato',
      kind: 'service',
      title: 'Logo animato',
      medium: 'digital',
      cover: 'logo-animato-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/logo-animato/01-servizio-v28',
          title: ['Logo', 'animato.'],
          copy: ['Diamo movimento al tuo marchio.', 'Per aperture e chiusure video riconoscibili.'],
          titleUnits: 3.9318,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/logo-animato/02-cosa-ottieni-v28',
          title: ['Il tuo logo in movimento.'],
          list: [
            'L’animazione realizzata sul tuo marchio.',
            'Le versioni per sfondi e formati concordati.',
            'I file pronti da inserire nei tuoi contenuti.',
          ],
          titleUnits: 10.6334,
        },
        {
          key: 'start',
          copy: [
            'Vuoi rendere il tuo marchio riconoscibile in video?',
            'Valutiamo insieme il movimento più adatto.',
          ],
        },
      ],
    },
    {
      id: 'foto-food',
      kind: 'service',
      title: 'Fotografia food',
      medium: 'digital',
      cover: 'foto-food-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/foto-food/01-servizio-v28',
          title: ['Fotografia', 'food.'],
          copy: [
            'Fotografiamo i tuoi piatti e le tue bevande.',
            'Per mostrare ingredienti, gusto e consistenze.',
          ],
          titleUnits: 4.6223,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/foto-food/02-cosa-ottieni-v28',
          title: ['Il tuo menù, in foto.'],
          list: [
            'Fotografie selezionate e post-prodotte.',
            'Uno stile coerente con il tuo locale.',
            'File nei formati concordati per i tuoi canali.',
          ],
          titleUnits: 8.3134,
        },
        {
          key: 'start',
          copy: [
            'Vuoi far scegliere i tuoi piatti a colpo d’occhio?',
            'Valutiamo gli scatti adatti al tuo locale.',
          ],
        },
      ],
    },
    {
      id: 'app-dedicata',
      kind: 'service',
      title: 'App dedicata',
      medium: 'digital',
      cover: 'app-dedicata-v28',
      slides: [
        {
          key: 'result',
          label: 'Il servizio',
          image: 'item-masters/app-dedicata/01-servizio-v28',
          title: ['App', 'dedicata.'],
          copy: [
            'Sviluppiamo un’applicazione per la tua attività.',
            'Funzioni pensate per i tuoi utenti o il team.',
          ],
          titleUnits: 4.1877,
        },
        {
          key: 'outputs',
          label: 'Cosa ottieni',
          image: 'item-masters/app-dedicata/02-cosa-ottieni-v28',
          title: ['La tua app su misura.'],
          list: [
            'Il progetto dell’esperienza utente.',
            'Le interfacce e le funzioni concordate.',
            'L’app sviluppata per il contesto previsto.',
          ],
          titleUnits: 9.3509,
        },
        {
          key: 'start',
          copy: [
            'Hai un’attività da semplificare con un’app?',
            'Parliamone e definiamo cosa deve fare.',
          ],
        },
      ],
    },
  ],
  bundles: [
    {
      id: 'b-online',
      kind: 'bundle',
      title: 'Brand online',
      includes: 'Branding + sito web',
      cover: 'bundles-v29/b-online/hero',
      covers: ['branding', 'sito'],
      slides: [
        {
          key: 'result',
          label: 'Il bundle',
          title: ['Brand', 'online'],
          titleUnits: 2.8239,
          image: 'bundles-v29/b-online/hero',
          copy: ['Identità e sito, progettati insieme.'],
          includes: ['branding', 'sito'],
        },
        {
          key: 'components',
          label: 'I servizi inclusi',
          title: ['2 servizi. Un progetto.'],
          titleUnits: 9.627,
          intro: 'Apri un servizio e scopri cosa realizziamo.',
          components: [
            {
              id: 'branding',
              role: 'Marchio, colori e caratteri.',
            },
            {
              id: 'sito',
              role: 'Pagine, contenuti e contatti.',
            },
          ],
          scope: 'Testi e contenuti del sito seguono la stessa identità.',
        },
        {
          key: 'start',
          copy: [
            'Vuoi costruire la tua presenza online?',
            'Valutiamo insieme identità, sito e priorità.',
          ],
        },
      ],
    },
    {
      id: 'b-lancio',
      kind: 'bundle',
      title: 'Lancio prodotto',
      includes: 'Fotografia + video + landing + grafiche',
      cover: 'bundles-v29/b-lancio/hero',
      covers: ['foto-emozionali', 'video-lancio', 'landing', 'grafiche-pubblicitarie'],
      slides: [
        {
          key: 'result',
          label: 'Il bundle',
          title: ['Lancio', 'prodotto'],
          titleUnits: 3.9354,
          image: 'bundles-v29/b-lancio/hero',
          copy: ['Tutto per presentare il tuo prodotto.'],
          includes: ['foto-emozionali', 'video-lancio', 'landing', 'grafiche-pubblicitarie'],
        },
        {
          key: 'components',
          label: 'I servizi inclusi',
          title: ['4 servizi. Un progetto.'],
          titleUnits: 9.6651,
          intro: 'Apri un servizio e scopri cosa realizziamo.',
          components: [
            {
              id: 'foto-emozionali',
              role: 'L’immagine che identifica il lancio.',
            },
            {
              id: 'video-lancio',
              role: 'Il prodotto e ciò che lo distingue.',
            },
            {
              id: 'landing',
              role: 'Una pagina dedicata alla novità.',
            },
            {
              id: 'grafiche-pubblicitarie',
              role: 'I formati per annunci e social.',
            },
          ],
          scope: 'Concept e formati coordinati per i canali concordati.',
        },
        {
          key: 'start',
          copy: ['Hai un prodotto da presentare?', 'Definiamo insieme contenuti, canali e tempi.'],
        },
      ],
    },
    {
      id: 'b-identita',
      kind: 'bundle',
      title: 'Identità coordinata',
      includes: 'Branding + guida del brand',
      cover: 'bundles-v29/b-identita/hero',
      covers: ['branding', 'guida-brand'],
      slides: [
        {
          key: 'result',
          label: 'Il bundle',
          title: ['Identità', 'coordinata'],
          titleUnits: 4.8315,
          image: 'bundles-v29/b-identita/hero',
          copy: ['Un’identità riconoscibile, pronta da usare.'],
          includes: ['branding', 'guida-brand'],
        },
        {
          key: 'components',
          label: 'I servizi inclusi',
          title: ['2 servizi. Un progetto.'],
          titleUnits: 9.627,
          intro: 'Apri un servizio e scopri cosa realizziamo.',
          components: [
            {
              id: 'branding',
              role: 'Marchio e linguaggio visivo.',
            },
            {
              id: 'guida-brand',
              role: 'Regole e applicazioni dell’identità.',
            },
          ],
          scope: 'Le applicazioni iniziali si definiscono sul tuo progetto.',
        },
        {
          key: 'start',
          copy: [
            'Vuoi creare o rinnovare la tua identità?',
            'Raccontaci l’attività e dove vuoi portarla.',
          ],
        },
      ],
    },
    {
      id: 'b-apertura',
      kind: 'bundle',
      title: 'Apertura o rinnovo',
      includes: 'Branding + insegne + sito web',
      cover: 'bundles-v29/b-apertura/hero',
      covers: ['branding', 'insegne', 'sito'],
      slides: [
        {
          key: 'result',
          label: 'Il bundle',
          title: ['Apertura', 'o rinnovo'],
          titleUnits: 4.2699,
          image: 'bundles-v29/b-apertura/hero',
          copy: ['La tua attività, nello spazio e online.'],
          includes: ['branding', 'insegne', 'sito'],
        },
        {
          key: 'components',
          label: 'I servizi inclusi',
          title: ['3 servizi. Un progetto.'],
          titleUnits: 9.6357,
          intro: 'Apri un servizio e scopri cosa realizziamo.',
          components: [
            {
              id: 'branding',
              role: 'L’identità della tua attività.',
            },
            {
              id: 'insegne',
              role: 'Grafica per insegne e vetrofanie.',
            },
            {
              id: 'sito',
              role: 'Informazioni, servizi e contatti online.',
            },
          ],
          scope: 'Produzione fisica e posa si concordano separatamente.',
        },
        {
          key: 'start',
          copy: [
            'Stai aprendo o rinnovando la tua attività?',
            'Valutiamo insieme spazi, materiali e presenza online.',
          ],
        },
      ],
    },
    {
      id: 'b-campagna',
      kind: 'bundle',
      title: 'Campagna promozionale',
      includes: 'Fotografia + grafiche + landing',
      cover: 'bundles-v29/b-campagna/hero',
      covers: ['foto-emozionali', 'grafiche-pubblicitarie', 'landing'],
      slides: [
        {
          key: 'result',
          label: 'Il bundle',
          title: ['Campagna', 'promozionale'],
          titleUnits: 6.1482,
          image: 'bundles-v29/b-campagna/hero',
          copy: ['Una campagna coordinata, su più canali.'],
          includes: ['foto-emozionali', 'grafiche-pubblicitarie', 'landing'],
        },
        {
          key: 'components',
          label: 'I servizi inclusi',
          title: ['3 servizi. Un progetto.'],
          titleUnits: 9.6357,
          intro: 'Apri un servizio e scopri cosa realizziamo.',
          components: [
            {
              id: 'foto-emozionali',
              role: 'L’immagine guida della campagna.',
            },
            {
              id: 'grafiche-pubblicitarie',
              role: 'Adattamenti per digitale e stampa.',
            },
            {
              id: 'landing',
              role: 'Una pagina per approfondire l’offerta.',
            },
          ],
          scope: 'Spazi pubblicitari e gestione annunci si concordano a parte.',
        },
        {
          key: 'start',
          copy: [
            'Hai un’offerta o un evento da promuovere?',
            'Scegliamo insieme il messaggio e i contenuti.',
          ],
        },
      ],
    },
    {
      id: 'b-social',
      kind: 'bundle',
      title: 'Presenza continuativa',
      includes: 'Template social + video social',
      cover: 'bundles-v29/b-social/hero',
      covers: ['template-social', 'video-social'],
      slides: [
        {
          key: 'result',
          label: 'Il bundle',
          title: ['Presenza', 'continuativa'],
          titleUnits: 5.4575,
          image: 'bundles-v29/b-social/hero',
          copy: ['Contenuti coerenti, con continuità.'],
          includes: ['template-social', 'video-social'],
        },
        {
          key: 'components',
          label: 'I servizi inclusi',
          title: ['2 servizi. Un progetto.'],
          titleUnits: 9.627,
          intro: 'Apri un servizio e scopri cosa realizziamo.',
          components: [
            {
              id: 'template-social',
              role: 'Una base per post e storie coerenti.',
            },
            {
              id: 'video-social',
              role: 'Video brevi per prodotti e novità.',
            },
          ],
          scope: 'Quantità, frequenza e aggiornamenti si definiscono insieme.',
        },
        {
          key: 'start',
          copy: [
            'Vuoi dare continuità ai tuoi contenuti?',
            'Valutiamo insieme canali, materiali e frequenza.',
          ],
        },
      ],
    },
  ],
});
