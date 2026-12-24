// Test the same stream reader as the viewer with both CDN representations.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { modelBytes } from '../public/studio/v30/studio-stream.mjs';

let original;
for (const name of ['studio-room.glb.gz','studio-room-lite62.glb.gz','studio-interior.glb.gz']) {
  const file = new URL('../public/studio/v30/' + name, import.meta.url);
  const bytes = await readFile(file);
  const read = async payload => {
    let last = -1;
    const buffer = await modelBytes(new Response(payload), p => {
      assert.ok(p >= last && p <= 100, name);
      last = p;
    }, file.href);
    assert.equal(last, 100, name);
    return Buffer.from(buffer);
  };
  const raw = await read(bytes);
  assert.equal(raw.toString('ascii', 0, 4), 'glTF', name);
  assert.equal(raw.readUInt32LE(4), 2, name);
  assert.equal(raw.readUInt32LE(8), raw.length, name);
  assert.ok(raw.equals(await read(raw)), name);
  if(name.startsWith('studio-room')){
    const end=20+raw.readUInt32LE(12);
    const data=JSON.parse(raw.subarray(20,end));
    const binary=raw.subarray(end+8);
    const geometry=[];
    const textures=new Set(data.images.map(i=>i.bufferView));
    for (const [i,v] of data.bufferViews.entries()){
      for(const block of [v, v.extensions?.EXT_meshopt_compression]){
        if(block?.buffer!==0) continue;
        const start=block.byteOffset||0;
        const piece=binary.subarray(start,start+block.byteLength);
        assert.equal(piece.length,block.byteLength);
        if(textures.has(i))assert.equal(piece.toString('ascii',8,12),'WEBP');
        else geometry.push(piece);
      }
    }
    const identity={meshes:data.meshes,accessors:data.accessors,nodes:data.nodes,geometry};
    if(!original)original=identity;
    else {
      assert.ok(bytes.length<3400000);
      assert.deepEqual(identity,original,'Lite must preserve animation vertices and all geometry');
    }
  }
}
console.log('Studio V30 · modelli esterno e interno verificati in formato GLB e GZip');

import { clipOffset, studioWalls, studioRay, studioView, studioOccluded, magnifiedFov, defaultInsideFov, interiorLens } from '../public/studio/v30/studio-camera.mjs';

// A clear path through the desk, two doorways and a stop at the back wall.
const floor = studioWalls(null);
for (let z = 1.3; z >= -2.85; z -= .025) assert.ok(floor.horizontal(.39,z) > .16);
for (const z of [-1.1,-2.1]) assert.ok(floor.horizontal(-2.28,z) > .3);
assert.equal(floor.horizontal(.39,-3.04),0);
assert.equal(floor.horizontal(-1.8,-1.7),0);
assert.equal(studioWalls({distance:()=>.12}).horizontal(0,0),.12);

const camera = {
  mode:'outside', width:390, height:844, radius:12,
  eye:[0,0,12], forward:[0,0,1], up:[0,1,0], right:[1,0,0],
  opticalBase:10, opticalSlope:0
};
for (const outsideFov of [0,20,32,48]) {
  const view=studioView({...camera,outsideFov});
  assert.deepEqual(view.eye,[0,0,12+clipOffset]);
  assert.equal(view.opticalSlope,0);
  assert.equal(view.opticalBase,camera.opticalBase);
  assert.deepEqual(studioRay(view,0,0).back,studioRay(view,390,844).back);
  assert.ok(studioOccluded(view.eye,view.forward,80,[[[-1,-1,-1],[1,1,1]]]));
  assert.ok(!studioOccluded(view.eye,view.forward,1,[[[-1,-1,-1],[1,1,1]]]));
}
assert.equal(studioView(camera).opticalSlope,0);
console.log('Studio · pareti, passaggi e angoli di campo verificati');

import {films, reelScreens, reelIndexCount, setReelUV, youtubeReel, screensInView, screenProjection} from '../public/studio/v30/studio-reels.mjs';

