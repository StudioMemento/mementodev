import {readFile,readdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {gridSpans} from '../public/projects/grid.js';
import {domains} from '../public/projects/catalogue.js';
import {detailMarkup} from '../public/projects/project-layout.js';
import {spreadsFor} from '../public/projects/paper.js';

const root=new URL('../public/projects/dati/',import.meta.url);
const items=(await Promise.all((await readdir(root)).filter(f=>f.endsWith('.json')).map(async f=>JSON.parse(await readFile(new URL(f,root)))))).sort((a,b)=>a.order-b.order);
for(const category of ['all',...Object.keys(domains)]) {
  const tiles=items.filter(p=>category==='all'||p.domains.includes(category));
  for (const columns of [2,3,4]) {
    const spans=gridSpans(tiles,columns);
    let used=0;
    for(const [i,s] of spans.entries()){
      assert(s===1||s===2);
      used+=s;
      assert(used<=columns,'Empty slot in '+category+' before '+tiles[i].id);
      if(tiles[i].pairNext===tiles[i+1]?.id && tiles[i].pairNext)assert(used<columns,'Split pair in '+category);
      used%=columns;
    }
    assert.equal(used,0,category+' / '+columns);
  }
}
const shorts=new Set();
for (const item of items) {
  const html=detailMarkup(item);
  assert(!html.includes('experience-label')&&!html.includes('experience-start-label'));
  assert.equal((html.match(/class="experience-board /g)||[]).length,item.players.length);
  for (const m of item.players) {
    if (m.type==='pdf') {
      assert(m.pages.length>0);
      for (const single of [false,true]) assert.deepEqual(spreadsFor(m.pages.length,single).flat().filter(Boolean),m.pages.map((_,i)=>i+1));
    }
    if (m.type==='web') assert(m.previews?.every(([ratio,path])=>ratio>0 && path.endsWith('.webp')), item.id);
    if (m.type==='reel') {
      const id=m.url.split('/').pop();
      assert.equal(id.length,11);
      assert(m.embed.includes('/embed/'+id+'?'));
      assert(!shorts.has(id));
      shorts.add(id);
    }
  }
}
assert.deepEqual(spreadsFor(16).slice(0,2),[[null,1],[2,3]]);
console.log('Portfolio · '+items.length+' schede, '+shorts.size+' Shorts, 7 filtri × 3 griglie verificate.');
