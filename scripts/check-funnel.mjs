// Exercise the same IT/EN renderers and outgoing addresses used in production.
// No network or test messages. Run once per language after fingerprinting.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {catalogue} from '../public/services/src/content.js';
import {detail} from '../public/services/src/render.js';
import {detailMarkup} from '../public/projects/project-layout.js';
import {isEnglish, translator, prefix} from '../public/js/lang.mjs';
import {addresses,context,saveDraft,readDraft,forgetDraft,lifetime} from '../public/js/enquiry.mjs';

const read = p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const readPage = p=>read('dist'+prefix+p+'index.html');
const decode = s=>s.replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&');
const settings=JSON.parse(read('templates/start.json'));
const start=readPage('/start/');
const names=JSON.parse(decode(start.match(/data-names="([^"]+)"/)[1]));
const base='https://mementostudio.it';
const subject = 'LevelUp · Memento';
const note='A&B + città, 1.500 €\nSeconda riga ✨';
function check(message,expected) {
  const links=addresses({email:settings.email,phone:settings.whatsapp,...message});
  const mail=new URL(links.email), wa=new URL(links.whatsapp);
  assert.equal(wa.hostname,'wa.me');
  assert.equal(wa.pathname,'/'+settings.whatsapp);
  assert.equal(mail.pathname,settings.email);
  const text=wa.searchParams.get('text');
  assert.equal(mail.searchParams.get('body').replaceAll('\r\n','\n'),text);
  assert.ok(text.includes(expected));
  if(message.subject)assert.equal(mail.searchParams.get('subject'),message.subject);
}
const href=(html,pattern)=>decode(html.match(pattern)?.[1]||'');
const checkCTA=(page,popup,pattern,expected,id,kind)=>{
  const raw=href(popup,pattern);
  const url=new URL(raw,base);
  assert.equal(href(page,pattern),raw,kind+' / '+id);
  assert.equal(url.pathname,prefix+'/start/');
  assert.equal(url.hash,'#contatti');
  assert.equal(url.searchParams.get(kind),id);
  const msg=context(url.search,names,isEnglish);
  assert.equal(msg.label,expected);
  assert.ok(msg.body.startsWith(isEnglish?'Hello':'Ciao'));
  check(msg,expected);
};
const items=[...catalogue.services,...catalogue.bundles];
for(const item of items){
  const route='/services/'+(item.kind==='bundle'?'bundle':'servizio')+'/'+item.id+'/';
  checkCTA(readPage(route),detail(item),/class="answer-frame answer-start mm-tab" href="([^"]+)"/,item.title,item.id,'ref');
}
const {localize}=translator(isEnglish?JSON.parse(read('i18n/en/projects.json')):null);
const projects=readdirSync(new URL('../public/projects/dati/',import.meta.url)).filter(s=>s.endsWith('.json'));
for(const name of projects){
  const data=localize(JSON.parse(read('public/projects/dati/'+name)));
  const page=readPage('/portfolio/'+data.id+'/');
  const dialog=detailMarkup(data);
  checkCTA(page,dialog,/href="([^"]*\/start\/\?progetto=[^"]+)"/,data.title,data.id,'progetto');
  for(const id of data.services || [])assert.ok(items.some(i=>i.id===id),id);
  if(data.need)for(const k of ['need','work','delivered']){
    assert.ok(data[k]&&dialog.includes(data[k])&&page.includes(data[k]));
  }
}
assert.equal(items.length,Object.keys(names.services).length);
assert.equal(projects.length,Object.keys(names.projects).length);
assert.ok(readPage('/').includes(isEnglish?'Let’s talk':'Parliamone'));
assert.ok(readPage('/levelup/').includes('class="brief-jump"><a href="#progetto"'));
const fallback=new URL(href(start,/id="mm-whatsapp-link" href="([^"]+)"/));
assert.equal(fallback.searchParams.get('text'),context('',names,isEnglish).body);
assert.equal(saveDraft('a',subject,note),false); // storage unavailable
const data=new Map();
globalThis.sessionStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
assert.ok(saveDraft('a',subject,note));
assert.equal(readDraft('unrelated'),undefined);
const msg=context('?from=levelup&draft=a',names,isEnglish,readDraft('a'));
assert.equal(msg.subject,subject);
check(msg,note);
forgetDraft('a');
assert.equal(readDraft('a'),undefined);
assert.ok(saveDraft('b',subject,note));
const now=Date.now;
Date.now=()=>now()+lifetime+1;
try{assert.equal(readDraft('b'),undefined);assert.equal(data.size,0)}finally{Date.now=now;delete globalThis.sessionStorage}
console.log('DEF62 · '+(isEnglish?'EN':'IT')+' · '+items.length+' offerte e '+projects.length+' progetti in popup e pagine, email, WhatsApp, bozza e scadenza verificati');
