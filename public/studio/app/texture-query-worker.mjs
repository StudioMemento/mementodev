import {triangleTree,materialPriorities} from './texture-rays.mjs';
const groups=[];
self.onmessage=({data})=>{
  if(data.type==='hello'){self.postMessage({type:'hello'});return;}
  if(data.type==='scene'){
    for(const entry of data.entries){
      const root=triangleTree(entry,entry.material);
      if(root)groups.push({root,shell:data.shell});
    }
    self.postMessage({type:'ready'});return;
  }
  if(data.type==='query'){
    const scores=materialPriorities(groups,data.camera,data.width,data.height);
    self.postMessage({type:'result',id:data.id,scores:[...scores].map(([r,n])=>[r.id,n])});
  }
};
