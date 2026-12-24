// A CDN may return a .gz file as a compressed asset or transparently decode it.
// Derive the representation from the first bytes and match the packager's size.
const sizes={'studio-room.glb.gz':4855512,'studio-room-lite62.glb.gz':3215650,'studio-interior.glb.gz':550624}, expanded={'studio-room.glb.gz':6450164,'studio-room-lite62.glb.gz':4671192,'studio-interior.glb.gz':595940};
export async function modelBytes(response, report, sourceURL) {
  const name = new URL(sourceURL || response.url).pathname.split('/').pop();
  const plain = expanded[name], packed = sizes[name];
  if (!packed) return response.arrayBuffer();
  const bytes = new Uint8Array(Math.max(plain, packed));
  let offset = 0, last = -1;
  function append(value) {
    if (offset + value.length > bytes.length) throw Error('Dimensione del modello inattesa');
    bytes.set(value, offset); offset += value.length;
    if (offset < 2) return;
    const expected = bytes[0] === 31 && bytes[1] === 139 ? packed : plain;
    const percent = Math.floor(offset * 100 / expected);
    if (percent !== last) { report(percent); last = percent; }
  }
  if (response.body?.getReader) {
    const reader = response.body.getReader();
    try {
      for (;;) {
        const {value, done} = await reader.read();
        if (done) break;
        append(value);
      }
    } finally { reader.releaseLock(); }
  } else append(new Uint8Array(await response.arrayBuffer()));
  if (bytes[0] === 31 && bytes[1] === 139) {
    if (offset !== packed) throw Error('Trasferimento del modello incompleto');
    const zipped = bytes.subarray(0, offset);
    let buffer;
    if (typeof DecompressionStream === 'function') {
      const stream = new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'));
      buffer = await new Response(stream).arrayBuffer();
    } else {
      const {gunzipSync} = await import('./fflate.module-C8a6xEvh.js');
      const result = gunzipSync(zipped);
      buffer = result.buffer.slice(result.byteOffset,result.byteOffset+result.byteLength);
    }
    if (buffer.byteLength !== plain) throw Error('Contenuto del modello incompleto');
    return buffer;
  }
  if (offset !== plain) throw Error('Trasferimento del modello incompleto');
  return bytes.buffer;
}
