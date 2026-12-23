// Test the same stream reader as the viewer with both CDN representations.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { modelBytes } from '../public/studio/v30/studio-stream.mjs';

for (const name of ['studio-room.glb.gz','studio-interior.glb.gz']) {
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
}
console.log('Studio V30 · modelli esterno e interno verificati in formato GLB e GZip');

import { studioWalls, studioRay, studioView, studioOccluded, magnifiedFov, defaultInsideFov } from '../public/studio/v30/studio-camera.mjs';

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
  assert.deepEqual(view.eye,[0,0,20]);
  assert.equal(view.opticalSlope,0);
  assert.equal(view.opticalBase,camera.opticalBase);
  assert.deepEqual(studioRay(view,0,0).back,studioRay(view,390,844).back);
  assert.ok(studioOccluded(view.eye,view.forward,80,[[[-1,-1,-1],[1,1,1]]]));
  assert.ok(!studioOccluded(view.eye,view.forward,1,[[[-1,-1,-1],[1,1,1]]]));
}
assert.equal(studioView(camera).opticalSlope,0);
console.log('Studio · pareti, passaggi e angoli di campo verificati');

import {films, reelScreens, reelIndexCount, setReelUV, youtubeReel, screensInView, screenProjection} from '../public/studio/v30/studio-reels.mjs';

for (const aspect of [320/568,390/844,768/1024,1440/900,1920/1080,844/390]) {
  const angle=defaultInsideFov(aspect);
  const near=magnifiedFov(angle,1.35);
  assert.ok(near<angle && Math.abs(angle-magnifiedFov(near,1/1.35))<1e-5);
  assert.equal(magnifiedFov(angle,1e3),24);
  assert.equal(magnifiedFov(angle,.001),110);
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
