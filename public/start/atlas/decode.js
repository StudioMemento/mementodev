// Atlante XIV uses single-keyframe VP9 files for the large zoom layers.
// Decode off the main thread, including the three alpha masks for Earth.
const config = {codec:'vp09.00.50.08',codedWidth:2048,codedHeight:2048,optimizeForLatency:true};
const buffers = new Map(), masks = new Map();
self.onmessage = async ({data}) => {
  if (data.masks) {
    for (const [name,mask] of data.masks) masks.set(name,mask);
    return;
  }
  const {key,bytes,size,mask,first,len} = data;
  let decoder, frame;
  try {
    frame = await new Promise((resolve,reject) => {
      decoder = new VideoDecoder({output:resolve,error:reject});
      decoder.configure({...config,codedWidth:size,codedHeight:size});
      decoder.decode(new EncodedVideoChunk({type:'key',timestamp:0,duration:1e6,data:new Uint8Array(bytes,first,len)}));
      decoder.flush().catch(reject);
    });
    if (!buffers.has(size)) buffers.set(size,new OffscreenCanvas(size,size));
    const surface = buffers.get(size), ctx = surface.getContext('2d');
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(frame,0,0,size,size);
    if (mask) {
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(masks.get(mask),0,0,size,size);
    }
    const bitmap = surface.transferToImageBitmap();
    self.postMessage({key,bitmap},[bitmap]);
  } catch {
    self.postMessage({key,failed:true});
  } finally {
    frame?.close();
    if (decoder && decoder.state !== 'closed') decoder.close();
  }
};
(async () => {
  let supported = false;
  try { supported = !!self.OffscreenCanvas && (await VideoDecoder.isConfigSupported(config)).supported; } catch {}
  self.postMessage({supported});
})();
