// Start while the engine is still downloading. The module map provides one
// promise per document. A failed transfer leaves the worker retry available.
export const roomResponse = fetch(new URL('./studio-room.glb.gz',import.meta.url), {
  priority: 'high'
}).catch(() => null);
