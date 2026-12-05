import { escape } from '../public/services/src/render.js';

const professionals = [
  { name: 'Gianluigi Rizzo', vat: '01955100936' },
  { name: 'Bahar Nuruddin', vat: '01966770933' },
];

function block(title, ...paragraphs) {
  return `<section class="legal-block"><h3>${title}</h3>${paragraphs.map(text => `<p>${text}</p>`).join('')}</section>`;
}

export function servicesLegal(contact) {
  const email = `<a href="mailto:${escape(contact.email)}">${escape(contact.email)}</a>`;
  const phone = `<a href="tel:${escape(contact.phone)}">${escape(contact.phoneLabel)}</a>`;
  const address = escape(contact.addressLine + ', ' + contact.addressCity);
  const names = professionals.map(person => escape(person.name)).join(' e ');
  const identity = ({name,vat}) => `<strong>${escape(name)}</strong> <span class="vat">P. IVA ${escape(vat)}</span>`;
  const panels = [
    { id: 'cookies', title: 'Cookie', blocks: [
      block(
        'Navigazione',
        'La pagina Servizi non imposta cookie e non usa strumenti di analisi, pixel pubblicitari o altri tracciatori.',
        'Il browser usa la propria cronologia per tornare alla scheda precedente.',
      ),
      block(
        'Se ci contatti',
        'Il modulo prepara una bozza sul tuo dispositivo.',
        'Riceviamo il messaggio solo quando lo invii dalla tua app di posta.', email,
      ),
    ] },
    { id: 'privacy', title: 'Privacy', blocks: [
      block(
        'Chi gestisce le richieste',
        `${names} sono contitolari per le richieste della casella condivisa e decidono insieme come seguire contatti e preventivi.`,
        `Puoi rivolgerti a ciascuno dei due.`,
        `${email}<br>${address}`,
      ),
      block(
        'Contatti e preventivi',
        'Usiamo nome, recapito e messaggio per risponderti.',
        'Per un tuo preventivo adottiamo misure precontrattuali su richiesta (art. 6.1.b GDPR).',
        'Per domande generali o aziendali vale il legittimo interesse a rispondere alla corrispondenza (art. 6.1.f).',
        'Scriverci è facoltativo, ma per risponderti ci serve un recapito.',
      ),
      block(
        'Per quanto tempo',
        'Conserviamo lo scambio fino alla risposta e alla chiusura dell’eventuale trattativa.',
        'Chi riceve l’incarico usa i dati per eseguire il contratto e conserva i documenti fiscali e contabili per i termini di legge.',
      ),
      block(
        'Navigazione e posta',
        'Vercel ospita il sito e tratta i dati di connessione, incluso l’indirizzo IP, per il tempo necessario a servire le pagine e verificare eventuali abusi.',
        'La base è il legittimo interesse a fornire e proteggere il sito (art. 6.1.f).',
        'Aruba gestisce la casella e il recapito dei messaggi.',
      ),
      block(
        'Trasferimenti',
        'Vercel può trattare dati anche negli Stati Uniti.',
        'Per i trasferimenti che lo richiedono, Vercel applica le clausole contrattuali standard UE indicate nell’<a href="https://vercel.com/legal/dpa">accordo di Vercel</a>.',
      ),
      block(
        'I tuoi diritti',
        'Puoi chiedere accesso, rettifica, cancellazione, limitazione e, quando applicabile, portabilità.',
        'Puoi opporti ai trattamenti basati sul legittimo interesse per motivi legati alla tua situazione.',
        `Puoi scrivere a ciascuno tramite ${email} e presentare reclamo al <a href="https://www.garanteprivacy.it/">Garante per la protezione dei dati personali</a>.`,
      ),
    ] },
    { id: 'studio', title: 'Note legali', blocks: [
      block(
        'Il progetto',
        'Memento Design Studio è il progetto creativo condiviso da due liberi professionisti indipendenti.',
        ...professionals.map(identity),
      ),
      block(
        'Domicilio e contatti',
        `Domicilio professionale di entrambi<br>${address}`, email, phone,
      ),
    ] },
  ];
  const links = panels.map(({id,title}) => `<button class="legal-box" type="button" data-legal="${id}" aria-haspopup="dialog" aria-controls="legal-dialog">${title}</button>`).join('');
  const people = professionals.map(person => `<div class="legal-box professional-box">${identity(person)}</div>`).join('');
  const footer = `<footer class="legal-foot" aria-label="Informazioni legali"><div class="legal-row">${links}</div><div class="professional-boxes">${people}</div></footer>`;
  const close = `<button type="button" aria-label="Chiudi" data-legal-close><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m3 3 14 14m0-14L3 17" fill="none" stroke="currentColor" stroke-width="1.25"/></svg></button>`;
  const sections = panels.map(({id,title,blocks}) => `<section data-policy-panel="${id}" hidden>
    <header class="legal-heading"><h2 id="legal-title-${id}" tabindex="-1">${title}</h2>${close}</header>
    <div class="legal-content">${blocks.join('')}</div></section>`).join('');
  const fallback = panels.map(({title,blocks}) => `<details><summary>${title}</summary><div class="legal-content">${blocks.join('')}</div></details>`).join('');
  const dialog = `<dialog id="legal-dialog" aria-label="Informazioni legali">${sections}</dialog><noscript><div class="services-legal-fallback">${fallback}</div></noscript>`;
  return { footer, dialog };
}
