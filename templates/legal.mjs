import { readFile } from 'node:fs/promises';
import { chevronMark } from '../public/js/interface-icons.mjs';
import { isEnglish } from '../public/js/lang.mjs';

// The heading is split in two lines on phones; English reverses the word order.
const HEADING = isEnglish ? ['LEGAL', 'INFORMATION'] : ['INFORMAZIONI', 'LEGALI'];

const { professionisti } = JSON.parse(await readFile(new URL('./dati-legali.json', import.meta.url), 'utf8'));
const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
// Keep short editorial groups together. A tilde marks a nonbreaking space in
// copy only. Inline links keep their own text, punctuation and destinations.
const prose = text => text.replaceAll('~', '&nbsp;');
const paragraph = (...sentences) => '<p>'+sentences.map(prose).join('<br class="sentence-break" hidden> ')+'</p>';
const block = (title, ...content) => `<section class="legal-block"><h3>${title}</h3>${content.join('')}</section>`;
const identity = person => `<span class="professional-name">${escape(person.nome)}</span> <span class="vat">P. IVA ${escape(person.partitaIVA)}</span>`;

export function sharedLegal(contact) {
  const names = professionisti.map(person => escape(person.nome).replaceAll(' ', '~')).join(' e ');
  const email = `<a href="mailto:${escape(contact.email)}">${escape(contact.email)}</a>`;
  const phone = `<a href="tel:${escape(contact.phone)}">${escape(contact.phoneLabel)}</a>`;
  const address = `<address>${escape(contact.addressLine)}<br>${escape(contact.addressCity)}</address>`;
  const panels = [
    { id: 'cookie', title: 'Cookie', blocks: [
      block('Statistiche e tracciamento',
        paragraph('Su questo sito non impostiamo cookies e non raccogliamo~dati.',
          'Non misuriamo le~visite, non profiliamo i~visitatori e non usiamo pixel~pubblicitari.'),
        paragraph('Le immagini, i caratteri e le anteprime sono ospitati sul~sito.',
          'Per servire e proteggere le~pagine, Vercel tratta i dati tecnici di~connessione, incluso l’indirizzo~IP.',
          'La sezione~<a href="#privacy">Privacy</a> descrive questo trattamento e l’uso dei dati che scegli di inviarci quando ci~contatti.')),
      block('Esperienze e link esterni',
        paragraph('Quando avvii una~demo, il browser si collega al sito che la~ospita.',
          'Lo stesso accade quando apri una~mappa, un social o una piattaforma di~contatto.'),
        paragraph('Il servizio che apri riceve i dati di connessione e può usare cookie propri secondo la sua~informativa.')),
    ] },
    { id: 'privacy', title: 'Privacy', blocks: [
      block('Chi tratta i dati',
        paragraph(`${names} gestiscono insieme le richieste della casella~condivisa.`,
          'Sono contitolari per queste richieste e puoi rivolgerti a ciascuno dei~due.'),
        address, paragraph(email)),
      block('Contatti e preventivi',
        paragraph('Usiamo il~nome, il recapito e il messaggio che scegli di~inviarci.',
          'Quando passi da LevelUp a Start, il browser conserva la bozza nella scheda per 30 minuti.',
          'La riceviamo solo quando invii il messaggio via email o WhatsApp.'),
        paragraph('Per un preventivo la base giuridica è la tua richiesta di misure precontrattuali (art.~6.1.b~GDPR).',
          'Per le altre domande è il legittimo interesse a rispondere (art.~6.1.f).',
          'Per ricevere una risposta serve un~recapito.')),
      block('Navigazione e fornitori',
        paragraph('Vercel ospita il~sito.',
          'Tratta i dati di~connessione, incluso l’indirizzo~IP, per mostrare le pagine e proteggerle da~abusi, sulla base del legittimo interesse (art.~6.1.f~GDPR).',
          'Aruba gestisce la casella~email.'),
        paragraph('Se apri una~demo, una mappa o un canale~esterno, il relativo gestore riceve i dati di connessione e applica la propria~informativa.')),
      block('Tempi di conservazione',
        paragraph('Conserviamo i messaggi per il tempo necessario a rispondere e a concludere l’eventuale~trattativa.',
          'I dati di connessione sono trattati per il tempo necessario a fornire il sito e verificarne la~sicurezza.'),
        paragraph('In caso di~incarico, il professionista che lo riceve tratta i dati per eseguire il contratto e conserva i documenti fiscali e contabili per i termini di~legge.')),
      block('Trasferimenti di dati',
        paragraph('Vercel può trattare dati anche fuori dallo Spazio economico~europeo, inclusi gli Stati~Uniti.'),
        paragraph('Le garanzie~applicabili, comprese le clausole contrattuali standard dell’UE quando~richieste, sono descritte nell’<a href="https://vercel.com/legal/dpa">accordo sul trattamento dei dati di~Vercel</a>.')),
      block('I tuoi diritti',
        paragraph('Puoi chiedere accesso,~rettifica, cancellazione,~limitazione e, quando applicabile,~portabilità.',
          'Puoi opporti ai trattamenti basati sul legittimo interesse per motivi legati alla tua~situazione.'),
        paragraph(`Per esercitare i tuoi diritti scrivi a~${email}.`,
          'Puoi anche presentare reclamo al <a href="https://www.garanteprivacy.it/">Garante per la protezione dei dati~personali</a>.')),
    ] },
    { id: 'note-legali', title: 'Note legali', blocks: [
      block('Il progetto',
        paragraph('MEMENTO è un~concetto.', 'È il progetto creativo condiviso da due liberi professionisti~indipendenti.')),
      block('Domicilio e contatti',
        paragraph('Domicilio professionale di~entrambi'), address,
        `<ul class="legal-contacts"><li>${email}</li><li>${phone}</li></ul>`),
    ] },
  ];
  const taxID = 'partite-iva';
  const links = panels.map(({id,title}) => `<a class="legal-link" href="/legal/#${id}">${title}</a>`).join('');
  const credits = professionisti.map(person => `<a class="legal-box professional-box" href="/legal/#${taxID}">${identity(person)}</a>`).join('');
  const footer = `<footer class="legal-foot" aria-label="Informazioni legali">
    <nav class="legal-menu" aria-label="Informative"><div class="legal-row legal-box">${links}</div>
      <a class="legal-overview legal-box" href="/legal/" aria-label="Apri la pagina delle informazioni legali">${chevronMark('right', 'legal-chevron')}</a>
    </nav><div class="professional-boxes">${credits}</div></footer>`;
  const sections = [...panels, {id:taxID, title:'Partite IVA', blocks:[
    `<dl class="legal-identities">${professionisti.map(person => `<dt>${escape(person.nome)}</dt><dd>P. IVA ${escape(person.partitaIVA)}</dd>`).join('')}</dl>`
  ]}];
  const page = `<main id="informazioni-legali" class="legal-page">
    <header class="legal-page-head"><h1 class="mm-type"><span class="legal-line legal-wide">${HEADING.join(' ')}</span></h1>
      <p class="legal-phone-lines mm-type" aria-hidden="true"><span class="legal-line legal-phone">${HEADING[0]}</span><span class="legal-line legal-phone">${HEADING[1]}</span></p>
    </header>
    ${sections.map(({id,title,blocks}) => `<section class="legal-panel mm-tab" id="${id}" aria-labelledby="titolo-${id}">
      <h2 class="mm-type" id="titolo-${id}">${title}</h2><div class="legal-content">${blocks.join('')}</div>
    </section>`).join('')}
  </main>`;
  return { footer, page };
}
