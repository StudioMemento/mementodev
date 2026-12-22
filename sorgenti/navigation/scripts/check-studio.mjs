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

import { studioWalls, studioRay, studioView, studioOccluded } from '../public/studio/v30/studio-camera.mjs';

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
for (const mobileFov of [20,32,48]) {
  const view = studioView({...camera,mobileFov});
  const ray = studioRay(view,195,0);
  assert.ok(Math.abs(Math.atan(-ray.back[1])*360/Math.PI - mobileFov) < 1e-6);
  if (mobileFov===32) assert.ok(Math.abs(view.halfHeight - camera.opticalBase)<1e-6);
  assert.ok(studioOccluded(view.eye,view.forward,80,[[[-1,-1,-1],[1,1,1]]]));
  assert.ok(!studioOccluded(view.eye,view.forward,1,[[[-1,-1,-1],[1,1,1]]]));
}
assert.equal(studioView(camera).opticalSlope,0);
console.log('Studio · pareti, passaggi e angoli di campo verificati');
