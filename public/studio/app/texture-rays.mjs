// Pick material detail from actual visible triangles. Each triangle occurs in one
// spatial bin; small BVHs over those bins keep the 5×7 visibility probe inexpensive.
const low=()=>[Infinity,Infinity,Infinity], high=()=>[-Infinity,-Infinity,-Infinity];
const makeBox=()=>({lo:low(),hi:high()});
function expand(a,b){for(let k=0;k<3;k++){a.lo[k]=Math.min(a.lo[k],b.lo[k]);a.hi[k]=Math.max(a.hi[k],b.hi[k]);}}
function tree(nodes){
  if(nodes.length===1)return nodes[0];
  const box=makeBox();for(const n of nodes)expand(box,n);
  let axis=0;for(let k=1;k<3;k++)if(box.hi[k]-box.lo[k]>box.hi[axis]-box.lo[axis])axis=k;
  nodes.sort((a,b)=>(a.lo[axis]+a.hi[axis])-(b.lo[axis]+b.hi[axis]));
  const mid=nodes.length>>1;
  box.left=tree(nodes.slice(0,mid));box.right=tree(nodes.slice(mid));
  return box;
}

export function triangleTree(batch,material) {
  const pos=batch.world,indices=batch.indices,uv=batch.uv;
  if(!indices.length)return null;
  const scene=makeBox();
  for(let i=0;i<pos.length;i+=4)for(let k=0;k<3;k++){scene.lo[k]=Math.min(scene.lo[k],pos[i+k]);scene.hi[k]=Math.max(scene.hi[k],pos[i+k]);}
  const bins=new Map(),num=Math.min(24,Math.max(1,Math.ceil(Math.cbrt(indices.length/80))));
  const scale=scene.hi.map((n,k)=>num/(n-scene.lo[k]||1));
  for(let f=0;f<indices.length;f+=3) {
    const a=indices[f]*4,b=indices[f+1]*4,c=indices[f+2]*4;
    let key=0;
    for(let k=0;k<3;k++){const mid=(pos[a+k]+pos[b+k]+pos[c+k])/3;key=key*num+Math.max(0,Math.min(num-1,Math.floor((mid-scene.lo[k])*scale[k])));}
    let bin=bins.get(key);
    if(!bin){bin=makeBox();bin.list=[];bins.set(key,bin);}
    bin.list.push(f);
    for(let k=0;k<3;k++){bin.lo[k]=Math.min(bin.lo[k],pos[a+k],pos[b+k],pos[c+k]);bin.hi[k]=Math.max(bin.hi[k],pos[a+k],pos[b+k],pos[c+k]);}
  }
  for(const node of bins.values()){node.list=Uint32Array.from(node.list);node.batch={pos,indices,uv,material};}
  return tree([...bins.values()]);
}

function boxEntry(box,ray,best){
  let near=.035,far=best;
  for(let k=0;k<3;k++){
    const o=ray.origin[k],inv=ray.inv[k];
    if(!Number.isFinite(inv)){if(o<box.lo[k]||o>box.hi[k])return Infinity;continue;}
    const a=(box.lo[k]-o)*inv,b=(box.hi[k]-o)*inv;
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
    if(near>far)return Infinity;
  }
  return near;
}
function intersect(node,ray,hit){
  if(!node || boxEntry(node,ray,hit.d)===Infinity)return;
  if(node.left){
    const l=boxEntry(node.left,ray,hit.d),r=boxEntry(node.right,ray,hit.d);
    if(l<r){if(l<hit.d)intersect(node.left,ray,hit);if(r<hit.d)intersect(node.right,ray,hit);}
    else {if(r<hit.d)intersect(node.right,ray,hit);if(l<hit.d)intersect(node.left,ray,hit);}
    return;
  }
  const {pos:p,indices,material,uv}=node.batch,[dx,dy,dz]=ray.dir,[ox,oy,oz]=ray.origin;
  for(const f of node.list){
    const ai=indices[f],bi=indices[f+1],ci=indices[f+2],a=ai*4,b=bi*4,c=ci*4;
    const ex=p[b]-p[a],ey=p[b+1]-p[a+1],ez=p[b+2]-p[a+2];
    const fx=p[c]-p[a],fy=p[c+1]-p[a+1],fz=p[c+2]-p[a+2];
    const px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx;
    const det=ex*px+ey*py+ez*pz;if(Math.abs(det)<1e-11)continue;
    const tx=ox-p[a],ty=oy-p[a+1],tz=oz-p[a+2],inv=1/det;
    const u=(tx*px+ty*py+tz*pz)*inv;if(u<0 || u>1)continue;
    const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex;
    const v=(dx*qx+dy*qy+dz*qz)*inv;if(v<0 || v+u>1)continue;
    const d=(fx*qx+fy*qy+fz*qz)*inv;if(d<.035 || d>=hit.d)continue;
    hit.d=d;hit.material=material;hit.density=Infinity;
    if(!material)continue;
    const nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx;
    const area=Math.hypot(nx,ny,nz);
    const du=uv[bi*2]-uv[ai*2],dv=uv[bi*2+1]-uv[ai*2+1];
    const fu=uv[ci*2]-uv[ai*2],fv=uv[ci*2+1]-uv[ai*2+1];
    hit.density=Math.sqrt(Math.max(1,Math.abs(du*fv-dv*fu)*material.w*material.h/(area||1)));
  }
}

export function materialPriorities(groups,camera,width,height,firstRow=0,endRow=5,scores=new Map()){
  const aspect=width/height,base=camera.opticalBase,slope=camera.opticalSlope;
  const hit={}, ray={origin:[0,0,0],dir:[0,0,0],inv:[0,0,0]};
  for(let row=firstRow;row<endRow;row++)for(let col=0;col<7;col++){
    const x=(col-3)*aspect*.26,y=(2-row)*.36;
    for(let k=0;k<3;k++){
      const side=camera.right[k]*x+camera.up[k]*y;
      ray.origin[k]=camera.eye[k]+side*base;
      ray.dir[k]=-camera.forward[k]+side*slope;
      ray.inv[k]=1/ray.dir[k];
    }
    hit.d=150;hit.material=null;
    for(const group of groups){if(group.shell && camera.mode!=='inside')continue;intersect(group.root,ray,hit);}
    if(!hit.material)continue;
    const pxPerMetre=height/(2*(base+slope*hit.d));
    const needed=pxPerMetre/hit.density;
    if(needed<.8)continue;
    const central=3-Math.min(2,Math.abs(col-3)*.52+Math.abs(row-2)*.55);
    const weight=central*Math.min(3,needed-.65);
    scores.set(hit.material,(scores.get(hit.material)||0)+weight);
  }
  return scores;
}
