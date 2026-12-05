import { readFile } from 'node:fs/promises';
const data = JSON.parse(await readFile(new URL('./dati-legali.json', import.meta.url), 'utf8'));
const escape = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const holder = person => [person.intestazione || person.nome, person.partitaIVA].filter(Boolean).map(escape).join(' · ');
export const homeFiscal = data.professionisti.filter(p => p.partitaIVA).map(p => 'P. IVA ' + holder(p)).join('　·　');
export function legalFooter() {
  const policies = Object.entries(data.informative);
  const links = policies.map(([id,p]) => `<button type="button" data-legal="${escape(id)}" aria-haspopup="dialog" aria-controls="legal-dialog">${escape(p.title)}</button>`).join('');
  const people = data.professionisti.map(person => `<span>P. IVA ${holder(person)}</span>`).join('');
  const sections = policies.map(([id,p]) => `<section data-policy-panel="${escape(id)}" hidden><h2 tabindex="-1">${escape(p.title)}</h2>${p.paragraphs.map(line => `<p>${escape(line)}</p>`).join('')}${id==='studio'?data.professionisti.filter(v=>v.partitaIVA).map(v=>`<p>${holder(v)}</p>`).join(''):''}${p.subject?`<a href="mailto:${escape(data.email)}?subject=${encodeURIComponent(p.subject)}">${escape(p.contact)}</a>`:''}</section>`).join('');
  return `<footer class="legal-foot" aria-label="Informazioni legali"><div class="legal-row" tabindex="0">${links}${people}</div></footer><dialog id="legal-dialog" aria-label="Informazioni legali"><button type="button" aria-label="Chiudi" data-legal-close>×</button>${sections}</dialog><script type="module" src="/js/legal.mjs"></script>`;
}
