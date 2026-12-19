import { isEnglish, translator } from '../../js/lang.mjs';
// Canonical catalogue: edit content here, never through runtime overrides.
const freeze = (value) => {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
const source = freeze({
  "config": {
    "startUrl": "/start/",
    "email": "info@mementostudio.it"
  },
  "categories": [
    {
      "id": "web",
      "label": "WEB DESIGN",
      "titleUnits": 6.65,
      "featured": [
        "sito",
        "landing",
        "ecommerce",
        "menu-digitale",
        "app-dedicata",
        "catalogo",
        "vetrina"
      ],
      "services": [
        "sito",
        "landing",
        "ecommerce",
        "menu-digitale",
        "app-dedicata",
        "catalogo",
        "vetrina"
      ]
    },
    {
      "id": "3d",
      "label": "3D DESIGN",
      "titleUnits": 5.7,
      "featured": [
        "esperienza-digitale",
        "configuratore",
        "render-animazione",
        "showroom",
        "realta-aumentata",
        "modello-3d"
      ],
      "services": [
        "esperienza-digitale",
        "configuratore",
        "render-animazione",
        "showroom",
        "realta-aumentata",
        "modello-3d"
      ]
    },
    {
      "id": "video",
      "label": "VIDEO",
      "titleUnits": 3.1,
      "featured": [
        "video-lancio",
        "video-aziendali",
        "video-esplicativi",
        "motion",
        "logo-animato",
        "video-social",
        "teaser",
        "trailer"
      ],
      "services": [
        "video-lancio",
        "video-aziendali",
        "video-esplicativi",
        "motion",
        "logo-animato",
        "video-social",
        "teaser",
        "trailer"
      ]
    },
    {
      "id": "visual",
      "label": "VISUAL",
      "titleUnits": 3.57,
      "featured": [
        "foto-prodotti",
        "foto-spazi",
        "foto-food",
        "foto-emozionali"
      ],
      "services": [
        "foto-prodotti",
        "foto-spazi",
        "foto-food",
        "foto-emozionali"
      ]
    },
    {
      "id": "design",
      "label": "DESIGN",
      "titleUnits": 4.1,
      "featured": [
        "grafiche-pubblicitarie",
        "template-social",
        "presentazione",
        "brochure",
        "menu-listini",
        "espositori"
      ],
      "services": [
        "grafiche-pubblicitarie",
        "template-social",
        "presentazione",
        "brochure",
        "menu-listini",
        "espositori",
        "moduli"
      ]
    },
    {
      "id": "branding",
      "label": "BRANDING",
      "titleUnits": 5.3,
      "featured": [
        "branding",
        "guida-brand",
        "scatole",
        "merchandising",
        "insegne",
        "grafica-spazi"
      ],
      "services": [
        "branding",
        "guida-brand",
        "scatole",
        "merchandising",
        "insegne",
        "grafica-spazi",
        "biglietti",
        "carta",
        "tessere",
        "gadget",
        "shopper",
        "etichette"
      ]
    }
  ],
  "services": [
    {
      "id": "modello-3d",
      "kind": "service",
      "title": "Modello 3D",
      "medium": "digital",
      "cover": "details/modello-3d/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/modello-3d/cosa-facciamo",
          "title": [
            "Modello 3D"
          ],
          "copy": [
            "Un solo modello per mostrare il prodotto in immagini, video e viste interattive."
          ],
          "titleUnits": 5.4
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/modello-3d/cosa-ottieni",
          "title": [
            "Il prodotto in 3D."
          ],
          "list": [
            "Geometria e dettagli del prodotto",
            "Materiali e finiture concordati",
            "File per gli utilizzi previsti"
          ],
          "titleUnits": 7.2299
        },
        {
          "key": "start",
          "image": "details/modello-3d/ready-to-start",
          "copy": [
            "Inviaci una foto, le misure e l’uso previsto."
          ]
        }
      ],
      "caption": [
        "Un modello,",
        "tutte le viste che vuoi."
      ]
    },
    {
      "id": "render-animazione",
      "kind": "service",
      "title": "Animazione 3D",
      "medium": "digital",
      "cover": "details/render-animazione/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/render-animazione/cosa-facciamo",
          "title": [
            "Animazione 3D"
          ],
          "copy": [
            "Mostra finiture e funzionamento prima ancora di fotografare il prodotto."
          ],
          "titleUnits": 6.9214
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/render-animazione/cosa-ottieni",
          "title": [
            "Render e animazioni."
          ],
          "list": [
            "Render o sequenze animate",
            "Luce, inquadrature e finiture",
            "File per i canali scelti"
          ],
          "titleUnits": 9.1971
        },
        {
          "key": "start",
          "image": "details/render-animazione/ready-to-start",
          "copy": [
            "Mostraci il prodotto e il dettaglio da mettere in risalto."
          ]
        }
      ],
      "caption": [
        "Il prodotto prende vita,",
        "anche prima del prototipo."
      ]
    },
    {
      "id": "realta-aumentata",
      "kind": "service",
      "title": "Realtà aumentata",
      "medium": "digital",
      "cover": "details/realta-aumentata/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/realta-aumentata/cosa-facciamo",
          "title": [
            "Realtà",
            "aumentata."
          ],
          "copy": [
            "Il cliente inquadra il suo spazio e vede come ci sta il tuo prodotto."
          ],
          "titleUnits": 5.0707
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/realta-aumentata/cosa-ottieni",
          "title": [
            "Il prodotto in AR."
          ],
          "list": [
            "Modello ottimizzato per la realtà aumentata",
            "Pagina o accesso dedicato",
            "Test sui dispositivi compatibili concordati"
          ],
          "titleUnits": 7.2269
        },
        {
          "key": "start",
          "image": "details/realta-aumentata/ready-to-start",
          "copy": [
            "Mandaci foto, misure e ambiente in cui provare l’oggetto."
          ]
        }
      ],
      "caption": [
        "Inquadra la stanza,",
        "prova il prodotto a casa."
      ]
    },
    {
      "id": "configuratore",
      "kind": "service",
      "title": "Configuratore 3D",
      "medium": "digital",
      "cover": "details/configuratore/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/configuratore/cosa-facciamo",
          "title": [
            "Configuratore 3D"
          ],
          "copy": [
            "Fai provare colori e materiali sul prodotto prima del preventivo."
          ],
          "titleUnits": 6.2146
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/configuratore/cosa-ottieni",
          "title": [
            "Le varianti da scegliere."
          ],
          "list": [
            "Interfaccia di configurazione",
            "Varianti e combinazioni concordate",
            "Contatto per richiedere informazioni"
          ],
          "titleUnits": 10.2749
        },
        {
          "key": "start",
          "image": "details/configuratore/ready-to-start",
          "copy": [
            "Quali varianti può combinare davvero il cliente?"
          ]
        }
      ],
      "caption": [
        "Prova colori e materiali,",
        "vedi subito la differenza."
      ]
    },
    {
      "id": "showroom",
      "kind": "service",
      "title": "Showroom 3D",
      "medium": "digital",
      "cover": "details/showroom/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/showroom/cosa-facciamo",
          "title": [
            "Showroom 3D"
          ],
          "copy": [
            "Apri la collezione a chi è lontano con una visita nel tuo showroom digitale."
          ],
          "titleUnits": 5.0261
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/showroom/cosa-ottieni",
          "title": [
            "Il tuo showroom online."
          ],
          "list": [
            "Ambiente digitale navigabile",
            "Schede e interazioni concordate",
            "Versione per i dispositivi previsti"
          ],
          "titleUnits": 10.1572
        },
        {
          "key": "start",
          "image": "details/showroom/ready-to-start",
          "copy": [
            "Scegli i primi pezzi e raccontaci come li presenti dal vivo."
          ]
        }
      ],
      "caption": [
        "Apri le porte a chi è lontano,",
        "mostra tutta la collezione."
      ]
    },
    {
      "id": "esperienza-digitale",
      "kind": "service",
      "title": "Esperienza 3D",
      "medium": "digital",
      "cover": "details/esperienza-digitale/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/esperienza-digitale/cosa-facciamo",
          "title": [
            "Esperienza 3D"
          ],
          "copy": [
            "Fai esplorare al cliente il dettaglio che rende diverso il tuo prodotto."
          ],
          "titleUnits": 5.026
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/esperienza-digitale/cosa-ottieni",
          "title": [
            "Un percorso interattivo."
          ],
          "list": [
            "Concept e racconto del prodotto",
            "Animazioni e interazioni concordate",
            "Esperienza per i dispositivi previsti"
          ],
          "titleUnits": 10.2744
        },
        {
          "key": "start",
          "image": "details/esperienza-digitale/ready-to-start",
          "copy": [
            "Mostraci il dettaglio che una foto fatica a spiegare."
          ]
        }
      ],
      "caption": [
        "Entra nella scena,",
        "scopri ogni dettaglio."
      ]
    },
    {
      "id": "landing",
      "kind": "service",
      "title": "Landing page",
      "medium": "digital",
      "cover": "details/landing/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/landing/cosa-facciamo",
          "title": [
            "Landing",
            "page."
          ],
          "copy": [
            "Porta chi clicca sull’annuncio a una pagina con un’offerta e un invito chiaro."
          ],
          "titleUnits": 3.712
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/landing/cosa-ottieni",
          "title": [
            "La tua offerta online."
          ],
          "list": [
            "Pagina dedicata all’offerta",
            "Layout per computer e smartphone",
            "Invito al contatto"
          ],
          "titleUnits": 8.9507
        },
        {
          "key": "start",
          "image": "details/landing/ready-to-start",
          "copy": [
            "Indicaci offerta, canale e azione che vuoi ottenere."
          ]
        }
      ],
      "caption": [
        "Un clic sull’annuncio,",
        "l’offerta a portata di mano."
      ]
    },
    {
      "id": "sito",
      "kind": "service",
      "title": "Sito web",
      "medium": "digital",
      "cover": "details/sito/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/sito/cosa-facciamo",
          "title": [
            "Sito",
            "web."
          ],
          "copy": [
            "Metti in mostra i tuoi lavori e rendi semplice chiederti un preventivo."
          ],
          "titleUnits": 2.3781
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/sito/cosa-ottieni",
          "title": [
            "Il tuo sito, online."
          ],
          "list": [
            "Pagine per attività e servizi",
            "Design per computer, tablet e smartphone",
            "Accesso diretto ai contatti"
          ],
          "titleUnits": 7.2329
        },
        {
          "key": "start",
          "image": "details/sito/ready-to-start",
          "copy": [
            "Mandaci il sito attuale o le tre domande più frequenti dei clienti."
          ]
        }
      ],
      "caption": [
        "Mostra i tuoi lavori,",
        "rendi facile contattarti."
      ]
    },
    {
      "id": "catalogo",
      "kind": "service",
      "title": "Catalogo online",
      "medium": "digital",
      "cover": "details/catalogo/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/catalogo/cosa-facciamo",
          "title": [
            "Catalogo",
            "online."
          ],
          "copy": [
            "Condividi un link con tutta la gamma e guida il cliente alla variante giusta."
          ],
          "titleUnits": 4.1232
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/catalogo/cosa-ottieni",
          "title": [
            "Prodotti da esplorare."
          ],
          "list": [
            "Catalogo navigabile",
            "Categorie, filtri e schede concordati",
            "Richiesta di informazioni"
          ],
          "titleUnits": 9.4047
        },
        {
          "key": "start",
          "image": "details/catalogo/ready-to-start",
          "copy": [
            "Inviaci una famiglia di prodotti e una scheda di esempio."
          ]
        }
      ],
      "caption": [
        "Un link per tutta la gamma,",
        "ogni variante a confronto."
      ]
    },
    {
      "id": "ecommerce",
      "kind": "service",
      "title": "Ecommerce",
      "medium": "digital",
      "cover": "details/ecommerce/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/ecommerce/cosa-facciamo",
          "title": [
            "Ecommerce"
          ],
          "copy": [
            "Gestisci gli ordini in un unico percorso, dal catalogo al pagamento."
          ],
          "titleUnits": 5.9264
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/ecommerce/cosa-ottieni",
          "title": [
            "Il tuo negozio online."
          ],
          "list": [
            "Catalogo e schede prodotto",
            "Carrello e pagamento configurati",
            "Integrazioni gestionali concordate"
          ],
          "titleUnits": 8.9649
        },
        {
          "key": "start",
          "image": "details/ecommerce/ready-to-start",
          "copy": [
            "Indicaci il gestionale e i passaggi che svolgi a mano per ogni ordine."
          ]
        }
      ],
      "caption": [
        "Dal catalogo al pagamento,",
        "gestisci tutto da qui."
      ]
    },
    {
      "id": "vetrina",
      "kind": "service",
      "title": "Vetrina digitale",
      "medium": "digital",
      "cover": "details/vetrina/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/vetrina/cosa-facciamo",
          "title": [
            "Vetrina",
            "digitale."
          ],
          "copy": [
            "Fatti trovare dal telefono con orari, indicazioni e contatti in una pagina."
          ],
          "titleUnits": 3.5163
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/vetrina/cosa-ottieni",
          "title": [
            "La tua pagina vetrina."
          ],
          "list": [
            "Pagina di presentazione",
            "Orari e indicazioni stradali",
            "Link diretti ai contatti"
          ],
          "titleUnits": 9.3554
        },
        {
          "key": "start",
          "image": "details/vetrina/ready-to-start",
          "copy": [
            "Mandaci indirizzo, orari e recapito preferito."
          ]
        }
      ],
      "caption": [
        "Orari e contatti,",
        "tutto in una pagina."
      ]
    },
    {
      "id": "menu-digitale",
      "kind": "service",
      "title": "Menù digitale",
      "medium": "digital",
      "cover": "details/menu-digitale/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/menu-digitale/cosa-facciamo",
          "title": [
            "Menù",
            "digitale."
          ],
          "copy": [
            "Porta il menù aggiornato al tavolo con un QR da aprire sul telefono."
          ],
          "titleUnits": 3.5163
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/menu-digitale/cosa-ottieni",
          "title": [
            "Il menù a portata di QR."
          ],
          "list": [
            "Menù per smartphone",
            "Link e codice QR",
            "Modalità di aggiornamento concordata"
          ],
          "titleUnits": 10.12
        },
        {
          "key": "start",
          "image": "details/menu-digitale/ready-to-start",
          "copy": [
            "Inviaci il menù e segnalaci le voci che cambiano spesso."
          ]
        }
      ],
      "caption": [
        "Inquadra il codice,",
        "sfoglia il menù del giorno."
      ]
    },
    {
      "id": "video-aziendali",
      "kind": "service",
      "title": "Video aziendali",
      "medium": "digital",
      "cover": "details/video-aziendali/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/video-aziendali/cosa-facciamo",
          "title": [
            "Video",
            "aziendali."
          ],
          "copy": [
            "Mostra spazi e lavorazioni a chi valuta un primo incontro in azienda."
          ],
          "titleUnits": 4.2445
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/video-aziendali/cosa-ottieni",
          "title": [
            "La tua attività in video."
          ],
          "list": [
            "Video aziendale montato",
            "Immagini e audio rifiniti come concordato",
            "File per i tuoi canali"
          ],
          "titleUnits": 9.6122
        },
        {
          "key": "start",
          "image": "details/video-aziendali/ready-to-start",
          "copy": [
            "Segnalaci spazi, persone disponibili e canale di pubblicazione."
          ]
        }
      ],
      "caption": [
        "Apri le porte dell’azienda,",
        "mostra come lavori."
      ]
    },
    {
      "id": "video-esplicativi",
      "kind": "service",
      "title": "Video tutorial",
      "medium": "digital",
      "cover": "details/video-esplicativi/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/video-esplicativi/cosa-facciamo",
          "title": [
            "Video tutorial"
          ],
          "copy": [
            "Mostra come si fa, passo dopo passo, in un video da rivedere quando serve."
          ],
          "titleUnits": 4.6613
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/video-esplicativi/cosa-ottieni",
          "title": [
            "La spiegazione in video."
          ],
          "list": [
            "Video con i passaggi in sequenza",
            "Grafica e titoli esplicativi",
            "File nei formati concordati"
          ],
          "titleUnits": 10.5039
        },
        {
          "key": "start",
          "image": "details/video-esplicativi/ready-to-start",
          "copy": [
            "Mostraci il passaggio per cui i clienti chiedono aiuto."
          ]
        }
      ],
      "caption": [
        "Mostra ogni passaggio,",
        "da rivedere quando serve."
      ]
    },
    {
      "id": "video-social",
      "kind": "service",
      "title": "Reel e social",
      "medium": "digital",
      "cover": "details/video-social/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/video-social/cosa-facciamo",
          "title": [
            "Reel e social"
          ],
          "copy": [
            "Dai spazio al prodotto nel feed con video leggibili sul telefono."
          ],
          "titleUnits": 5.4352
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/video-social/cosa-ottieni",
          "title": [
            "Video pronti per i social."
          ],
          "list": [
            "Video montati nei formati concordati",
            "Titoli e adattamenti previsti",
            "File pronti da pubblicare"
          ],
          "titleUnits": 10.4216
        },
        {
          "key": "start",
          "image": "details/video-social/ready-to-start",
          "copy": [
            "Mandaci il prodotto, i materiali e il canale del prossimo reel."
          ]
        }
      ],
      "caption": [
        "Pochi secondi,",
        "il tuo prodotto in primo piano."
      ]
    },
    {
      "id": "video-lancio",
      "kind": "service",
      "title": "Video lancio",
      "medium": "digital",
      "cover": "details/video-lancio/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/video-lancio/cosa-facciamo",
          "title": [
            "Video lancio"
          ],
          "copy": [
            "Apri il lancio con il prodotto in azione e fai vedere subito cosa cambia."
          ],
          "titleUnits": 3.985
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/video-lancio/cosa-ottieni",
          "title": [
            "Il tuo lancio in video."
          ],
          "list": [
            "Video di lancio montato",
            "Titoli e grafica concordati",
            "File nei formati di campagna"
          ],
          "titleUnits": 8.7825
        },
        {
          "key": "start",
          "image": "details/video-lancio/ready-to-start",
          "copy": [
            "Dicci cosa introduce il prodotto e quando esce."
          ]
        }
      ],
      "caption": [
        "Svela la novità,",
        "mostra cosa cambia."
      ]
    },
    {
      "id": "teaser",
      "kind": "service",
      "title": "Teaser",
      "medium": "digital",
      "cover": "details/teaser/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/teaser/cosa-facciamo",
          "title": [
            "Teaser."
          ],
          "copy": [
            "Anticipa un dettaglio che invogli il pubblico a scoprire il resto."
          ],
          "titleUnits": 3.4946
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/teaser/cosa-ottieni",
          "title": [
            "La tua prima anteprima."
          ],
          "list": [
            "Teaser montato",
            "Titoli e chiusura concordati",
            "File per i canali scelti"
          ],
          "titleUnits": 10.3034
        },
        {
          "key": "start",
          "image": "details/teaser/ready-to-start",
          "copy": [
            "Mandaci la data dell’annuncio e il dettaglio che vuoi svelare."
          ]
        }
      ],
      "caption": [
        "Svela un dettaglio,",
        "lascia spazio alla curiosità."
      ]
    },
    {
      "id": "motion",
      "kind": "service",
      "title": "Motion Graphics",
      "medium": "digital",
      "cover": "details/motion/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/motion/cosa-facciamo",
          "title": [
            "Motion",
            "Graphics."
          ],
          "copy": [
            "Spiega un messaggio complesso con grafiche che si animano al momento giusto."
          ],
          "titleUnits": 4.3522
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/motion/cosa-ottieni",
          "title": [
            "Le tue grafiche animate."
          ],
          "list": [
            "Sequenze grafiche animate",
            "Versioni in loop, se concordate",
            "File per i tuoi canali"
          ],
          "titleUnits": 10.5425
        },
        {
          "key": "start",
          "image": "details/motion/ready-to-start",
          "copy": [
            "Inviaci grafica, messaggio, canale e durata disponibile."
          ]
        }
      ],
      "caption": [
        "Dai ritmo alle idee,",
        "anima parole e forme."
      ]
    },
    {
      "id": "foto-prodotti",
      "kind": "service",
      "title": "Foto prodotto",
      "medium": "digital",
      "cover": "details/foto-prodotti/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/foto-prodotti/cosa-facciamo",
          "title": [
            "Foto prodotto"
          ],
          "copy": [
            "Fai confrontare materiali e finiture direttamente sulla scheda prodotto."
          ],
          "titleUnits": 5.722
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/foto-prodotti/cosa-ottieni",
          "title": [
            "Le tue foto di prodotto."
          ],
          "list": [
            "Scatti selezionati e ritoccati",
            "Luce e composizione uniformi",
            "Formati concordati per web e stampa"
          ],
          "titleUnits": 9.9474
        },
        {
          "key": "start",
          "image": "details/foto-prodotti/ready-to-start",
          "copy": [
            "Quale dettaglio chiede il cliente e dove userai le foto?"
          ]
        }
      ],
      "caption": [
        "Un primo piano,",
        "la trama di ogni materiale."
      ]
    },
    {
      "id": "foto-spazi",
      "kind": "service",
      "title": "Foto di interni",
      "medium": "digital",
      "cover": "details/foto-spazi/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/foto-spazi/cosa-facciamo",
          "title": [
            "Foto di interni"
          ],
          "copy": [
            "Aiuta chi prenota una visita a immaginare spazi, luce e atmosfera."
          ],
          "titleUnits": 5.6494
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/foto-spazi/cosa-ottieni",
          "title": [
            "I tuoi spazi, in foto."
          ],
          "list": [
            "Fotografie selezionate e ritoccate",
            "Viste d’insieme e dettagli",
            "File per i canali scelti"
          ],
          "titleUnits": 8.0955
        },
        {
          "key": "start",
          "image": "details/foto-spazi/ready-to-start",
          "copy": [
            "Mandaci due foto degli ambienti e gli orari di accesso."
          ]
        }
      ],
      "caption": [
        "Racconta i tuoi spazi,",
        "ancora prima della visita."
      ]
    },
    {
      "id": "foto-emozionali",
      "kind": "service",
      "title": "Foto emozionali",
      "medium": "digital",
      "cover": "details/foto-emozionali/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/foto-emozionali/cosa-facciamo",
          "title": [
            "Foto",
            "emozionali."
          ],
          "copy": [
            "Metti il prodotto in una scena che faccia desiderare il momento d’uso."
          ],
          "titleUnits": 5.1163
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/foto-emozionali/cosa-ottieni",
          "title": [
            "Immagini di campagna."
          ],
          "list": [
            "Concept visivo concordato",
            "Immagini di campagna ritoccate",
            "Adattamenti nei formati previsti"
          ],
          "titleUnits": 10.2167
        },
        {
          "key": "start",
          "image": "details/foto-emozionali/ready-to-start",
          "copy": [
            "Condividi l’atmosfera che cerchi, un riferimento e il contesto della campagna."
          ]
        }
      ],
      "caption": [
        "Oltre il prodotto,",
        "il piacere di usarlo."
      ]
    },
    {
      "id": "template-social",
      "kind": "service",
      "title": "Template social",
      "medium": "digital",
      "cover": "details/template-social/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/template-social/cosa-facciamo",
          "title": [
            "Template",
            "social."
          ],
          "copy": [
            "Pubblica più facilmente con modelli in cui il team può cambiare testi e foto."
          ],
          "titleUnits": 4.3279
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/template-social/cosa-ottieni",
          "title": [
            "Modelli da riutilizzare."
          ],
          "list": [
            "Layout coordinati al marchio",
            "Modelli modificabili nello strumento scelto",
            "Istruzioni per il team"
          ],
          "titleUnits": 9.4101
        },
        {
          "key": "start",
          "image": "details/template-social/ready-to-start",
          "copy": [
            "Mandaci tre esempi dei post che pubblicate più spesso."
          ]
        }
      ],
      "caption": [
        "Cambia foto e testi,",
        "mantieni il tuo stile."
      ]
    },
    {
      "id": "grafiche-pubblicitarie",
      "kind": "service",
      "title": "Grafiche ADV",
      "medium": "digital",
      "cover": "details/grafiche-pubblicitarie/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/grafiche-pubblicitarie/cosa-facciamo",
          "title": [
            "Grafiche ADV"
          ],
          "copy": [
            "Fai risaltare l’offerta e il passo successivo, anche negli annunci più piccoli."
          ],
          "titleUnits": 5.6742
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/grafiche-pubblicitarie/cosa-ottieni",
          "title": [
            "Il visual della campagna."
          ],
          "list": [
            "Grafica principale dell’offerta",
            "Adattamenti per i canali concordati",
            "File per pubblicazione o stampa"
          ],
          "titleUnits": 10.6085
        },
        {
          "key": "start",
          "image": "details/grafiche-pubblicitarie/ready-to-start",
          "copy": [
            "Inviaci offerta, scadenza e formati disponibili."
          ]
        }
      ],
      "caption": [
        "Un messaggio chiaro,",
        "anche nei formati piccoli."
      ]
    },
    {
      "id": "insegne",
      "kind": "service",
      "title": "Insegne",
      "medium": "physical",
      "cover": "details/insegne/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/insegne/cosa-facciamo",
          "title": [
            "Insegne"
          ],
          "copy": [
            "Fai riconoscere l’ingresso e la tua attività a chi passa dalla strada."
          ],
          "titleUnits": 4.8122
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/insegne/cosa-ottieni",
          "title": [
            "Il progetto d’insegna."
          ],
          "list": [
            "Proposta grafica sulla facciata o vetrina",
            "Adattamenti alle misure concordate",
            "Esecutivi per il fornitore"
          ],
          "titleUnits": 9.1716
        },
        {
          "key": "start",
          "image": "details/insegne/ready-to-start",
          "copy": [
            "Mandaci una foto della facciata vista dalla strada, misure e vincoli del fornitore."
          ]
        }
      ],
      "caption": [
        "Fatti vedere da lontano,",
        "riconoscere da vicino."
      ]
    },
    {
      "id": "espositori",
      "kind": "service",
      "title": "Espositori",
      "medium": "physical",
      "cover": "details/espositori/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/espositori/cosa-facciamo",
          "title": [
            "Espositori"
          ],
          "copy": [
            "Fai capire già dal corridoio chi sei e dove fermarsi nel tuo stand."
          ],
          "titleUnits": 4.4303
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/espositori/cosa-ottieni",
          "title": [
            "Le grafiche del tuo stand."
          ],
          "list": [
            "Grafica coordinata per lo stand",
            "Adattamenti ai supporti scelti",
            "Esecutivi per la produzione"
          ],
          "titleUnits": 11.0416
        },
        {
          "key": "start",
          "image": "details/espositori/ready-to-start",
          "copy": [
            "Inviaci pianta, misure e messaggio da leggere a distanza."
          ]
        }
      ],
      "caption": [
        "Attira lo sguardo,",
        "guida i visitatori allo stand."
      ]
    },
    {
      "id": "grafica-spazi",
      "kind": "service",
      "title": "Segnaletica",
      "medium": "physical",
      "cover": "details/grafica-spazi/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/grafica-spazi/cosa-facciamo",
          "title": [
            "Segnaletica"
          ],
          "copy": [
            "Guida i visitatori dall’ingresso alla destinazione con segni facili da seguire."
          ],
          "titleUnits": 5.5727
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/grafica-spazi/cosa-ottieni",
          "title": [
            "Identità negli spazi."
          ],
          "list": [
            "Concept grafico degli ambienti",
            "Grafiche e segnaletica concordate",
            "File sulle misure del fornitore"
          ],
          "titleUnits": 8.3515
        },
        {
          "key": "start",
          "image": "details/grafica-spazi/ready-to-start",
          "copy": [
            "Mandaci la pianta o le foto del percorso, dall’ingresso all’arrivo."
          ]
        }
      ],
      "caption": [
        "Dall’ingresso alla meta,",
        "ogni passo ha il suo segno."
      ]
    },
    {
      "id": "branding",
      "kind": "service",
      "title": "Branding",
      "medium": "digital",
      "cover": "details/branding/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/branding/cosa-facciamo",
          "title": [
            "Branding"
          ],
          "copy": [
            "Dai alla tua attività un marchio e uno stile che raccontino ciò che offri oggi."
          ],
          "titleUnits": 4.9569
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/branding/cosa-ottieni",
          "title": [
            "La tua identità."
          ],
          "list": [
            "Marchio e varianti concordate",
            "Palette e caratteri",
            "File per le applicazioni previste"
          ],
          "titleUnits": 6.4069
        },
        {
          "key": "start",
          "image": "details/branding/ready-to-start",
          "copy": [
            "Mandaci il logo, due esempi d’uso e cosa vuoi mantenere o cambiare."
          ]
        }
      ],
      "caption": [
        "Racconta chi sei,",
        "a partire dal tuo marchio."
      ]
    },
    {
      "id": "guida-brand",
      "kind": "service",
      "title": "Guida al brand",
      "medium": "digital",
      "cover": "details/guida-brand/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/guida-brand/cosa-facciamo",
          "title": [
            "Guida al brand"
          ],
          "copy": [
            "Dai a team e fornitori regole semplici per usare il marchio in modo coerente."
          ],
          "titleUnits": 4.5339
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/guida-brand/cosa-ottieni",
          "title": [
            "Le regole del brand."
          ],
          "list": [
            "Guida digitale condivisibile",
            "Regole per logo, colori e caratteri",
            "Esempi sui supporti concordati"
          ],
          "titleUnits": 8.7583
        },
        {
          "key": "start",
          "image": "details/guida-brand/ready-to-start",
          "copy": [
            "Inviaci il logo e due materiali realizzati da persone diverse."
          ]
        }
      ],
      "caption": [
        "Poche regole condivise,",
        "un’identità coerente."
      ]
    },
    {
      "id": "presentazione",
      "kind": "service",
      "title": "Presentazioni",
      "medium": "digital",
      "cover": "details/presentazione/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/presentazione/cosa-facciamo",
          "title": [
            "Presentazioni"
          ],
          "copy": [
            "Guida la riunione dalla proposta alla decisione con slide facili da seguire."
          ],
          "titleUnits": 6.4157
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/presentazione/cosa-ottieni",
          "title": [
            "Le tue slide coordinate."
          ],
          "list": [
            "Presentazione coordinata al marchio",
            "Contenuti ordinati in sequenza",
            "File nel formato digitale concordato"
          ],
          "titleUnits": 10.1444
        },
        {
          "key": "start",
          "image": "details/presentazione/ready-to-start",
          "copy": [
            "Mandaci le slide e indicaci pubblico e decisione attesa."
          ]
        }
      ],
      "caption": [
        "Una slide alla volta,",
        "dai forma alla proposta."
      ]
    },
    {
      "id": "menu-listini",
      "kind": "service",
      "title": "Menù & listini",
      "medium": "physical",
      "cover": "details/menu-listini/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/menu-listini/cosa-facciamo",
          "title": [
            "Menù",
            "& listini."
          ],
          "copy": [
            "Rendi immediato scegliere tra voci, prezzi e varianti."
          ],
          "titleUnits": 3.3614
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/menu-listini/cosa-ottieni",
          "title": [
            "La tua offerta in ordine."
          ],
          "list": [
            "Grafica del menù o listino",
            "Pagine con i contenuti verificati",
            "File per stampa o consultazione digitale"
          ],
          "titleUnits": 10.0687
        },
        {
          "key": "start",
          "image": "details/menu-listini/ready-to-start",
          "copy": [
            "Inviaci listino, formato e voci che i clienti faticano a trovare."
          ]
        }
      ],
      "caption": [
        "Voci e prezzi chiari,",
        "scegliere è più semplice."
      ]
    },
    {
      "id": "brochure",
      "kind": "service",
      "title": "Brochure",
      "medium": "physical",
      "cover": "details/brochure/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/brochure/cosa-facciamo",
          "title": [
            "Brochure"
          ],
          "copy": [
            "Lascia al cliente una gamma da sfogliare e confrontare anche dopo l’incontro."
          ],
          "titleUnits": 5.254
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/brochure/cosa-ottieni",
          "title": [
            "La tua offerta da sfogliare."
          ],
          "list": [
            "Impaginato con testi e immagini",
            "PDF per la lettura digitale",
            "Esecutivi per la stampa concordata"
          ],
          "titleUnits": 11.3812
        },
        {
          "key": "start",
          "image": "details/brochure/ready-to-start",
          "copy": [
            "Inviaci indice, testi e numero di prodotti da presentare."
          ]
        }
      ],
      "caption": [
        "Un catalogo da sfogliare,",
        "anche dopo l’incontro."
      ]
    },
    {
      "id": "biglietti",
      "kind": "service",
      "title": "Biglietti da visita",
      "medium": "physical",
      "cover": "details/biglietti/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/biglietti/cosa-facciamo",
          "title": [
            "Biglietti",
            "da visita."
          ],
          "copy": [
            "Dopo l’incontro, lascia un biglietto che faccia ritrovare subito il tuo recapito."
          ],
          "titleUnits": 3.9611
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/biglietti/cosa-ottieni",
          "title": [
            "I tuoi contatti, pronti."
          ],
          "list": [
            "Layout fronte e retro",
            "Personalizzazioni concordate",
            "Esecutivi per la stampa"
          ],
          "titleUnits": 8.7906
        },
        {
          "key": "start",
          "image": "details/biglietti/ready-to-start",
          "copy": [
            "Mandaci logo, nomi, recapito principale e specifiche di stampa."
          ]
        }
      ]
    },
    {
      "id": "carta",
      "kind": "service",
      "title": "Carta intestata",
      "medium": "physical",
      "cover": "details/carta/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/carta/cosa-facciamo",
          "title": [
            "Carta",
            "intestata."
          ],
          "copy": [
            "Firma preventivi e comunicazioni con carta intestata e recapiti ben leggibili."
          ],
          "titleUnits": 4.1023
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/carta/cosa-ottieni",
          "title": [
            "Documenti coordinati."
          ],
          "list": [
            "Layout della carta intestata",
            "Versione digitale concordata",
            "File di stampa, se previsti"
          ],
          "titleUnits": 9.6698
        },
        {
          "key": "start",
          "image": "details/carta/ready-to-start",
          "copy": [
            "Mandaci un documento tipo e dicci se lo invii o lo stampi."
          ]
        }
      ]
    },
    {
      "id": "moduli",
      "kind": "service",
      "title": "Moduli",
      "medium": "physical",
      "cover": "details/moduli/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/moduli/cosa-facciamo",
          "title": [
            "Moduli"
          ],
          "copy": [
            "Raccogli informazioni più complete con campi chiari e facili da compilare."
          ],
          "titleUnits": 5.3387
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/moduli/cosa-ottieni",
          "title": [
            "Moduli pronti all’uso."
          ],
          "list": [
            "Moduli operativi impaginati",
            "Campi in ordine di compilazione",
            "File per gli utilizzi concordati"
          ],
          "titleUnits": 9.0004
        },
        {
          "key": "start",
          "image": "details/moduli/ready-to-start",
          "copy": [
            "Inviaci un modulo vuoto e segnalaci i campi che generano errori."
          ]
        }
      ]
    },
    {
      "id": "merchandising",
      "kind": "service",
      "title": "Merchandising",
      "medium": "physical",
      "cover": "details/merchandising/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/merchandising/cosa-facciamo",
          "title": [
            "Merchandising"
          ],
          "copy": [
            "Coordina capi e accessori del team con gli oggetti che distribuisci agli eventi."
          ],
          "titleUnits": 7.5038
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/merchandising/cosa-ottieni",
          "title": [
            "Il tuo kit coordinato."
          ],
          "list": [
            "Proposte sui supporti scelti",
            "Applicazioni concordate del marchio",
            "File per il fornitore"
          ],
          "titleUnits": 8.5185
        },
        {
          "key": "start",
          "image": "details/merchandising/ready-to-start",
          "copy": [
            "Mandaci il logo e indicaci destinatari, occasione e supporti."
          ]
        }
      ],
      "caption": [
        "Dalle maglie ai gadget,",
        "il tuo team si riconosce."
      ]
    },
    {
      "id": "tessere",
      "kind": "service",
      "title": "Card e tessere",
      "medium": "physical",
      "cover": "details/tessere/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/tessere/cosa-facciamo",
          "title": [
            "Card e tessere"
          ],
          "copy": [
            "Dai alla tua tessera una funzione precisa, dal riscatto di un regalo al contatto NFC."
          ],
          "titleUnits": 5.847
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/tessere/cosa-ottieni",
          "title": [
            "Le tue card coordinate."
          ],
          "list": [
            "Grafica di card e tessere",
            "Esecutivi per la produzione",
            "Verifica del link NFC, se previsto"
          ],
          "titleUnits": 10.1201
        },
        {
          "key": "start",
          "image": "details/tessere/ready-to-start",
          "copy": [
            "Indicaci l’uso della tessera, il supporto e l’eventuale link."
          ]
        }
      ]
    },
    {
      "id": "gadget",
      "kind": "service",
      "title": "Gadget",
      "medium": "physical",
      "cover": "details/gadget/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/gadget/cosa-facciamo",
          "title": [
            "Gadget"
          ],
          "copy": [
            "Regala un oggetto che i clienti usino davvero, con il tuo marchio a portata di mano."
          ],
          "titleUnits": 6.7943
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/gadget/cosa-ottieni",
          "title": [
            "Regali con il tuo brand."
          ],
          "list": [
            "Selezione di oggetti personalizzabili",
            "Grafiche coordinate",
            "File per i fornitori concordati"
          ],
          "titleUnits": 9.8956
        },
        {
          "key": "start",
          "image": "details/gadget/ready-to-start",
          "copy": [
            "Per quale occasione, utilizzo e quantità ti serve il regalo?"
          ]
        }
      ]
    },
    {
      "id": "scatole",
      "kind": "service",
      "title": "Packaging",
      "medium": "physical",
      "cover": "details/scatole/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/scatole/cosa-facciamo",
          "title": [
            "Packaging"
          ],
          "copy": [
            "Distingui le varianti sullo scaffale con confezioni subito riconoscibili."
          ],
          "titleUnits": 4.962
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/scatole/cosa-ottieni",
          "title": [
            "Il tuo packaging."
          ],
          "list": [
            "Grafica interna ed esterna concordata",
            "Impaginazione sulla fustella fornita",
            "Esecutivi per la produzione"
          ],
          "titleUnits": 7.2244
        },
        {
          "key": "start",
          "image": "details/scatole/ready-to-start",
          "copy": [
            "Mandaci fustella o campione e una foto del prodotto."
          ]
        }
      ],
      "caption": [
        "Una forma riconoscibile,",
        "anche tra cento prodotti."
      ]
    },
    {
      "id": "shopper",
      "kind": "service",
      "title": "Shopper",
      "medium": "physical",
      "cover": "details/shopper/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/shopper/cosa-facciamo",
          "title": [
            "Shopper"
          ],
          "copy": [
            "Porta il marchio fuori dal negozio su una shopper pensata per il tuo prodotto."
          ],
          "titleUnits": 4.7869
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/shopper/cosa-ottieni",
          "title": [
            "La tua shopper."
          ],
          "list": [
            "Grafica coordinata al marchio",
            "Adattamenti ai formati concordati",
            "Esecutivi per la produzione"
          ],
          "titleUnits": 6.9031
        },
        {
          "key": "start",
          "image": "details/shopper/ready-to-start",
          "copy": [
            "Indicaci contenuto, misure, materiale e vincoli di stampa."
          ]
        }
      ]
    },
    {
      "id": "etichette",
      "kind": "service",
      "title": "Etichette",
      "medium": "physical",
      "cover": "details/etichette/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/etichette/cosa-facciamo",
          "title": [
            "Etichette"
          ],
          "copy": [
            "Fai leggere subito marchio, variante e dettagli nel momento della scelta."
          ],
          "titleUnits": 4.8
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/etichette/cosa-ottieni",
          "title": [
            "Etichette coordinate."
          ],
          "list": [
            "Grafica per etichette o cartellini",
            "Varianti per le referenze concordate",
            "File nel formato del fornitore"
          ],
          "titleUnits": 9.0366
        },
        {
          "key": "start",
          "image": "details/etichette/ready-to-start",
          "copy": [
            "Inviaci misure, referenza più complessa e testi o codici variabili."
          ]
        }
      ]
    },
    {
      "id": "trailer",
      "kind": "service",
      "title": "Trailer",
      "medium": "digital",
      "cover": "details/trailer/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/trailer/cosa-facciamo",
          "title": [
            "Trailer."
          ],
          "copy": [
            "Anticipa il tono del progetto con le scene che invogliano a vedere il resto."
          ],
          "titleUnits": 3.1701
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/trailer/cosa-ottieni",
          "title": [
            "Il trailer del progetto."
          ],
          "list": [
            "Trailer montato",
            "Titoli e struttura narrativa concordati",
            "Versioni per i canali scelti"
          ],
          "titleUnits": 8.8729
        },
        {
          "key": "start",
          "image": "details/trailer/ready-to-start",
          "copy": [
            "Condividi i materiali, la data d’uscita e cosa vuoi anticipare."
          ]
        }
      ],
      "caption": [
        "Le scene che contano,",
        "un assaggio della storia."
      ]
    },
    {
      "id": "logo-animato",
      "kind": "service",
      "title": "Logo animato",
      "medium": "digital",
      "cover": "details/logo-animato/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/logo-animato/cosa-facciamo",
          "title": [
            "Logo",
            "animato."
          ],
          "copy": [
            "Firma aperture e chiusure dei video con un movimento riconoscibile del marchio."
          ],
          "titleUnits": 3.9318
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/logo-animato/cosa-ottieni",
          "title": [
            "Il tuo logo in movimento."
          ],
          "list": [
            "Animazione del logo",
            "Versioni per sfondi e formati concordati",
            "File pronti per i tuoi contenuti"
          ],
          "titleUnits": 10.6334
        },
        {
          "key": "start",
          "image": "details/logo-animato/ready-to-start",
          "copy": [
            "Inviaci il logo vettoriale e indicaci dove apparirà."
          ]
        }
      ],
      "caption": [
        "Un gesto riconoscibile,",
        "la tua firma in movimento."
      ]
    },
    {
      "id": "foto-food",
      "kind": "service",
      "title": "Foto food",
      "medium": "digital",
      "cover": "details/foto-food/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/foto-food/cosa-facciamo",
          "title": [
            "Foto food"
          ],
          "copy": [
            "Fai venire voglia di ordinare mostrando consistenza e porzione del piatto."
          ],
          "titleUnits": 4.6223
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/foto-food/cosa-ottieni",
          "title": [
            "Il tuo menù, in foto."
          ],
          "list": [
            "Scatti selezionati e ritoccati",
            "Stile coerente con il locale",
            "File per i canali concordati"
          ],
          "titleUnits": 8.3134
        },
        {
          "key": "start",
          "image": "details/foto-food/ready-to-start",
          "copy": [
            "Mandaci il menù, il piatto protagonista e gli orari della cucina."
          ]
        }
      ],
      "caption": [
        "Dalla cucina allo scatto,",
        "fai venire l’acquolina."
      ]
    },
    {
      "id": "app-dedicata",
      "kind": "service",
      "title": "App su misura",
      "medium": "digital",
      "cover": "details/app-dedicata/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/app-dedicata/cosa-facciamo",
          "title": [
            "App su misura"
          ],
          "copy": [
            "Riunisci le operazioni che il team ripete ogni giorno in un’unica app."
          ],
          "titleUnits": 4.1877
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/app-dedicata/cosa-ottieni",
          "title": [
            "La tua app su misura."
          ],
          "list": [
            "Progetto dell’esperienza utente",
            "Interfacce e funzioni concordate",
            "App sviluppata per il contesto previsto"
          ],
          "titleUnits": 9.3509
        },
        {
          "key": "start",
          "image": "details/app-dedicata/ready-to-start",
          "copy": [
            "Raccontaci un passaggio lento, chi lo esegue e da quale dispositivo."
          ]
        }
      ],
      "caption": [
        "Meno passaggi,",
        "più tempo per il tuo team."
      ]
    },
    {
      "id": "custom-digital",
      "kind": "service",
      "title": "Digitale su misura",
      "medium": "digital",
      "cover": "details/custom-digital/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/custom-digital/cosa-facciamo",
          "title": [
            "Digitale su misura"
          ],
          "copy": [
            "Trasforma un passaggio manuale in uno strumento su misura per chi lo usa."
          ],
          "titleUnits": 5.026
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/custom-digital/cosa-ottieni",
          "title": [
            "Un percorso interattivo."
          ],
          "list": [
            "Mappa del flusso e dei vincoli",
            "Proposta con funzioni, dispositivi e priorità",
            "Attività comprese nel progetto"
          ],
          "titleUnits": 10.2744
        },
        {
          "key": "start",
          "image": "details/custom-digital/ready-to-start",
          "copy": [
            "Mostraci un passaggio manuale e il risultato che vorresti ottenere."
          ]
        }
      ]
    },
    {
      "id": "custom-physical",
      "kind": "service",
      "title": "Stampa su misura",
      "medium": "physical",
      "cover": "details/custom-physical/cosa-facciamo",
      "slides": [
        {
          "key": "result",
          "label": "Il servizio",
          "image": "details/custom-physical/cosa-facciamo",
          "title": [
            "Stampa su misura"
          ],
          "copy": [
            "Adatta il messaggio al materiale, al formato e allo spazio in cui sarà letto."
          ],
          "titleUnits": 4.8122
        },
        {
          "key": "outputs",
          "label": "Cosa ottieni",
          "image": "details/custom-physical/cosa-ottieni",
          "title": [
            "Il progetto d’insegna."
          ],
          "list": [
            "Proposta di formato e materiali",
            "Progetto grafico in scala",
            "Specifiche per il produttore"
          ],
          "titleUnits": 9.1716
        },
        {
          "key": "start",
          "image": "details/custom-physical/ready-to-start",
          "copy": [
            "Mandaci foto e misure del supporto o della superficie."
          ]
        }
      ]
    }
  ],
  "bundles": [
    {
      "id": "b-online",
      "kind": "bundle",
      "title": "Brand online",
      "includes": "Branding + sito web",
      "cover": "bundles/b-online/hero",
      "covers": [
        "branding",
        "sito"
      ],
      "slides": [
        {
          "key": "result",
          "label": "Il bundle",
          "title": [
            "Brand",
            "online"
          ],
          "titleUnits": 2.8239,
          "image": "bundles/b-online/hero",
          "copy": [
            "Dal logo al sito, fatti riconoscere e rendi facile chiederti un preventivo."
          ],
          "includes": [
            "branding",
            "sito"
          ]
        },
        {
          "key": "components",
          "label": "I servizi inclusi",
          "title": [
            "2 servizi. Un progetto."
          ],
          "titleUnits": 9.627,
          "intro": "Scopri i servizi inclusi.",
          "components": [
            {
              "id": "branding",
              "role": "Marchio, colori e caratteri."
            },
            {
              "id": "sito",
              "role": "Pagine, contenuti e contatti."
            }
          ],
          "copy": [
            "Marchio e sito coordinati."
          ],
          "scope": "Pagine e testi seguono la stessa identità."
        },
        {
          "key": "start",
          "copy": [
            "Inviaci il marchio e il link che condividi oggi."
          ]
        }
      ],
      "caption": [
        "Dal logo al sito,",
        "ti riconoscono al primo clic."
      ]
    },
    {
      "id": "b-lancio",
      "kind": "bundle",
      "title": "Lancio prodotto",
      "includes": "Fotografia + video + landing + grafiche",
      "cover": "bundles/b-lancio/hero",
      "covers": [
        "foto-emozionali",
        "video-lancio",
        "landing",
        "grafiche-pubblicitarie"
      ],
      "slides": [
        {
          "key": "result",
          "label": "Il bundle",
          "title": [
            "Lancio",
            "prodotto"
          ],
          "titleUnits": 3.9354,
          "image": "bundles/b-lancio/hero",
          "copy": [
            "Presenta la novità con immagini, video e una pagina che mostra il prodotto in azione."
          ],
          "includes": [
            "foto-emozionali",
            "video-lancio",
            "landing",
            "grafiche-pubblicitarie"
          ]
        },
        {
          "key": "components",
          "label": "I servizi inclusi",
          "title": [
            "4 servizi. Un progetto."
          ],
          "titleUnits": 9.6651,
          "intro": "Scopri i servizi inclusi.",
          "components": [
            {
              "id": "foto-emozionali",
              "role": "L’immagine che identifica il lancio."
            },
            {
              "id": "video-lancio",
              "role": "Il prodotto e ciò che lo distingue."
            },
            {
              "id": "landing",
              "role": "Una pagina dedicata alla novità."
            },
            {
              "id": "grafiche-pubblicitarie",
              "role": "I formati per annunci e social."
            }
          ],
          "copy": [
            "Foto, video, annunci e pagina di lancio."
          ],
          "scope": "Concept e formati coordinati per i canali scelti."
        },
        {
          "key": "start",
          "copy": [
            "Mandaci una foto, la novità da raccontare e la data di lancio."
          ]
        }
      ],
      "caption": [
        "Il prodotto in azione,",
        "dal primo video alla vendita."
      ]
    },
    {
      "id": "b-identita",
      "kind": "bundle",
      "title": "Identità di marca",
      "includes": "Branding + guida del brand",
      "cover": "bundles/b-identita/hero",
      "covers": [
        "branding",
        "guida-brand"
      ],
      "slides": [
        {
          "key": "result",
          "label": "Il bundle",
          "title": [
            "Identità di marca"
          ],
          "titleUnits": 4.8315,
          "image": "bundles/b-identita/hero",
          "copy": [
            "Rendi riconoscibile il tuo marchio sul sito, sui social e sui materiali stampati."
          ],
          "includes": [
            "branding",
            "guida-brand"
          ]
        },
        {
          "key": "components",
          "label": "I servizi inclusi",
          "title": [
            "2 servizi. Un progetto."
          ],
          "titleUnits": 9.627,
          "intro": "Scopri i servizi inclusi.",
          "components": [
            {
              "id": "branding",
              "role": "Marchio e linguaggio visivo."
            },
            {
              "id": "guida-brand",
              "role": "Regole e applicazioni dell’identità."
            }
          ],
          "copy": [
            "Un’identità visiva e una guida per usarla."
          ],
          "scope": "Scegliamo insieme le prime applicazioni."
        },
        {
          "key": "start",
          "copy": [
            "Inviaci due materiali a cui vuoi dare lo stesso stile."
          ]
        }
      ],
      "caption": [
        "Una firma inconfondibile,",
        "sulla carta e sullo schermo."
      ]
    },
    {
      "id": "b-apertura",
      "kind": "bundle",
      "title": "Nuova apertura",
      "includes": "Branding + insegne + sito web",
      "cover": "bundles/b-apertura/hero",
      "covers": [
        "branding",
        "insegne",
        "sito"
      ],
      "slides": [
        {
          "key": "result",
          "label": "Il bundle",
          "title": [
            "Nuova apertura"
          ],
          "titleUnits": 4.2699,
          "image": "bundles/b-apertura/hero",
          "copy": [
            "Fai riconoscere la nuova sede, dalla prima ricerca online all’ingresso in negozio."
          ],
          "includes": [
            "branding",
            "insegne",
            "sito"
          ]
        },
        {
          "key": "components",
          "label": "I servizi inclusi",
          "title": [
            "3 servizi. Un progetto."
          ],
          "titleUnits": 9.6357,
          "intro": "Scopri i servizi inclusi.",
          "components": [
            {
              "id": "branding",
              "role": "L’identità della tua attività."
            },
            {
              "id": "insegne",
              "role": "Grafica per insegne e vetrofanie."
            },
            {
              "id": "sito",
              "role": "Informazioni, servizi e contatti online."
            }
          ],
          "copy": [
            "Marchio, insegna e sito coordinati."
          ],
          "scope": "Produzione e posa si concordano a parte."
        },
        {
          "key": "start",
          "copy": [
            "Mandaci una foto della sede e la data di apertura."
          ]
        }
      ],
      "caption": [
        "Dalla ricerca all’insegna,",
        "guidali fino alla tua porta."
      ]
    },
    {
      "id": "b-campagna",
      "kind": "bundle",
      "title": "Campagna ADV",
      "includes": "Fotografia + grafiche + landing",
      "cover": "bundles/b-campagna/hero",
      "covers": [
        "foto-emozionali",
        "grafiche-pubblicitarie",
        "landing"
      ],
      "slides": [
        {
          "key": "result",
          "label": "Il bundle",
          "title": [
            "Campagna ADV"
          ],
          "titleUnits": 6.1482,
          "image": "bundles/b-campagna/hero",
          "copy": [
            "Porta il cliente dall’annuncio all’offerta con lo stesso messaggio su ogni canale."
          ],
          "includes": [
            "foto-emozionali",
            "grafiche-pubblicitarie",
            "landing"
          ]
        },
        {
          "key": "components",
          "label": "I servizi inclusi",
          "title": [
            "3 servizi. Un progetto."
          ],
          "titleUnits": 9.6357,
          "intro": "Scopri i servizi inclusi.",
          "components": [
            {
              "id": "foto-emozionali",
              "role": "L’immagine guida della campagna."
            },
            {
              "id": "grafiche-pubblicitarie",
              "role": "Adattamenti per digitale e stampa."
            },
            {
              "id": "landing",
              "role": "Una pagina per approfondire l’offerta."
            }
          ],
          "copy": [
            "Immagine di campagna, annunci e pagina dedicata."
          ],
          "scope": "Spazi pubblicitari e gestione annunci si concordano a parte."
        },
        {
          "key": "start",
          "copy": [
            "Indicaci offerta, pubblico, scadenza e canali della campagna."
          ]
        }
      ],
      "caption": [
        "Un’offerta da scoprire,",
        "dall’annuncio alla pagina."
      ]
    },
    {
      "id": "b-social",
      "kind": "bundle",
      "title": "Piano social",
      "includes": "Template social + video social",
      "cover": "bundles/b-social/hero",
      "covers": [
        "template-social",
        "video-social"
      ],
      "slides": [
        {
          "key": "result",
          "label": "Il bundle",
          "title": [
            "Piano social"
          ],
          "titleUnits": 5.4575,
          "image": "bundles/b-social/hero",
          "copy": [
            "Dai continuità al profilo con post e video che si riconoscono al primo sguardo."
          ],
          "includes": [
            "template-social",
            "video-social"
          ]
        },
        {
          "key": "components",
          "label": "I servizi inclusi",
          "title": [
            "2 servizi. Un progetto."
          ],
          "titleUnits": 9.627,
          "intro": "Scopri i servizi inclusi.",
          "components": [
            {
              "id": "template-social",
              "role": "Una base per post e storie coerenti."
            },
            {
              "id": "video-social",
              "role": "Video brevi per prodotti e novità."
            }
          ],
          "copy": [
            "Modelli per i post e video coordinati."
          ],
          "scope": "Concordiamo quantità, frequenza e aggiornamenti."
        },
        {
          "key": "start",
          "copy": [
            "Mandaci il profilo e dicci chi pubblica e con quale frequenza."
          ]
        }
      ],
      "caption": [
        "Cambia il contenuto,",
        "resta il tuo stile."
      ]
    }
  ]
});

// English pages read the same catalogue through the dictionary in strings-en.js.
const { localize } = translator(isEnglish ? (await import('./strings-en.js')).dictionary : null);
export const catalogue = isEnglish ? freeze(localize(source)) : source;