for (const aspect of [320/568,390/844,768/1024,1440/900,1920/1080,844/390,32/9]) {
  const angle=defaultInsideFov(aspect);
  const near=magnifiedFov(angle,1.27,aspect);
  assert.ok(near<angle && Math.abs(angle-magnifiedFov(near,1/1.27,aspect))<1e-5);
  assert.equal(magnifiedFov(angle,1e3,aspect),interiorLens(aspect,1));
  assert.equal(magnifiedFov(angle,.001,aspect),interiorLens(aspect,0));
  for(let i=0;i<=100;i++){
    const a=interiorLens(aspect,i/100);
    if(i>0)assert.ok(a<interiorLens(aspect,(i-1)/100));
    const long=360/Math.PI*Math.atan(Math.tan(a*Math.PI/360)*Math.max(1,aspect));
    assert.ok(long>=73.999 && long<=130.001);
  }
}
const uv=new Float32Array(8*reelScreens.length).fill(-1);
assert.equal(reelScreens.length,12);
assert.equal(reelIndexCount,72);
assert.equal(new Set(reelScreens.map(s=>s.id)).size,5);
for(const video of [true,false])for(const time of [0,.5,2.1,14.4,123.2]){
  setReelUV(uv,time,video);
  for(const [i,display] of reelScreens.entries()){
    const coords=uv.slice(8*i,8*i+8),col=display.face[5];
    assert.equal(films[col].id,display.id);
    assert.ok(coords.every((v,k)=>k%2?v>0 && v<1:v>col/5 && v<(col+1)/5));
    assert.ok(Math.abs((coords[5]-coords[1])*(video?1:8)-.976)<.001);
  }
}
for(const [i,reel] of reelScreens.entries()){
  const [x,y,z,,side]=reel.face;
  const view=side?{...camera,forward:[1,0,0],right:[0,0,-1],eye:[12,0,0]}:camera;
  const {cx,cy}=screenProjection(view,i);
  const ray=studioRay(view,cx,cy),distance=side?12-x:12-z;
  assert.ok([x,y,z].every((v,k)=>Math.abs(v-ray.origin[k]+distance*ray.back[k])<1e-6));
  const url=new URL(youtubeReel(reel));
  assert.equal(url.pathname,'/embed/'+reel.id);
  assert.equal(url.searchParams.get('playlist'),reel.id);
  for (const param of ['autoplay','mute','playsinline','loop']) assert.equal(url.searchParams.get(param),'1');
}
assert.ok(!screensInView({...camera,mode:'inside'}));
assert.ok(screensInView({...camera,width:1600,height:900}));
console.log('Studio · limiti zoom, inquadrature e 12 schermi, 5 Reel e coordinate video verificate');

import {cityBlocks} from '../public/studio/v30/studio-city.mjs';
import {farRadius,radiusAt,sliderAt} from '../public/studio/v30/studio-camera.mjs';

// A positive-X / positive-Z tower can be seen from all four sides. The
// corner UVs of the returns must agree with the corresponding front panels.
const drawn=[],front=[.2,.1,.3,.5],side=[.3,.1,.4,.5];
const blocks=cityBlocks({
  face(...args){drawn.push(args);},
  quad(...args){drawn.push(args);}
},[front,side]);
blocks.box(7,1,6,2,4,3,0,1);
assert.equal(drawn.length,5);
assert.deepEqual(drawn[2],[[6,1,4.5],[6,1,7.5],[6,-3,7.5],[6,-3,4.5],side]);
assert.deepEqual(drawn[3],[[8,1,4.5],[6,1,4.5],[6,-3,4.5],[8,-3,4.5],front]);
drawn.length=0;
blocks.walls(7,-3,6,2,2,3,front,side);
assert.equal(drawn.length,4);
assert.deepEqual(drawn[2][0],drawn[3][1]);
drawn.length=0;
blocks.box(-12,-1,-10,2,4,3,0,1);
assert.equal(drawn.length,3);
drawn.length=0;
blocks.box(6,8,-4,2,3,3,0,1);
assert.equal(drawn.length,5);
assert.ok(drawn.at(-1).slice(0,4).every(p=>p[1]===5));

