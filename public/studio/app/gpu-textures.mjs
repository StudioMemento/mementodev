import {hasPaint, readWallField, uploadWallField} from "./wall-field.mjs";
import { surfaceQueue, nativeSurface, surfacePriority, lightDevice } from './studio-surfaces.mjs';
import {uploadResident} from './studio-upload.mjs';
import { sizeOf } from './software-textures.mjs';
import { createVisibilitySampler } from './texture-visibility.mjs';

const smooth=x=>x*x*(3-2*x);
const tick=()=>new Promise(resolve=>typeof requestAnimationFrame==='function'?requestAnimationFrame(resolve):setTimeout(resolve,16));
async function bitmapAt(blob,w,h,decode) {
  let image;
  try {image=await createImageBitmap(blob,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});}
  catch{image=await decode(blob);}
  if(image.width===w && image.height===h)return image;
  const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{alpha:false});c.imageSmoothingQuality='high';c.drawImage(image,0,0,w,h);image.close?.();
  return canvas;
}
function phase(slot,now){
  if(slot.start===undefined)return slot.to||0;
  const t=Math.max(0,Math.min(1,(now-slot.start)/195));
  return slot.from+(slot.to-slot.from)*smooth(t);
}
function ramp(slot,to,now){if(slot.to===to)return;slot.from=phase(slot,now);slot.to=to;slot.start=now;}

