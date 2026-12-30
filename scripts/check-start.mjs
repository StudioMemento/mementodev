import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import start from '../templates/start.json' with {type:'json'}
import pages from '../i18n/en/pages.json' with {type:'json'}

const unique=(items,count)=>assert.equal(new Set(items).size,count)
assert.equal(start.faq.length,3)
unique(start.faq.map(group=>group.id),3)
unique(start.faq.map(group=>group.image),3)
unique(start.faq.flatMap(group=>group.questions.map(q=>q.id)),12)
for (const {questions,image} of start.faq) {
 assert.equal(questions.length,4)
 for (const {id,q,a,href} of questions) {
  assert.equal(href,undefined,'FAQ answers must remain plain text')
  assert.ok(pages[q],`Missing English FAQ: ${q}`)
  for (const answer of [a,pages[a]]) {
    const lines=answer.split('\n')
    assert.equal(lines.length,id==='people' ? 1 : 2)
    for (const line of lines) assert.match(line,/^\S.*[.!?]$/u)
    assert.ok(lines.every(line=>line===line.trim() && !/[<>]/.test(line)))
  }
 }
 for(const width of [512,1080]){
  const bytes=readFileSync(new URL(`../public/start/assets/faq/${image}-${width}.webp`,import.meta.url))
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
 }
}
console.log('Start · 3 categorie illustrate e 12 risposte in IT e EN')

const {atlasFiles,frames,url} = await import('../public/start/atlas/media.mjs');
const {names,stops,duration,camera} = await import('../public/start/atlas/data.mjs');
assert.deepEqual(start.faq.map(group=>group.title),['Studio','Progetto','Collaborazione']);
assert.equal(names.length,12);
assert.deepEqual(names[7],['Pordenone','Pordenone']);
const {journey}=await import('../templates/journey.mjs');
const markup=journey();
assert.equal((markup.match(/class="flight-tick/g)||[]).length,stops.length);
assert.equal((markup.match(/type="range"/g)||[]).length,1);
assert.equal(stops.length,names.length);
assert.equal(stops.at(-1),duration);
stops.forEach((time,i)=>assert.equal(camera(time).q,i));
assert.equal(Object.keys(frames).length,39);
for (const [key,[first,len]] of Object.entries(frames)) {
  const file=readFileSync(new URL('../public'+url(key),import.meta.url));
  assert.equal(file.readUInt32BE(),0x1a45dfa3);
  assert(first > 0 && len > 0 && first+len <= file.length);
}
for (const name of atlasFiles.filter(asset=>asset.endsWith('.webp'))) {
  const file=readFileSync(new URL('../public'+name,import.meta.url));
  assert.equal(file.toString('ascii',8,12),'WEBP');
}
console.log('Start · Atlante XIV · 12 tappe e 39 fotogrammi VP9 verificati');
