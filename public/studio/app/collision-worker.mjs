import { decodeClearance } from './clearance.mjs';

self.onmessage = async ({data}) => {
  try {
    const response = await fetch(data.url, {credentials: 'same-origin'});
    if (!response.ok) throw Error('Dati metrici non disponibili');
    let buffer;
    if (typeof DecompressionStream === 'function' && response.body) {
      buffer = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    } else {
      const {gunzipSync} = await import('./fflate.module-C8a6xEvh.js');
      const bytes = gunzipSync(new Uint8Array(await response.arrayBuffer()));
      buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    }
    const decoded = decodeClearance(buffer);
    self.postMessage({decoded}, [decoded.header, decoded.vertex.buffer, decoded.triangles.buffer]);
  } catch (error) {
    self.postMessage({error: String(error.message || error)});
  }
};
