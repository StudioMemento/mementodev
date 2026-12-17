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
