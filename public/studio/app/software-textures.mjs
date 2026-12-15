import {hasPaint, readWallField} from "./wall-field.mjs";
import { surfaceQueue, nativeSurface, surfacePriority, lightDevice } from './studio-surfaces.mjs';
// Externally baked opaque paintings are kept as RGB8. Animated screen canvases
// have their own RGBA update path in the worker.
const aligned = n => (n + 3) & ~3;
const edge = 4096;
const levelsOf = (w, h) => {
  const result = [];
  for (;;) {
    result.push({ w, h, bytes: aligned(w * h * 3 + 1) });
    if (w === 1 && h === 1) return result;
    w = Math.max(1, w >> 1); h = Math.max(1, h >> 1);
  }
};

export async function sizeOf(blob) {
  const u = new Uint8Array(await blob.slice(0, 40).arrayBuffer());
  const d = new DataView(u.buffer);
  if (u.length >= 24 && d.getUint32(0) === 0x89504e47) return [d.getUint32(16), d.getUint32(20)];
  if (u.length >= 30 && d.getUint32(0) === 0x52494646 && d.getUint32(8) === 0x57454250) {
    const tag = d.getUint32(12);
    if (tag === 0x56503858) return [1+u[24]+(u[25]<<8)+(u[26]<<16), 1+u[27]+(u[28]<<8)+(u[29]<<16)];
    if (tag === 0x56503820) return [d.getUint16(26, true)&16383, d.getUint16(28, true)&16383];
    if (tag === 0x5650384c) {
      const n = d.getUint32(21, true);
      return [1+(n&16383), 1+((n>>>14)&16383)];
    }
  }
  const bitmap = await createImageBitmap(blob);
  const dimensions = [bitmap.width, bitmap.height];
  bitmap.close();
  return dimensions;
}

function pack(source, memory, address) {
  const n = source.length / 4;
  const rgba = new Uint32Array(source.buffer, source.byteOffset, n);
  const out = new Uint32Array(memory.buffer, address, Math.floor(n / 4) * 3);
  let i = 0, j = 0;
  for (; i + 3 < n; i += 4) {
    const a=rgba[i], b=rgba[i+1], c=rgba[i+2], d=rgba[i+3];
    out[j++] = (a & 0x00ffffff) | (b << 24);
    out[j++] = ((b >>> 8) & 0xffff) | (c << 16);
    out[j++] = ((c >>> 16) & 0xff) | (d << 8);
  }
  const bytes = new Uint8Array(memory.buffer, address + i * 3, (n - i) * 3);
  for (let k=0; i<n; i++) {
    bytes[k++] = source[i*4]; bytes[k++] = source[i*4+1]; bytes[k++] = source[i*4+2];
  }
}

async function makeBitmap(blob, size) {
  try {
    return await createImageBitmap(blob, { resizeWidth: size.w, resizeHeight: size.h, resizeQuality: "high" });
  } catch {
    return await createImageBitmap(blob);
  }
}
function writeLevels(bitmap, levels, memory) {
  const canvas = new OffscreenCanvas(levels[0].w, levels[0].h);
  const ctx = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (let i=0; i<levels.length; i++) {
    const level=levels[i];
    // Bound one temporary readback to 128 scanlines, even for the 4K head.
    for(let y=0;y<level.h;y+=128){
      const h=Math.min(128,level.h-y);
      pack(ctx.getImageData(0,y,level.w,h).data,memory,level.address+y*level.w*3);
    }
    const next=levels[i+1];
    if (next) ctx.drawImage(canvas, 0, 0, level.w, level.h, 0, 0, next.w, next.h);
  }
  canvas.width=1; canvas.height=1;
}
function makeDescriptor(memory, ptr, levels, detailLevel) {
  const table = new Int32Array(memory.buffer, ptr, levels.length*3);
  levels.forEach((v,i)=>table.set([v.address, -v.w, v.h], i*3));
  return { ptr, count: levels.length, demandLevel: detailLevel };
}
function assignLevels(levels, start) {
  let pos=start;
  return levels.map(level=>{
    const v={ ...level, address:pos };
    pos+=level.bytes;
    return v;
  });
}