for(const near of [3.5,4.1,5.25]) {
  const values=Array.from({length:101},(_,i)=>i/100);
  const lens=studioView({...camera,outsideFov:32}).opticalSlope;
  for(const value of values) {
    const radius=radiusAt(value,near);
    assert.ok(radius>=near-1e-8 && radius<=farRadius);
    assert.ok(Math.abs(sliderAt(radius,near)-value)<1e-8);
    const view=studioView({...camera,radius,eye:[0,0,radius],opticalBase:radius*.58,outsideFov:32});
    assert.equal(view.opticalSlope,lens);
    assert.ok(Math.abs(view.halfHeight-radius*.58)<1e-8);
  }
}
console.log('Studio · facciate, sottosquadri, proiezione V30 e zoom ortografico verificati');

// The sign and the projections use the same three closed pieces as the
// nav. Verify their silhouette after removing the projector's inclination.
import {mementoMark} from '../public/studio/v30/studio-mark.mjs';
import {apertures} from '../public/js/seta-forms.mjs';
const outline=apertures[0];
assert.deepEqual(outline.map(r=>r.length),[6,6,4]);
function area(ring){
  return Math.abs(ring.reduce((sum,[x,y],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    return sum+x*v-y*u;
  },0)/2);
}
for(const projected of [false,true]){
  const quads=[];
  mementoMark({quad:(a,b,c,d,uv)=>quads.push([a,b,c,d])},[0,0,0],1,projected);
  const c=Math.cos(projected ? .285 : 0);
  const points=quads.flat();
  assert.ok(points.flat().every(Number.isFinite));
  const span=outline[2][1][1]-outline[2][3][1];
  for(const [x,y] of outline.flat()){
    assert.ok(points.some(([u,v])=>Math.hypot(u-x/span,v/c-y/span)<1e-6));
  }
  // The coplanar caps facing away from the viewer are the full silhouette.
  const rear=quads.filter(q=>q.every(([,y,z])=>z+(projected?y*Math.tan(.285):0)<-1e-5));
  const total=rear.reduce((sum,q)=>sum+area(q),0)/c;
  assert.ok(Math.abs(total-outline.reduce((sum,p)=>sum+area(p),0)/(span*span))<1e-6);
}
console.log('Studio · tre profili Memento verificati su insegna e proiettori');

import {makeTransit} from '../public/studio/v30/studio-metropolis.mjs';
let n=0;
const fleet=makeTransit({size:()=>n,box:()=>{n+=6*16},quad:()=>{n+=16}});
const traffic={world:new Float32Array(n)};
const animate=fleet(traffic);
animate(0);
const first=traffic.lamps.data.slice();
for(const t of [1/60,1,7.23,25.89,101.4]){
  animate(t);
  assert.ok(traffic.lamps.count>200 && traffic.lamps.count<=traffic.lamps.data.length/8);
  assert.ok(traffic.world.every(Number.isFinite));
  assert.ok(traffic.lamps.data.every(Number.isFinite));
  assert.notDeepEqual(first,traffic.lamps.data);
}
console.log('Studio · traffico, rotori, proiettori e segnali di posizione verificati');

