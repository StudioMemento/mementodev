import {sheetUV} from '../levelup-lab/print-sheet.js'
import places from '../templates/atlas.json' with {type:'json'}
import {design} from '../levelup-lab/print.js'
import {checkInsert} from './check-insert.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkPanels} from './check-carton.mjs'
import {fold,boardFrame,cameraDistance,assembly,openPose} from '../levelup-lab/carton.js'
import {menu,courses,sections} from '../levelup-lab/food-index.js'
import {models,lines,reels,labAssets,foodQR,printPlates,studioLight} from '../levelup-lab/media.js'
const unique=(items,count)=>assert.equal(new Set(items).size,count)
assert.equal(sheetUV.length,19)
for(const face of sheetUV){
 assert.ok(face.length>=3)
 for(const pair of face)assert.ok(pair.every(x=>x>0&&x<1),'Cut line must lie inside the artwork')
}
assert.deepEqual(places.map(p=>p.id),['piazza','maniago','pordenone','friuli','italia','europa','terra','via-lattea'])
for(const p of places){
 const bytes=readFileSync(new URL('../public/start/assets/atlante/'+p.id+'-'+p.edition+'.webp',import.meta.url))
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
}
assert.ok(lines.flat().every(m=>m.tilt===15))
assert.deepEqual(sections.map(s=>s.length),[12,12,12,6,6,6,12,6])
assert.equal(design().mode,0)
const looks=Array.from({length:78},(_,i)=>design(i+1))
unique(looks.map(x=>x.mode),6)
unique(looks.map(x=>x.paper),13)
unique(looks.map(x=>x.mode+'-'+x.paper),78)
for(const [i,look] of looks.entries()){
 assert.deepEqual(design(i+1),look)
 assert.notEqual(look.mode,design(i+2).mode)
 assert.notEqual(look.paper,design(i+2).paper)
}
assert.equal(reels.length,5)
unique(reels.map(r=>r.key),reels.length)
unique(reels.map(r=>r.cover),reels.length)
unique(reels.map(r=>r.src),reels.length)
for(const r of reels){
 assert.match(r.src,/^\/levelup\/assets\/lab\/reels\/[a-z]+-40\.mp4$/)
 assert.ok(labAssets.includes(r.cover)&&labAssets.includes(r.src))
 const video=readFileSync(new URL('../public'+r.src,import.meta.url))
 assert.equal(video.toString('ascii',4,8),'ftyp')
 assert.ok(video.indexOf('moov')>0&&video.indexOf('moov')<video.indexOf('mdat'))
 assert.ok(video.includes('avc1')&&video.includes('mp4a'))
}
assert.equal(lines[1][0].name,'17PRO')
assert.equal(lines[0][0].label.name,'White · Decal')
unique(lines[1].map(m=>m.screen),5)
for (const [i,m] of lines[1].entries()){
 assert.ok(labAssets.includes(m.screen))
 assert.ok(m.screen.endsWith('silk-42-'+i+'.webp'))
 m.views.forEach((v,j)=>assert.ok(v.endsWith('phone-45v'+i+'-'+j+'.webp')))
}
assert.deepEqual(lines[0].map(m=>m.rubber),[1,0,1,-1,-1])
assert.deepEqual(lines[1].map(m=>m.label.name),['Arancione cosmico','Argento','Blu profondo','Black','Gun Metal'])
assert.equal(models[3].edition,'3090 ROG STRIX')
assert.deepEqual(lines[3].map(m=>m.light),lines[4].map(m=>m.light))
assert.equal(models[3].file,'/levelup/assets/lab/model/gpu-36.glb')
assert.ok(lines[3].every(m=>m.zoom===models[3].zoom&&m.tilt===models[3].tilt))
unique(printPlates,10)
for(const file of [studioLight,...printPlates])assert.ok(labAssets.includes(file))
const env=readFileSync(new URL('../public'+studioLight,import.meta.url))
assert.equal(env.toString('ascii',12,16),'VP8L','Studio HDR atlas requires lossless WebP')
assert.match(readFileSync(new URL('../public'+foodQR,import.meta.url),'utf8'),/stroke="#ffffff"/)
unique(models.map(m=>m.file),5)
unique(lines[0].map(m=>m.map),5)
unique(lines[1].map(m=>m.light),5)
for (const [i,key] of ['decal','tangerine','ocean','obsidian','mint'].entries()){
 const model=lines[0][i]
 assert.ok(model.id===i&&model.map.endsWith('off-32-'+key+'.webp'))
 model.views.forEach((v,j)=>assert.ok(v.endsWith('off-45v'+i+'-'+j+'.webp')))
}
const food=JSON.parse(readFileSync(new URL('../public/levelup/food/catalog.json',import.meta.url)))
for(const d of menu){
 const item=food.items.find(it=>it.id===d.key)
 assert.deepEqual(d.ingredients,item.ingredients.it)
 assert.deepEqual(d.english,item.ingredients.en)
 assert.ok(item&&d.photo.endsWith(item.image)&&item.reveal&&item.priceCents===d.price*100)
}
for(const item of food.items)assert.equal(item.image,'assets/menu/'+item.id+'-a.webp')

