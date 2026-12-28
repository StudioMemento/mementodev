import {readFile,readdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {gridSpans} from '../public/projects/grid.js';
import {domains} from '../public/projects/catalogue.js';
import {coverPicture} from '../public/projects/media.js';
import {detailMarkup,playerMarkup,coverFits,fitGallery} from '../public/projects/project-layout.js';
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
  assert.match(coverPicture(item), /<img class="mm-true-colour"/);
  const html=detailMarkup(item);
  assert(!html.includes('experience-label')&&!html.includes('experience-start-label'));
  assert.equal((html.match(/class="experience-board /g)||[]).length,item.players.length);
  for (const [index,m] of item.players.entries()) {
    if (m.type!=='pdf') {
      const expected={web:'web',video:'video',reel:'video',sketchfab:'3d',model:'3d'}[m.type];
      const markup=playerMarkup(item,index);
      assert(expected && markup.includes('data-mark="'+expected+'"'), item.id+' · icona del player');
      assert(markup.includes('mm-preview-focus') && markup.includes('mm-preview-photo'), item.id+' · diffusione anteprima');
    }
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
assert.deepEqual(spreadsFor(2),[[null,1],[2,null]]);
assert.deepEqual(spreadsFor(16).at(-1),[16,null]);
assert.deepEqual(spreadsFor(2,true),[[1],[2]]);
const desk=items.find(item=>item.id==='desk');
const embed=new URL(desk.players[0].embed);
assert.equal(embed.origin+embed.pathname,'https://sketchfab.com/models/1309b1a1e56c45af83cb0108ff5dda4a/embed');
const aspect=desk.gallery.reduce((sum,art)=>sum+art.width/art.height,0)/desk.gallery.length;
assert.ok(coverFits(16/9,aspect) && !coverFits(4/3,aspect));
assert.ok(coverFits(.9,1) && coverFits(1,.9) && !coverFits(.899,1));
const picture={dataset:{aspect:16/9},toggleAttribute(key,flag){this[key]=flag;}};
const stage={clientWidth:960,clientHeight:594,children:[picture]};
fitGallery({querySelector:()=>stage});
assert.equal(picture['data-fit-cover'],true);
stage.clientHeight=880;
fitGallery({querySelector:()=>stage});
assert.equal(picture['data-fit-cover'],false);
console.log('Portfolio · '+items.length+' schede, '+shorts.size+' Shorts, 7 filtri × 3 griglie verificate.');
