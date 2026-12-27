import {frames,layers,sheets,url} from './media.mjs';

async function image(key) {
  const img = new Image();
  img.className = 'mm-true-colour';
  img.decoding = 'async';
  img.draggable = false;
  img.alt = '';
  img.src = url(key);
  await img.decode();
  return img;
}

// A lightweight sheet always covers each zoom level while its detail arrives.
// Never put a video in front of the canvas until the first frame is available.
export function textures(invalidate) {
  const mini = new Map(), detailed = new Map(), jobs = new Map(), failed = new Set();
  const limit = matchMedia('(pointer:coarse)').matches ? 5 : 8;
  const reduced = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');
  const native = !!document.createElement('video').canPlayType('video/webm; codecs="vp9"');
  let worker, queue = [], enabled = false, disposed = false, timer = 0, defer = false;

  function done(key,canvas) {
    const job=jobs.get(key);
    if (!job) return;
    clearTimeout(job.timeout);
    jobs.delete(key);
    if (canvas) {
      detailed.set(key,canvas);
      if (queue.includes(key)) invalidate();
      for (const [name,old] of detailed) {
        if (detailed.size <= limit) break;
        if (queue.includes(name) || old.isConnected) continue;
        detailed.delete(name);
        old.width = old.height = 0;
      }
    } else failed.add(key);
    pump();
  }

  // Safari and browsers without WebCodecs can decode the original WebM
  // directly. If neither route works, keep the same image in the sheet.
  function decodeNative(job) {
    if (job.video || !jobs.has(job.key)) return;
    const {key,size,mask} = job;
    clearTimeout(job.timeout);
    if (!native) return done(key,null);
    const video = job.video = document.createElement('video');
    video.muted = video.playsInline = video.disablePictureInPicture = true;
    video.preload = 'auto';
    video.tabIndex = -1;
    video.setAttribute('aria-hidden','true');
    video.style.cssText = 'position:fixed;top:0;left:0;width:2px;height:2px;pointer-events:none;opacity:.001';
    document.body.append(video);
    job.clear = () => {
      video.onerror = video.onloadeddata = null;
      video.remove();
      video.removeAttribute('src');
      video.load();
    };
    const finish = frame => {job.clear();done(key,frame);};
    video.onerror = () => finish(null);
    video.onloadeddata = () => {
      let result = null;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video,0,0,size,size);
        if (ctx.getImageData(size/2,size/2,1,1).data[3]) {
          if (mask) {
            ctx.globalCompositeOperation = 'destination-in';
            ctx.drawImage(mini.get(mask),0,0);
          }
          result = canvas;
        }
      } catch {}
      finish(result);
    };
    job.timeout = setTimeout(()=>finish(null),9000);
    video.src = url(key);
    video.load();
  }

  async function decode(job) {
    const {key,size,mask} = job;
    if (!worker) return decodeNative(job);
    job.abort = new AbortController();
    job.timeout = setTimeout(()=>job.abort.abort(),10000);
    try {
      const response = await fetch(url(key),{signal:job.abort.signal,priority:'low'});
      if (!response.ok) throw Error(String(response.status));
      const bytes = await response.arrayBuffer();
      clearTimeout(job.timeout);
      if (!jobs.has(key)) return;
      if (!worker) return decodeNative(job);
      const [first,len] = frames[key];
      worker.postMessage({key,size,mask,bytes,first,len},[bytes]);
      job.timeout = setTimeout(()=>decodeNative(job),2500);
    } catch {done(key,null);}
  }

  async function startDecoder() {
    // WebKit can hand the compositor a later VP9 tile for a previously
    // transferred bitmap. Its inline decoder keeps the tile and its mask paired.
    if (native && (navigator.vendor.startsWith('Apple') || CSS.supports('-webkit-touch-callout','none'))) return;
    if (!window.Worker || !window.VideoDecoder || !window.createImageBitmap) return;
    try {
      worker = new Worker(new URL('./decode.js',import.meta.url));
      const supported = await new Promise(resolve=>{
        const timeout = setTimeout(()=>resolve(false),1300);
        worker.onmessage = ({data}) => { clearTimeout(timeout);resolve(data.supported); };
        worker.onerror = () => {clearTimeout(timeout);resolve(false);};
      });
      if (!supported || disposed) throw Error('VP9');
      worker.onmessage = ({data:{key,bitmap}}) => {
        const job = jobs.get(key);
        if (!job || job.video) {bitmap?.close();return;}
        if (!bitmap) return decodeNative(job);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = job.size;
        try {
          const ctx = canvas.getContext('bitmaprenderer');
          if (ctx) ctx.transferFromImageBitmap(bitmap);
          else canvas.getContext('2d').drawImage(bitmap,0,0);
          done(key,canvas);
        } catch {decodeNative(job);}
        finally {bitmap.close();}
      };
      worker.onerror = () => {worker?.terminate();worker=null;};
      const masks = await Promise.all(['mask0','mask1','mask15'].map(async name=>[name,await createImageBitmap(mini.get(name))]));
      worker.postMessage({masks},masks.map(pair=>pair[1]));
    } catch {worker?.terminate();worker=null;}
  }

  function pump() {
    if (!enabled || disposed || defer || reduced || (!worker && !native)) return;
    while (jobs.size < 2) {
      const key = queue.find(k=>!detailed.has(k) && !jobs.has(k) && !failed.has(k));
      if (!key) return;
      const earth = key.startsWith('e');
      const mask = earth ? (key==='e0'?'mask0':key==='e15'?'mask15':'mask1') : null;
      const job = {key,mask,size:earth?2048:1680};
      jobs.set(key,job);
      decode(job);
    }
  }

  async function ready() {
    const sheetTasks = Object.entries(sheets).map(async ([name,[cols,size,count,stride]])=>{
      const texture = await image(name);
      for (let i=0;i<count;i++) mini.set(name.at(-1)+(i*stride),{
        texture,width:size,x:i%cols*size,y:Math.floor(i/cols)*size
      });
    });
    const details = layers.filter(name=>!name.startsWith('mask'));
    await Promise.all([...sheetTasks,...details.map(async name=>mini.set(name,await image(name)))]);
    if (reduced || disposed) return;
    // Mask and decoder setup must never block the first usable frame.
    Promise.all(layers.filter(name=>name.startsWith('mask')).map(async name=>mini.set(name,await image(name))))
      .then(async()=>{if (!disposed) await startDecoder();enabled=true;pump();}).catch(()=>{});
  }

  function watch(keys,moving) {
    if (reduced || disposed) return;
    if (moving || defer) clearTimeout(timer);
    defer = moving;
    if (moving) timer = setTimeout(()=>{defer=false;pump();},105);
    if (keys.length!==queue.length || keys.some((key,i)=>queue[i]!==key)) {
      queue = keys;
      for (const key of queue) {
        const frame=detailed.get(key);
        if (frame) {detailed.delete(key);detailed.set(key,frame);}
      }
    }
    pump();
  }
  function dispose() {
    disposed=true;clearTimeout(timer);
    for (const job of jobs.values()) {clearTimeout(job.timeout);job.abort?.abort();job.clear?.();}
    jobs.clear();worker?.terminate();worker=null;
    for (const frame of detailed.values()) {frame.remove();frame.width=frame.height=0;}
    detailed.clear(); mini.clear();
  }
  return {ready,watch,get:k=>detailed.get(k),mini:k=>mini.get(k),dispose,reduced};
}