unique(lines.flat().flatMap(m=>m.views),600)
for(const m of lines.flat())for(const p of m.views)assert.ok(labAssets.includes(p))
for (const [i,line] of lines.entries()){
 assert.equal(line.length,5)
 const model=models[i]
 assert.equal(new Set(line.map(v=>v.file)).size,1)
 const buffer=readFileSync(new URL('../public'+model.file,import.meta.url))
 assert.equal(buffer.toString('ascii',0,4),'glTF')
 assert.equal(buffer.readUInt32LE(8),buffer.length)
 const data=JSON.parse(buffer.toString('utf8',20,20+buffer.readUInt32LE(12)))
 assert.ok(data.extensionsRequired.includes('EXT_meshopt_compression'))
 const primitives=data.meshes.flatMap(m=>m.primitives)
 const faces=primitives.reduce((sum,p)=>sum+data.accessors[p.indices].count/3,0)
 assert.ok(faces>0&&faces<[40000,40000,85000,68000,49000][i])
 assert.ok(primitives.length<=[30,30,44,22,16][i])
 if(i>=2){
   assert.ok(buffer.length<1050000)
   assert.ok(data.asset.extras.license.includes('CC-BY-4.0'))
   assert.ok(data.images.length>0&&data.images.every(im=>im.mimeType==='image/webp'))
   assert.ok(data.materials.some(m=>m.name.includes(['Body_Paint','Case','Material.035'][i-2])))
   unique(line.map(v=>v.light),5)
   for(const v of line)v.views.forEach((url,j)=>assert.ok(url.endsWith(model.profile+(model.profile==='gpu'?'-47v':'-45v')+v.id+'-'+j+'.webp')))
 }
 if(model.profile==='phone')assert.ok(data.materials.some(m=>m.name==='BsXHDwLKqtDOfrW'))
 console.log(model.name+' · '+faces+' triangoli · '+primitives.length+' primitive · '+buffer.length+' byte')
}
const glb=readFileSync(new URL('../public'+models[0].file,import.meta.url))
assert.equal(glb.toString('ascii',0,4),'glTF')
assert.equal(glb.readUInt32LE(8),glb.length)
await checkInsert(glb)
const scene=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
assert.deepEqual(scene.nodes.map(n=>n.name).sort(),['BoxBottom','BoxTop','OFF_Emblems','OFF_Outsole','OFF_White'])
assert.equal(foodQR,'/levelup/assets/lab/food/memento-food.svg')
unique(courses.map(c=>c.id),food.categories.length)
unique(sections.flat().map(d=>d.key),food.items.length)
assert.ok(sections.every(section=>section.length>0))
const distances=f=>f.p.map((p,i)=>Math.hypot(...p.map((x,j)=>x-f.p[(i+1)%4][j])))
const rest=fold(0,0,true)
// No zoom or lateral motion during a horizontal orbit at any chosen
// pitch. Check both WebGL and Canvas, with every corner inside the gate.
for(const [clientWidth,clientHeight,column] of [[390,312,312],[1600,712,960],[844,265,590]]){
 const gate={clientWidth,clientHeight,parentElement:{clientWidth:column}}
 for(const t of [0,.15,.4,.55,.65,.72,.84,1])for(const distance of [0,cameraDistance(t)]){
  for(const pitch of [0,.4,-.78,1.3,-1.7,2.4,Math.PI]){
   const front=boardFrame(gate,t,fold(t,0,true,pitch),pitch,distance)
   for(let i=0;i<24;i++){
    const faces=fold(t,Math.PI*i/12,true,pitch)
    const {width,center}=boardFrame(gate,t,faces,pitch,distance)
    assert.ok(Math.abs(width-front.width)+Math.abs(center-front.center)<1e-8,'Horizontal orbit moved the lens')
    for(const face of faces)for(const [x,y,z] of face.p){
     const k=distance?distance/(distance-z):1
     assert.ok(2*Math.max(Math.abs(x*k),Math.abs(y*k-center)*clientWidth/clientHeight)<width)
    }
   }
  }
 }
}
for(const [i,[x,y,z]] of rest[0].p.entries()){
 const opposite=fold(0,Math.PI,true)[0].p[i]
 assert.ok(Math.abs(opposite[0]+x)+Math.abs(opposite[1]-y)+Math.abs(opposite[2]+z)<1e-8)
}
const sub=(x,y)=>x.map((v,i)=>v-y[i])
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
// Horizontal drags leave the centre of the base and the direction of
// the upright edges fixed, including after a separate elevation gesture.
for(const p of [openPose,.85,1])for(const pitch of [0,.28,-.4]){
 const t=assembly(p).fold
 const axis=yaw=>{
  const [base,back]=fold(t,yaw,true,pitch)
  const pivot=base.p[0].map((x,i)=>(x+base.p[2][i])/2)
  return [...pivot,...sub(back.p[3],back.p[0])]
 }
 const start=axis(0)
 for(let i=1;i<=48;i++)
  assert.ok(Math.hypot(...sub(start,axis(Math.PI*i/24)))<1e-8,'Yaw must stay on the box axis')
}
function hinged(parent,child){
 // A return or tab can be narrower than the parent edge.
 return parent.crease.some(i=>{
  const a=parent.p[i],u=sub(parent.p[(i+1)%4],a)
  const l=dot(u,u)
  const values=child.p.map(p=>sub(p,a)).filter(v=>Math.abs(dot(v,v)*l-dot(v,u)**2)<1e-8).map(v=>dot(v,u)/l)
  return values.length===2&&Math.min(1,Math.max(...values))-Math.max(0,Math.min(...values))>.1
 })
}
for(let t=0;t<=1000;t++){
 const faces=fold(t/1000,0,true);assert.equal(faces.length,19)
 checkPanels(faces,t/1000)
 for(const f of faces){
  assert.ok(f.p.flat().every(Number.isFinite))
  const ref=distances(rest[f.key])
  distances(f).forEach((x,i)=>assert.ok(Math.abs(x-ref[i])<1e-6))
  if(f.key===0)assert.equal(f.parent,null)
  else assert.ok(f.parent<f.key&&hinged(faces[f.parent],f),'Detached panel '+f.key+' at '+t)
 }
}
// Check the assembly itself in the box frame, independently of the orbit.
const local=t=>fold(t,0,'local')
const closed=local(1)
const wallX=Math.abs(closed[7].p[0][0]),insideX=Math.abs(closed[9].p[0][0])
const gapX=Math.abs(closed[5].p[0][0]),frontY=closed[4].p[0][1]
for(const f of closed.filter(f=>f.id==='dust')){
 for(const [x,y,z] of f.p){
  assert.ok(Math.abs(x)+.032<insideX && Math.abs(y)<frontY && z>0,'Dust flap must tuck inside both rims')
 }
}
for(const f of closed.filter(f=>f.id==='tongue')){
 for(const [x,,z] of f.p)assert.ok(Math.abs(x)>gapX+.016 && Math.abs(x)+.016<wallX && z>0)
 assert.ok(f.p.filter(([,y])=>y<frontY-.44).length===2,'Tongue must enter the locking pocket')
 for(let i=850;i<=1000;i++){
  const xs=local(i/1000)[f.key].p.map(([x])=>x)
  assert.ok(Math.max(...xs)-Math.min(...xs)<1e-6,'Locking tongue must already be folded')
 }
}
console.log('LevelUp · 5 modelli, 25 varianti, 600 viste, '+reels.length+' Reel MP4 locali, QR, 19 pannelli collegati senza intersezioni in 1.001 posizioni')
