import {isEnglish} from '../../js/lang.mjs'
export const say=(it,en)=>isEnglish?en:it
// These labels also drive the static HTML, the live walkthrough and the printout.
const r=say
export const steps={
 modello:[r('Scatto 3D','3D shot'),r('Scegli il tuo angolo','Find your angle'),r('Ruota il prodotto e scatta. La stessa foto apparirà in tre formati.','Rotate the product and take a photo. See it in three formats.')],
 campagna:[r('Foto','Images'),r('Uno scatto, tre formati','One shot, three formats'),r('Scegli un formato. Ingrandiscilo e scarica il PNG.','Choose the poster, product page or story to download the image.')],
 montaggio:['Reel',r('Dirigi il tuo reel','Direct your reel'),r('Riordina le scene e regola durata e zoom.','Drag scenes to change the pace. Adjust timing and zoom.')],
 packaging:[r('Confezione','Packaging'),r('Dal foglio alla scatola','From sheet to box'),r('Fai scorrere il cursore per inserire il flacone. Ruota la scatola per controllare i lati.','Slide to insert the bottle. Rotate the box to check each side.')],
 'menu-food':[r('Menù QR','QR menu'),r('Dal tavolo al telefono','From table to phone'),r('Scegli un piatto. Inquadra il QR o toccalo per aprire la scheda sul telefono.','Choose a dish. Scan or tap the QR code to open its details on your phone.')],
 merch:[r('Identità','Identity'),r('Vesti il tuo brand','Dress your brand'),r('Prova il logo su carta e tessuto. Il file rimane sul dispositivo.','See your logo on paper and fabric. Your file stays on this device.')],
 layout:[r('Shop online','Online shop'),r('Dal disegno allo shop','From sketch to store'),r('Sposta la linea, scegli un articolo e prova il carrello.','Slide to reveal the store. Open a product and try the bag.')],
 pagina:[r('Richieste','Enquiries'),r('Dal sito alla richiesta','From visit to enquiry'),r('Scrivi il nome dell’attività e prova il sito da cliente.','Name your business. Then try the site as your customer would.')],
 tavolo:[r('Prenotazione','Bookings'),r('Dal menù al tavolo','From menu to table'),r('Dai un nome al locale e prova a prenotare.','Name the restaurant and try booking a table from the dish you chose.')]
}
export const paths=[
 {id:'prodotto',label:r('Prodotto','Product'),goal:r('Lanciare un prodotto','Launch a product'),
  art:'auren',site:'auren',stages:['modello','campagna','montaggio','packaging'],
  title:r(['Lancia il tuo','prodotto.'],['Launch your','product.']),
  pitch:r('Un solo modello 3D per le immagini dello shop, il reel di lancio e la confezione.','One 3D model for your shop images, launch reel and packaging.'),
  cta:r('Prova il 3D','Try the 3D view'),
  plan:r('Campagna di lancio','Product launch'),
  detail:r(['Una vista principale del prodotto e tre formati per shop, social e stampa.','Un modello 3D, immagini per lo shop e un reel di lancio.','Una linea di prodotti in 3D, immagini, reel e progetto della confezione.'],['One product view adapted for the shop, social media and print.','A 3D model, shop images and a launch reel.','A 3D product range, images, reels and packaging design.']),
  first:r('Partiamo dal prodotto di punta e scegliamo l’inquadratura che ne spiega il valore.','Start with your flagship product and choose the angle that shows its value.'),
  bring:r('Foto o file 3D, misure e logo.','Photos or a 3D file, dimensions and logo.')},
 {id:'sito',label:r('Sito web','Website'),goal:r('Ricevere richieste dal sito','Get website enquiries'),
  art:'web',site:'productvis',stages:['pagina','layout'],
  title:r(['Più richieste','dal sito.'],['Turn visits','into leads.']),
  pitch:r('Mostra il tuo lavoro e guida il cliente fino alla richiesta di preventivo.','Show what you offer and give customers a direct way to request a quote.'),
  cta:r('Prova il sito','Try the page'),
  plan:r('Sito per acquisire contatti','An enquiry website'),
  detail:r(['Una pagina dedicata al servizio principale, con esempi e una richiesta guidata.','Un sito con pagine per i servizi, lavori selezionati e richieste mirate.','Un sito su misura con catalogo, schede prodotto e richieste collegate al team commerciale.'],['One page for the main service, examples and a guided enquiry.','A website with service pages, selected work and tailored enquiries.','A custom site with product pages, a catalogue and enquiries routed to the sales team.']),
  first:r('Scegliamo il servizio più importante e la domanda a cui il cliente vuole risposta.','Choose one priority service and the question a customer needs answered.'),
  bring:r('Indirizzo del sito attuale, offerta e un lavoro da mostrare.','Current website, offer and one example of your work.')},
 {id:'locale',label:r('Ristorante','Restaurant'),goal:r('Presentare il menù e ricevere prenotazioni','Show the menu and take bookings'),
  art:'food',site:'viaroma',stages:['menu-food','tavolo'],
  title:r(['Il tuo menù,','in tasca.'],['Your menu,','one tap away.']),
  pitch:r('Un QR per scoprire ogni piatto e una pagina da cui chiedere un tavolo.','Go from a QR code to every dish. Give online visitors a way to request a table.'),
  cta:r('Prova il menù','Try the menu'),
  plan:r('Menù e prenotazioni','Menu and bookings'),
  detail:r(['Un menù mobile con categorie, prezzi e QR per i tavoli.','Menù con foto dei piatti, pagina del locale e richiesta di prenotazione.','Sito del ristorante, immagini dedicate, menù in più lingue e flusso di prenotazione.'],['A mobile menu with categories, prices and table QR codes.','Dish photos, a menu, a restaurant page and booking requests.','Restaurant website, custom photos, multilingual menus and a booking flow.']),
  first:r('Partiamo dai piatti più richiesti e semplifichiamo il passaggio dal menù al contatto.','Start with the most popular dishes and shorten the path from menu to contact.'),
  bring:r('Menù con prezzi, foto disponibili e modalità di prenotazione.','Menu with prices, available photos and how you take bookings.')},
 {id:'brand',label:'Brand',goal:r('Rinnovare l’identità del brand','Refresh my brand'),
  art:'branding',site:'fashion',stages:['merch','layout'],
  title:r(['Il tuo segno,','ovunque.'],['Your mark,','everywhere.']),
  pitch:r('Prova il logo su carta, abiti e accessori. Ritrova la collezione nello shop.','Test your logo on paper, clothing and accessories. See the collection in a working store.'),
  cta:r('Prova il logo','Try your logo'),
  plan:r('Identità e collezione','Identity and collection'),
  detail:r(['Una direzione visiva, palette e applicazione sul supporto più usato.','Identità coordinata, materiali stampati e anteprime della collezione.','Sistema di identità, materiali di lancio, merchandising e shop coordinato.'],['A visual direction, colour palette and one priority application.','A visual identity, printed materials and collection previews.','An identity system, launch materials, merchandise and a matching shop.']),
  first:r('Mettiamo il marchio sul primo oggetto che il cliente vede o porta con sé.','Start with the first object customers see or take home.'),
  bring:r('Logo attuale, colori e un prodotto su cui provarli.','Current logo, colours and one product to test them on.')}
]
export const timing=r(['Subito','Entro 3 mesi','Da definire'],['As soon as possible','Within 3 months','Undecided'])
export const budgets=r(['Fino a 1.500 €','1.500 – 5.000 €','Oltre 5.000 €','Da definire'],['Up to €1,500','€1,500 – €5,000','Over €5,000','Undecided'])
export const schedule=r(['Diamo precedenza a una prima uscita essenziale. Concordiamo subito la data.','Organizziamo anteprima, revisione e lancio intorno alla data scelta.','Prima fissiamo insieme la priorità e una data realistica.'],['Prioritise a focused first release and agree on a date.','Plan a preview, review and launch around your target date.','Agree on the priority and a realistic date first.'])


