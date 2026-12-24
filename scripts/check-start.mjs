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
 for (const {a} of questions) {
  for (const answer of [a,pages[a]]) assert.equal(answer.split('\n').filter(Boolean).length,2)
 }
 for(const width of [512,1080]){
  const bytes=readFileSync(new URL(`../public/start/assets/faq/sketch-${image}-${width}.webp`,import.meta.url))
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
 }
}
console.log('Start · 3 categorie illustrate e 12 risposte di due righe in IT e EN')
