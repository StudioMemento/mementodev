import {readFile,readdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {catalogueLayout} from '../public/projects/grid.js';
import {domains} from '../public/projects/catalogue.js';
import {coverPicture} from '../public/projects/media.js';
import {detailMarkup,playerMarkup,coverFits,fitGallery} from '../public/projects/project-layout.js';
import {spreadsFor} from '../public/projects/paper.js';

const root=new URL('../public/projects/dati/',import.meta.url);
const items=(await Promise.all((await readdir(root)).filter(f=>f.endsWith('.json')).map(async f=>JSON.parse(await readFile(new URL(f,root)))))).sort((a,b)=>a.order-b.order);
for(const category of ['all',...Object.keys(domains)]) {
  const tiles=items.filter(p=>category==='all'||p.domains.includes(category));
  const layout=catalogueLayout(tiles);
  for (const columns of [2,3,4]) {
    const cells=new Set();
    let slot=0,pairSlot=-1;
    for (const [i,tile] of tiles.entries()) {
      while (cells.has(slot)) slot++;
      const {cols,rows}=layout[i][columns-2];
      const label=category+' / '+columns+' / '+tile.id;
      assert([1,2].includes(rows*cols) && slot%columns+cols<=columns,label);
      if (pairSlot!==-1) assert.equal(slot,pairSlot,label);
      pairSlot=tile.pairNext && tiles[i+1]?.id===tile.pairNext ? slot+1 : -1;
      if (pairSlot!==-1) assert(pairSlot%columns!==0,label);
      if (rows===2) {
        assert.equal(tile.cover.tall.height,tile.cover.tall.width*2,label);
        assert.match(coverPicture(tile,false,layout[i]),/data-axis="rows"/);
      }
      if (cols===2) assert.ok(tile.cover.wide,label+' needs a wide image');
      for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
        const key=slot+y*columns+x;
        assert(!cells.has(key),label);
        cells.add(key);
      }
    }
    assert.equal(Math.max(...cells)+1,cells.size,'Empty grid cell in '+category);
    assert.equal(cells.size%columns,0,category+' / '+columns);
    if (category==='all') assert(layout.some(spans=>spans[columns-2].rows===2));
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
      assert(m.pages.every(page=>page.width>0 && page.height>0),item.id+' · formato pagina');
      const guide=m.single || m.pages[0].width/m.pages[0].height>1.3;
      assert(playerMarkup(item,index).includes('data-document="'+(guide?'single':'spread')+'"'));
      if (!guide) assert(m.pages.every(p=>p.width===p.height),item.id+' · fogli a doppia pagina');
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