import {roads,mod,clearRoads,trafficPlan} from '../public/studio/v30/studio-roads.mjs';
import {permanent,parcels3D} from '../public/studio/v30/studio-district.mjs';
const lots=[...permanent,...parcels3D];
for(const lot of lots)assert.ok(clearRoads(lot),'Carreggiata occupata '+lot.join(','));
const cars=trafficPlan();
assert.equal(new Set(cars.map(c=>c.type)).size,7);
let separation=Infinity,clearance=Infinity;
for(const [id,r] of roads.entries()){
  const a=r.at(0),b=r.at(r.total);
  assert.deepEqual(a,b);
  for(const other of roads.slice(0,id)){
    for(const p of r.points)for(const q of other.points){
      if(Math.hypot(p.x-q.x,p.z-q.z)>r.half+other.half+.14)continue;
      clearance=Math.min(clearance,Math.abs(p.y-q.y));
    }
  }
  for(const direction of [-1,1]){
    const lane=cars.filter(c=>c.road===id&&c.dir===direction);
    assert.ok(lane.length>12);
    for(const c of lane)assert.ok(Math.abs(c.offset)+c.b*.5<r.half-.048);
    for(let i=0;i<1200;i++){
      const t=i*.25;
      const frame=lane.map(c=>{
        const [x,y,z,theta]=c.motion(t);
        const s=mod(c.distance(t)*direction,r.total);
        return {s,x,y,z,theta,c};
      }).sort((a,b)=>a.s-b.s);
      for(const [j,p] of frame.entries()){
        const next=frame[(j+1)%frame.length];
        separation=Math.min(separation,Math.hypot(p.x-next.x,p.z-next.z)-.5*(p.c.l+next.c.l));
      }
    }
  }
}
assert.ok(clearance>.85 && separation>.06,'Controllare le distanze fra i veicoli');
console.log('Studio ·',lots.length,'volumi,',cars.length,'veicoli, distanza minima',separation.toFixed(3),'dislivello minimo',clearance.toFixed(3));

// Conservative camera plane at the nearest allowed radius. Every centreline
// stays behind it for any orbit. Include a deck half-width and vehicle margin.
for(const r of roads)for(const p of r.points){
  const reach=Math.hypot(Math.max(0,p.x),Math.max(0,p.z+.48),Math.max(0,p.y));
  assert.ok(clipOffset - reach+3.65>r.half+1,'Margine di ritaglio insufficiente');
}

// CPU and GPU actors use the same positions and lens. A hidden actor must
// never intercept a tap intended for a visible one or for the wall screen.
import { castData, pickAvatar } from '../public/studio/v30/studio-tv.mjs';
import { chairPath, stroke, mousePath } from '../public/studio/v30/studio-contacts.mjs';
{
  const actor=(x,z)=>({x,z,sit:.4,center:[x,-.19,z],opacity:1});
  const cast=[actor(-.68,0),actor(.68,.3)];
  const tap=(x,people=cast)=>pickAvatar(studioRay(camera,x,422),people,camera);
  assert.equal(tap(166),'actor/0');
  assert.equal(tap(224),'actor/1');
  assert.equal(tap(195),'');
  assert.equal(tap(195,[actor(0,-1),actor(0,1)]),'actor/1');
  assert.equal(tap(195,[castData({...actor(0,1),opacity:.1}),null]),'');
  for(const id of [0,1]){
    const anchor=id?[1.469,0,-1.784,-.794]:[-.834,0,-1.891,Math.PI/2];
    const entry=id?[1.138,-.965]:[-.127,-.979], yaw=id?-.27:.27;
    const desk=id?[1.314,-1.819]:[-.422,-1.902];
    let last=null;
    for(let i=0;i<=500;i++){
      const progress=i/500,a=chairPath(id,progress,anchor,entry,yaw,desk,0,[0,0,0],i/60);
      assert.ok(a.crouch<=0 && a.sit>=0 && a.sit<=1);
      if(progress>=.21&&progress<.45)assert.equal(a.grip,1);
      if(progress<=.21)assert.deepEqual(a.chair,anchor);
      if(last){
        assert.ok(a.sit>=last.sit);
        assert.ok(Math.hypot(a.x-last.x,a.z-last.z)<.024);
        assert.ok(Math.abs(Math.sin(.5*(a.dir-last.dir)))<.055);
      }
      last=a;
    }
    assert.equal(last.sit,1);
    const fingers=new Set();
    for(let i=0;i<600;i++){
      const {finger,depth}=stroke(i/60,id,true,1,0);
      assert.ok(depth>=0&&depth<=1);
      fingers.add(finger);
      const [x,z,press]=mousePath(i/60,id,1,1);
      assert.ok(Math.abs(x)<.086 && Math.abs(z)<.083 && press>=0 && press<=1);
    }
    assert.equal(fingers.size,4);
  }
  console.log('Studio · selezione dei personaggi, sedie e movimenti delle mani verificati');
}
