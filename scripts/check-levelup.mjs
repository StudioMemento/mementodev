import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkPanels} from './check-carton.mjs'
import {fold} from '../levelup-lab/carton.js'
import {models,lines,reels,menu,labAssets,foodQR} from '../levelup-lab/media.js'
const unique=(items,count)=>assert.equal(new Set(items).size,count)
unique(reels.map(r=>r.video),3)
assert.equal(lines[0][0].label.name,'White · Decal')
unique(models.map(m=>m.file),2)
unique(lines[0].map(m=>m.map),5)
unique(lines[1].map(m=>m.light),5)
for (const [i,key] of ['decal','tangerine','ocean','obsidian','mint'].entries()){
 const model=lines[0][i]
 assert.ok(model.id===i&&model.map.endsWith('off-27-'+key+'.webp'))
 model.views.forEach((v,j)=>assert.ok(v.endsWith('off-27v'+i+'-'+j+'.webp')))
}
for(const r of reels){
 const bytes=readFileSync(new URL('../public'+r.video,import.meta.url))
 assert.ok(bytes.includes(Buffer.from('soun'))&&bytes.includes(Buffer.from('vide')))
}
const food=JSON.parse(readFileSync(new URL('../public/levelup/food/catalog.json',import.meta.url)))
for(const d of menu){
 const item=food.items.find(it=>it.id===d.key)
 assert.ok(item&&d.photo.endsWith(item.image)&&item.reveal&&item.priceCents===d.price*100)
}
for(const item of food.items)assert.equal(item.image,'assets/menu/'+item.id+'-a.webp')

unique(lines.flat().flatMap(m=>m.views),240)
for(const m of lines.flat())for(const p of m.views)assert.ok(labAssets.includes(p))
const glb=readFileSync(new URL('../public'+models[0].file,import.meta.url))
assert.equal(glb.toString('ascii',0,4),'glTF')
assert.equal(glb.readUInt32LE(8),glb.length)
const scene=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
assert.deepEqual(scene.nodes.map(n=>n.name).sort(),['BoxBottom','BoxTop','OFF_Emblems','OFF_White'])
assert.equal(foodQR,'/levelup/assets/lab/food/memento-food.svg')
for(const dish of menu)assert.ok(labAssets.includes(dish.photo))
const distances=f=>f.p.map((p,i)=>Math.hypot(...p.map((x,j)=>x-f.p[(i+1)%4][j])))
const rest=fold(0)
for(let t=0;t<=1000;t++){
 const faces=fold(t/1000);assert.equal(faces.length,18)
 checkPanels(faces,t/1000)
 for(const lid of [true,false]){
  const main=faces.find(f=>f.id==='main'&&f.lid===lid)
  for(const f of faces.filter(f=>f.lid===lid)){
   assert.ok(f.p.flat().every(Number.isFinite))
   const ref=distances(rest.find(o=>o.key===f.key))
   distances(f).forEach((x,i)=>assert.ok(Math.abs(x-ref[i])<1e-6))
   if(f.id!=='main' && f.id!=='ear')assert.equal(f.p.filter(p=>main.p.some(v=>v.every((x,j)=>Math.abs(x-p[j])<1e-6))).length,2)
  }
 }
}
console.log('LevelUp · OFF singola, 240 viste, 3 video locali, 1 QR e 1001 posizioni senza intersezioni fra 18 pannelli')
