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
for (const outsideFov of [20,32,48]) {
  const view = studioView({...camera,outsideFov});
  const ray = studioRay(view,195,0);
  assert.ok(Math.abs(Math.atan(-ray.back[1])*360/Math.PI - outsideFov) < 1e-6);
  if (outsideFov===32) assert.ok(Math.abs(view.halfHeight - camera.opticalBase)<1e-6);
  assert.ok(studioOccluded(view.eye,view.forward,80,[[[-1,-1,-1],[1,1,1]]]));
  assert.ok(!studioOccluded(view.eye,view.forward,1,[[[-1,-1,-1],[1,1,1]]]));
}
assert.equal(studioView(camera).opticalSlope,0);
console.log('Studio · pareti, passaggi e angoli di campo verificati');

import {reelScreens, reelIndexCount, setReelUV, youtubeReel, screensInView} from '../public/studio/v30/studio-reels.mjs';

for (const aspect of [320/568,390/844,768/1024,1440/900,1920/1080,844/390]) {
  const angle=defaultInsideFov(aspect);
  const near=magnifiedFov(angle,1.35);
  assert.ok(near<angle && Math.abs(angle-magnifiedFov(near,1/1.35))<1e-5);
  assert.equal(magnifiedFov(angle,1e3),24);
  assert.equal(magnifiedFov(angle,.001),110);
}
const uv=new Float32Array(64*(10+reelScreens.length)).fill(-1);
setReelUV(uv);
assert.equal(reelIndexCount,96);
assert.ok(uv.slice(0,640).every(t=>t===-1));
for (const [i,reel] of reelScreens.entries()) {
  const coords=uv.slice(640+i*64,640+(i+1)*64);
  assert.ok(coords.every((v,k)=>k%2?v>0 && v<1:v>i/2 && v<(i+1)/2));
  const url=new URL(youtubeReel(reel));
  assert.equal(url.pathname,'/embed/'+reel.id);
  for (const param of ['autoplay','mute','playsinline','loop']) assert.equal(url.searchParams.get(param),'1');
}
assert.ok(!screensInView({...camera,mode:'inside'}));
assert.ok(screensInView({...camera,width:1600,height:900}));
console.log('Studio · limiti zoom, inquadrature e due cartelloni video verificati');

import {cityBlocks} from '../public/studio/v30/studio-city.mjs';
import {farRadius,radiusAt,sliderAt,outsideGesture} from '../public/studio/v30/studio-camera.mjs';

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
for(const ratio of [.1,.91,1,1.34,8]) {
  const {fov,travel}=outsideGesture(32,ratio);
  assert.ok(fov>=26 && fov<=35);
  assert.equal(Math.sign(32-fov),Math.sign(ratio-1));
  assert.equal(Math.sign(travel-1),Math.sign(ratio-1));
  assert.ok(Math.abs(travel*Math.tan(32*Math.PI/360)/Math.tan(fov*Math.PI/360)-ratio)<1e-8);
}
console.log('Studio · facciate, sottosquadri, zoom a focale fissa e gesti combinati verificati');