export function createGPUTextureCache(gl, redraw, coarse, ext, aniso, program, decode) {
  const queue=surfaceQueue(), replacements=new Map();
  const small=coarse || (navigator.deviceMemory>0 && navigator.deviceMemory<=4);
  const ceiling=small?1536:2048;
  const slots=Array.from({length:small?1:2},()=>({want:null,record:null,texture:null,loading:false,to:0,from:0,start:undefined}));
  const store=new Map(),ids=[], early=new Map();
  let closeView=false;
  const maxTex=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  // Light devices read maps of at most 2048 px (see studio-surfaces.mjs).
  if(maxTex<(lightDevice?2048:4096))throw Error('Lo studio richiede texture più grandi di quelle supportate');
  const wallByBase=new Map();
  const paintOn=gl.getUniformLocation(program,'usePaintGradient');
  gl.uniform1i(gl.getUniformLocation(program,'paintGradient'),4);
  let lastWall=null;
  const strength=gl.getUniformLocation(program,'detailMix'), sampler=gl.getUniformLocation(program,'detailMap');
  gl.uniform1i(sampler,3);
  const neutral=gl.createTexture();
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,neutral);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,1,1);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,neutral);
  gl.activeTexture(gl.TEXTURE0);
  let bound=neutral,blend=-1,previous=null,sampled=0,wake=0,disposed=false;

  async function load(blob,names,makeBase,kind,index) {
    const native=nativeSurface(kind,index);
    const paint=hasPaint(names)?readWallField(blob):null;
    const [previewW,previewH]=await sizeOf(blob);
    const [ow,oh]=native ? [native.width,native.height] : [previewW,previewH];
    const scale=Math.min(1,4096/Math.max(ow,oh)),nativeW=Math.max(1,Math.round(ow*scale)),nativeH=Math.max(1,Math.round(oh*scale));
    const pinned=names.some(n=>/floor|gr[eè]s|paviment/i.test(n));
    let w=nativeW,h=nativeH,skip=0;
    while(!pinned && Math.max(w,h)>ceiling){w=Math.max(1,w>>1);h=Math.max(1,h>>1);skip++;}
    const initialW=Math.min(previewW,w),initialH=Math.min(previewH,h);
    const source=await bitmapAt(blob,initialW,initialH,decode);
    if(disposed){source.close?.();throw Error('Visore chiuso');}
    const texture=makeBase(source);source.close?.();
    const field=paint?await paint:null;
    if(field && !disposed)wallByBase.set(texture,uploadWallField(gl,field));
    if(native) {
      const rank=surfacePriority(names);
      const promoteEarly=queue.add(async()=>{
      const original=await (skip ? native.readMip() : native.read());
      if(disposed)return;
      const bitmap=await bitmapAt(original,w,h,decode);
      try {
        if(disposed || gl.isContextLost())return;
        const complete=await uploadResident(gl,bitmap,ext,aniso,()=>!disposed && !gl.isContextLost());
        if(!complete)return;
        replacements.set(texture,complete);
        gl.deleteTexture(texture);
        redraw();
      } finally { bitmap.close?.(); }
      });
      if(rank) early.set(texture,{rank,promoteEarly});
    }
    if(skip){
      const record={id:ids.length,texture,blob,native,w,h,skip,nativeW,nativeH};ids.push(record);store.set(texture,record);
    }
    return texture;
  }
  const sampling=createVisibilitySampler(acceptScores,()=>{previous=null;redraw();});
  function addScene(type,batches,textures,url) {
    sampling.add(type,batches,textures.map(t=>store.get(t)),url);
  }
  function withTexture(texture,op){
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,texture);
    try{op();}finally{gl.bindTexture(gl.TEXTURE_2D,bound);gl.activeTexture(gl.TEXTURE0);}
  }
  function release(slot){
    if(slot.texture){
      if(bound===slot.texture){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,neutral);gl.activeTexture(gl.TEXTURE0);bound=neutral;}
      gl.deleteTexture(slot.texture);
    }
    slot.texture=null;slot.record=null;slot.to=slot.from=0;slot.start=undefined;
  }
  async function promote(slot,r) {
    slot.loading=true;
    let tex=null,raw=null;
    const valid=()=>!disposed&&slot.want===r&&!gl.isContextLost();
    try{
      await tick();
      if(!valid())return;
      raw=await bitmapAt(r.native ? await r.native.read() : r.blob,r.nativeW,r.nativeH,decode);
      if(!valid())return;
      tex=gl.createTexture();
      withTexture(tex,()=>{
        gl.texStorage2D(gl.TEXTURE_2D,r.skip,gl.RGBA8,r.nativeW,r.nativeH);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,r.skip-1);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,r.skip>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,aniso);
      });
      // One small upload per display interval. No full-atlas allocation or
      // synchronous readback occurs on the camera input/draw path.
      const rows=Math.max(96,Math.floor(4*1024*1024/(4*r.nativeW)));
      for(let y=0;y<r.nativeH;y+=rows){
        if(!valid())return;
        const h=Math.min(rows,r.nativeH-y);
        let chunk;
        try{chunk=await createImageBitmap(raw,0,y,r.nativeW,h);}
        catch{
          const cv=typeof OffscreenCanvas==='function'?new OffscreenCanvas(r.nativeW,h):document.createElement('canvas');
          cv.width=r.nativeW;cv.height=h;cv.getContext('2d').drawImage(raw,0,y,r.nativeW,h,0,0,r.nativeW,h);chunk=cv;
        }
        // Some earlier implementations return the source bitmap without cropping.
        if(chunk.width!==r.nativeW||chunk.height!==h){
          chunk.close?.();
          const cv=document.createElement('canvas');cv.width=r.nativeW;cv.height=h;
          cv.getContext('2d').drawImage(raw,0,y,r.nativeW,h,0,0,r.nativeW,h);chunk=cv;
        }
        if(!valid()){chunk.close?.();return;}
        withTexture(tex,()=>gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,chunk));
        chunk.close?.();
        if(y+h<r.nativeH)await tick();
      }
      if(!valid())return;
      if(r.skip>1)withTexture(tex,()=>gl.generateMipmap(gl.TEXTURE_2D));
      slot.texture=tex;tex=null;slot.record=r;ramp(slot,1,performance.now());redraw();
    }catch{
      if(slot.want===r){r.failed=true;slot.want=null;}
    }finally{
      raw?.close?.();
      if(tex)gl.deleteTexture(tex);
      slot.loading=false;
      if(!disposed)redraw();
    }
  }

  function select(camera,width,height,now){
    const pose=[...camera.eye,...camera.forward,...camera.up,camera.opticalBase,camera.opticalSlope,width,height,camera.mode];
    if(previous && pose.every((p,i)=>p===previous[i]))return;
    if(previous && now-sampled<145){
      if(!wake)wake=setTimeout(()=>{wake=0;if(!disposed)redraw();},Math.ceil(146+sampled-now));
      return;
    }
    sampled=now;previous=pose;
    if(camera.mode==='outside' && camera.radius>=8.25 && width<2200){
      acceptScores([]);return;
    }
    sampling.query(camera,width,height);
  }
  function acceptScores(entries){
    if(disposed)return;
    const scores=new Map(entries.map(([id,n])=>[ids[id],n]));
    // Keep an already decoded material near a boundary unless another actually
    // occupies appreciably more high-detail pixels.
    for(const slot of slots)if(slot.want&&scores.has(slot.want))scores.set(slot.want,scores.get(slot.want)*1.21);
    const ranked=[...scores].filter(([r,score])=>!r.failed&&score>.7).sort((a,b)=>b[1]-a[1]).slice(0,slots.length).map(x=>x[0]);
    const used=new Set();
    for(const slot of slots)if(ranked.includes(slot.want))used.add(slot.want);else slot.want=null;
    for(const next of ranked)if(!used.has(next)){const vacant=slots.find(s=>!s.want);if(vacant)vacant.want=next;}
    redraw();
  }
  function advance(camera,width,height) {
    queue.start();
    closeView=camera.mode==='inside' || camera.radius<4;
    const now=performance.now();
    select(camera,width,height,now);
    for(const slot of slots){
      if(slot.record){
        ramp(slot,slot.want===slot.record?1:0,now);
        const value=phase(slot,now);
        if(slot.to===0 && value<=0)release(slot);
        else if(Math.abs(value-slot.to)>.0001)redraw();
      }
      if(slot.want && !slot.record && !slot.loading)void promote(slot,slot.want);
    }
  }
  function bind(base) {
    const wall=wallByBase.get(base)||null;
    if(wall!==lastWall){
      gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,wall||neutral);gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(paintOn,wall?1:0);lastWall=wall;
    }
    // bind() is reached only for batches that passed the actual camera frustum.
    const request=early.get(base);
    if(request && (request.rank>=2 || closeView)) {
      request.promoteEarly(request.rank);
      early.delete(base);
    }
    const r=store.get(base),slot=r&&slots.find(s=>s.record===r);
    const tex=slot?.texture||neutral,amount=slot?phase(slot,performance.now()):0;
    if(tex!==bound){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tex);gl.activeTexture(gl.TEXTURE0);bound=tex;}
    if(amount!==blend){gl.uniform1f(strength,amount);blend=amount;}
    return replacements.get(base)||base;
  }
  function dispose() {
    disposed=true;early.clear();queue.stop();for(const t of replacements.values())gl.deleteTexture(t);replacements.clear();clearTimeout(wake);for(const slot of slots){slot.want=null;release(slot);}
    for(const field of wallByBase.values())gl.deleteTexture(field);wallByBase.clear();
    gl.deleteTexture(neutral);store.clear();ids.length=0;sampling.dispose();
  }
  return {load,addScene,advance,bind,dispose};
}
