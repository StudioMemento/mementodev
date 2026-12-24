// Choose once for both the arrival fetch and the renderer. The GLBs have
// identical geometry, indices, materials and UVs. Only image resolution varies.
const net=globalThis.navigator?.connection;
const media=globalThis.matchMedia;
export const studioLite = !!net?.saveData ||
  /^(slow-)?[23]g$/.test(net?.effectiveType) || (net?.downlink>0 && net.downlink<1.6) ||
  !!media?.('(prefers-reduced-data: reduce)').matches ||
  (globalThis.navigator?.deviceMemory || 8)<=2 ||
  (globalThis.navigator?.hardwareConcurrency || 8)<=2 ||
  new URL(import.meta.url).searchParams.has('lite');
export const roomURL=new URL(studioLite?'./studio-room-lite62.glb.gz':'./studio-room.glb.gz',import.meta.url).href;
if (typeof document!=='undefined') {
  const hint=document.createElement('link');
  hint.rel='preload';hint.as='fetch';hint.crossOrigin='anonymous';
  hint.fetchPriority='high';hint.href=roomURL;
  document.head.append(hint);
  document.documentElement.toggleAttribute('data-studio-lite',studioLite);
}