// The floor participates in the same demand cache. Opaque materials have a permanent
// mip tail, plus the single native head used by the most visibly magnified atlas.
// The native head reuses the resident tail, retaining a bounded working set.
export function createStaticTextureCache(memory, alloc, changed) {
  const queue=surfaceQueue(), paintByIndex=new Map();
  const records = new Map(), scores = new Map(), early = new Map();
  let active=-1, desired=-1, decoding=false, slot=null;
  const slotsize = levelsOf(edge,edge).slice(0,3).reduce((s,l)=>s+l.bytes, 0);
  function ensureSlot(coarse) {
    if (!slot) {
      const capacity=coarse ? levelsOf(2048,2048).slice(0,3).reduce((s,l)=>s+l.bytes,0) : slotsize;
      slot={address:alloc(capacity),capacity,desc:alloc(16*12)};
    }
  }
  async function load(index, blob, names, coarse, textures, kind, sourceIndex) {
    const native=nativeSurface(kind,sourceIndex,coarse);
    const paint=hasPaint(names)?readWallField(blob):null;
    const [previewW,previewH]=await sizeOf(blob);
    const [nativeW,nativeH]=native?[native.width,native.height]:[previewW,previewH];
    const factor=Math.min(1,edge/Math.max(nativeW,nativeH));
    const sizes=levelsOf(Math.max(1,Math.round(nativeW*factor)), Math.max(1,Math.round(nativeH*factor)));
    const memoryGB=navigator.deviceMemory || (coarse?4:8);
    const cap=kind==='facade' ? 2048 : memoryGB<=2 ? 1280 : memoryGB<=4 || coarse ? 1536 : 2048;
    let skip=0;
    while (skip+1<sizes.length && Math.max(sizes[skip].w,sizes[skip].h)>cap) skip++;
    const tail=sizes.slice(skip);
    const base=alloc(tail.reduce((s,l)=>s+l.bytes,0));
    const levels=assignLevels(tail,base);
    const ptr=alloc(levels.length*12);
    const resident=makeDescriptor(memory,ptr,levels,skip?0:-1);
    const rank=surfacePriority(names);
    const first=Math.max(0,levels.findIndex(l=>l.w<=previewW && l.h<=previewH));
    const preview=levels.slice(first);
    writeLevels(await makeBitmap(blob,preview[0]),preview,memory);
    const field=paint?await paint:null;
    if(field){
      const address=alloc(field.rgba.byteLength), desc=alloc(12);
      new Uint16Array(memory.buffer,address,field.rgba.length).set(field.rgba);
      new Int32Array(memory.buffer,desc,3).set([address,field.width,field.height]);
      paintByIndex.set(index,desc);
    }
    textures[index]=first?makeDescriptor(memory,alloc(preview.length*12),preview,rank ? 0 : -1):resident;
    if(skip)ensureSlot(coarse || lightDevice);
    function setNative() {
      textures[index]=resident;
      if(skip)records.set(index,{index,blob,native,head:sizes.slice(0,skip),levels,skip,resident});
    }
    if(native){
      const promoteEarly=queue.add(async()=>{
      const bitmap=await makeBitmap(await (skip ? native.readMip() : native.read()),levels[0]);
      writeLevels(bitmap,levels,memory);
      setNative(); changed();
      });
      if(rank) early.set(index,{rank,promoteEarly});
    } else setNative();
  }
  async function upgrade(textures) {
    if(decoding || desired<0 || desired===active)return;
    const target=records.get(desired);
    if(!target || !slot || target.head.reduce((n,l)=>n+l.bytes,0)>slot.capacity)return;
    decoding=true;
    try {
      const bitmap=await makeBitmap(target.native?await target.native.read():target.blob,target.head[0]);
      if(desired!==target.index){bitmap.close();return;}
      if(active>=0)textures[active]=records.get(active).resident;
      active=-1;
      const head=assignLevels(target.head,slot.address);
      writeLevels(bitmap,head,memory);
      textures[target.index]=makeDescriptor(memory,slot.desc,[...head,...target.levels],target.skip);
      active=target.index;
      changed();
    } catch {
      // The resident mip chain remains valid after a decode allocation failure.
      desired=-1;
      changed();
    } finally {
      decoding=false;
      if(desired>=0 && desired!==active)void upgrade(textures);
    }
  }
  return {
    load,
    paint(index){return paintByIndex.get(index)||0;},
    begin(){ queue.start(); scores.clear(); },
    record(index,value) {
      // record() runs only on frustum-visible batches; demand is measured by the rasterizer.
      const request=early.get(index);
      if(request && (request.rank>=2 || value>0)) {
        request.promoteEarly(request.rank);
        early.delete(index);
      }
      if(value>0 && records.has(index))scores.set(index,(scores.get(index)||0)+value);
    },
    finish(textures,pixels) {
      let best=-1,score=0;
      for(const [index,value] of scores)if(value>score){best=index;score=value;}
      if(best<0 || score<Math.max(14,pixels*.008/64))return;
      if(active>=0 && (scores.get(active)||0)>score*.7){desired=active;return;}
      desired=best;
      if(active!==desired)void upgrade(textures);
    }
  };
}

export function subjectDepth(depth, width, height, base, slope) {
  const hits=[];
  for(const v of [.43,.50,.57]) for(const u of [.43,.50,.57]) {
    const z=depth[Math.min(height-1,Math.floor(height*v))*width+Math.min(width-1,Math.floor(width*u))];
    if(z<=-1e8)continue;
    const d=(1-base*z)/(1+slope*z);
    if(Number.isFinite(d)&&d>0)hits.push(d);
  }
  hits.sort((a,b)=>a-b);
  return hits.length?hits[hits.length>>1]:null;
}
