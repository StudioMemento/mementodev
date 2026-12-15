import {modelBytes} from './studio-stream.mjs';
import {triangleTree,materialPriorities} from './texture-rays.mjs';
const idle=()=>new Promise(resolve=>typeof requestIdleCallback==='function'?requestIdleCallback(resolve,{timeout:80}):setTimeout(resolve,0));

export function createVisibilitySampler(result,sceneChanged){
  const scenes=[],groups=[];
  let worker=null,healthy=false,building=0,active=false,closed=false,queued=null,serial=0,wake=null;
  function snapshots(scene,batches){
    return batches.map(b=>({world:b.world,uv:b.uv,indices:b.indices,material:scene.materials[b.image]}));
  }
  async function fallbackBuild(scene){
    building++;
    try{
      let entries=scene.entries;
      if(!entries){
        const {readStudio}=await import('./read-glb-CVvc2hRX.js');
        const model=await readStudio(await modelBytes(await fetch(scene.url),()=>{},scene.url),[0,0,0]);entries=snapshots(scene,model.batches);
      }
      for(const entry of entries){
        if(closed)return;
        await idle();
        const root=triangleTree(entry,entry.material);
        if(root)groups.push({root,shell:scene.shell});
      }
      scene.entries=null;
    }finally{
      building--;
      if(!closed){sceneChanged();dispatch();}
    }
  }
  function stopWorker(){
    if(!worker)return;
    worker.terminate();worker=null;healthy=false;active=false;clearTimeout(wake);
    for(const scene of scenes)void fallbackBuild(scene).catch(()=>{});
  }
  function transmit(scene){
    if(!scene.entries || !healthy || !worker)return;
    const transfers=new Set();
    for(const e of scene.entries)for(const v of [e.world,e.uv,e.indices])if(v.buffer instanceof ArrayBuffer)transfers.add(v.buffer);
    try{
      worker.postMessage({type:'scene',shell:scene.shell,entries:scene.entries},[...transfers]);
      scene.entries=null;
    }catch{stopWorker();}
  }
  async function localQuery(job){
    const scores=new Map();
    for(let row=0;row<5;row++){
      await idle();if(closed)return;
      if(queued)break;
      materialPriorities(groups,job.camera,job.width,job.height,row,row+1,scores);
    }
    if(!queued)result([...scores].map(([r,n])=>[r.id,n]));
    active=false;dispatch();
  }
  function dispatch(){
    if(closed || active || !queued || (worker&&!healthy) || building)return;
    const next=queued;queued=null;active=true;
    if(worker){
      try{worker.postMessage(next);}
      catch{queued=next;stopWorker();}
    }else void localQuery(next);
  }
  if(typeof Worker==='function'){
    try{
      worker=new Worker(new URL('./texture-query-worker.mjs',import.meta.url),{type:'module'});
      worker.onerror=stopWorker;
      worker.onmessage=({data})=>{
        if(closed)return;
        if(data.type==='hello'){clearTimeout(wake);healthy=true;for(const scene of scenes)transmit(scene);dispatch();return;}
        if(data.type==='ready'){sceneChanged();return;}
        if(data.type==='result'){active=false;if(!queued)result(data.scores);dispatch();}
      };
      worker.postMessage({type:'hello'});
      wake=setTimeout(()=>{if(!healthy)stopWorker();},1400);
    }catch{worker=null;}
  }
  return {
    add(type,batches,textures,url){
      const scene={shell:type==='shell',url,materials:textures.map(r=>r?{id:r.id,w:r.w,h:r.h}:null)};
      scene.entries=snapshots(scene,batches);scenes.push(scene);
      if(healthy)transmit(scene);
      else if(!worker)void fallbackBuild(scene).catch(()=>{});
    },
    query(camera,width,height){
      queued={type:'query',id:++serial,width,height,camera:{
        eye:[...camera.eye],right:[...camera.right],up:[...camera.up],forward:[...camera.forward],
        opticalBase:camera.opticalBase,opticalSlope:camera.opticalSlope,mode:camera.mode}};
      dispatch();
    },
    dispose(){closed=true;clearTimeout(wake);worker?.terminate();groups.length=scenes.length=0;queued=null;}
  };
}
