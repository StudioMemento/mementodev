// One message and one language for both channels. All helpers work without a DOM.
const key = 'memento.brief.v1';
export const lifetime = 30 * 60 * 1000;
const safeLine = value => String(value ?? '').replace(/[\r\n\x00-\x1f]+/g,' ').trim().slice(0,160);
function encode(value) {
  // The caret can briefly split a surrogate pair on a mobile keyboard.
  const text = String(value);
  return encodeURIComponent(text.toWellFormed ? text.toWellFormed() :
    text.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g,p => p.length===2 ? p : '�'));
}
export function addresses({email, phone, subject, body}) {
  const subjectLine = safeLine(subject);
  const plain = String(body ?? '').replace(/\r\n?/g, '\n');
  const query = [subjectLine && 'subject='+encode(subjectLine), plain && 'body='+encode(plain.replace(/\n/g,'\r\n'))].filter(Boolean).join('&');
  return {
    email: 'mailto:'+email+(query ? '?'+query : ''),
    whatsapp: 'https://wa.me/'+phone.replace(/\D/g,'')+'?text='+encode(plain)
  };
}
export function projectLink(id, en=false) {
  return (en ? '/en' : '')+'/start/?progetto='+encode(id)+'#contatti';
}
export function context(search, names, en, draft) {
  const q = new URLSearchParams(search);
  const lookup = (items,id) => Object.prototype.hasOwnProperty.call(items,id) ? items[id] : '';
  const project = lookup(names.projects,q.get('progetto'));
  const service = lookup(names.services,q.get('ref')) || safeLine(q.get('servizio'));
  if (project) return {
    label: project, subject:(en?'Project enquiry':'Richiesta preventivo')+' · '+project,
    body: en ? 'Hello Memento! I’d like a quote for a project similar to '+project+'. Can we discuss the scope and timing?' :
      'Ciao Memento! Vorrei un preventivo per un progetto simile a '+project+'. Possiamo parlarne e valutare i tempi?'
  };
  if (service) return {
    label: service, subject:(en?'Enquiry':'Informazioni')+' · '+service,
    body: en ? 'Hello Memento! I’m interested in '+service+'. Could you tell me about costs and timing?' :
      'Ciao Memento! Mi interessa '+service+'. Potete darmi un’idea dei costi e dei tempi?'
  };
  if (q.get('from')==='levelup' && draft) return {...draft,label:en?'Your project brief':'La tua bozza'};
  return {label:'',subject:'',body:en?'Hello Memento! I’d like to discuss a project with you.':'Ciao Memento! Vorrei parlarvi di un progetto.'};
}
// One short-lived draft per tab. A reference prevents an old history entry
// from picking up the contents of a newer briefing.
let draftTimer;
export function saveDraft(id, subject, body) {
  try {
    sessionStorage.setItem(key,JSON.stringify({id,subject,body,expires:Date.now()+lifetime}));
    if (typeof window!=='undefined') {
      clearTimeout(draftTimer);
      draftTimer=setTimeout(()=>readDraft(id),lifetime+5);
    }
    return true;
  } catch { return false; }
}
export function forgetDraft(id) {
  try {
    if (JSON.parse(sessionStorage.getItem(key))?.id===id) sessionStorage.removeItem(key);
  } catch {}
}
export function readDraft(id) {
  try {
    const data=JSON.parse(sessionStorage.getItem(key));
    if (!data) return;
    if (!(data.expires>Date.now())) {sessionStorage.removeItem(key);return;}
    if (id && id===data.id && typeof data.body==='string' && data.body.trim())
      return {subject:safeLine(data.subject),body:data.body,expires:data.expires};
  } catch {}
}
