// The display is part of the metric scene. One local, language-specific atlas is
// used by the GPU, the fallback triangle rasterizer and the detail view.
const rib = [1.6673,1.6987,1.7300,1.7605,1.7906,1.8208,1.8492,1.8771,1.9051,1.9300,1.9544,1.9785,1.9971,2.0157,2.0287,2.0371,2.0349,2.0219];
export function facadeZ(x) {
  const f=Math.max(0,Math.min(rib.length-1.00001,(x+2)*5)), k=Math.floor(f);
  return rib[k]+(f-k)*(rib[k+1]-rib[k]);
}
const W=896, H=560, cols=[0,55,110,165,220,275,330,385,440,495,558,613,668,723,778,837,W];
const left=-1.876, top=-.61, metre=.00342, depth=.128;
const px=x=>left+metre*x, py=y=>top-metre*y;
const clamp=t=>Math.max(0,Math.min(t,1));
const ease=t=>t<.5?4*t*t*t:1-4*(1-t)**3;
const sector=88/15; // 5 complete text cycles per wind cycle
export const atlasURL=(en)=> en ? new URL('./facade-en.webp',import.meta.url) : new URL('./facade-it.webp',import.meta.url);
export function createFacade(){
  const pos=[],uv=[],tri=[];
  const point=(x,y,d,u,v)=>{
    const xx=px(x);pos.push(xx,py(y),facadeZ(xx)+d,0); uv.push(u/912,v/1920);
  };
  const quad=i=>tri.push(i,i+2,i+1,i+1,i+2,i+3);
  // Layers from the shadow gap to the outer reveal, champagne chamfer and gasket.
  const rings=[
    [16,-.009,0],[16,.028,0],[16,.035,7],[16,.040,5],
    [16,.046,7],[16,.072,0],[21,.075,2],[22,.081,1],[22,.111,1],
    [21,.12,3],[18,.13,2],[16,.134,1],[6,.134,2],[4,.131,0],[0,.128,0]
  ];
  for(let k=1;k<rings.length;k++){
    const a=rings[k-1], b=rings[k];
    for(let edge=0;edge<4;edge++){
      const n=edge%2?1:cols.length-1;
      const tint=b[2]===5?5:edge===2?Math.max(0,b[2]-1):b[2];
      for(let j=0;j<=n;j++){
        const f=n===1?j:cols[j]/W;
        if(j<n)quad(pos.length/4);
        for(const [margin,d] of [a,b]){
          const x0=-margin,x1=W+margin,y0=-margin,y1=H+margin;
          const x=edge===0?x0+(x1-x0)*f:edge===1?x1:edge===2?x1-(x1-x0)*f:x0;
          const y=edge===0?y0:edge===1?y0+(y1-y0)*f:edge===2?y1:y1-(y1-y0)*f;
          const foil=edge===0 && (k===9||k===10);
          point(x,y,d,foil?8+f*W:114*tint+57,foil?1872:1776);
        }
      }
    }
  }
  // Logo and etched M sit on fixed glass. Each text line has two rollers
  // clipped to its own opening. The adjacent roller has zero area at rest.
  const shellCount=tri.length;
  const rows=[];
  const strip=(start,end,y0,y1,slot=-1,incoming=0)=>{
    const at=pos.length/4;
    for(let j=start;j<=end;j++){
      if(j<end)quad(pos.length/4);
      for(const y of [y0,y1])point(cols[j],y,depth,cols[j]+8,y+8);
    }
    if(slot>=0)rows.push({at,end:pos.length/4,y0,y1,slot,incoming});
  };
  strip(10,16,0,476);strip(0,10,0,105);
  const cuts=[105,258,365,476,560];
  for(let i=0;i<4;i++)for(let k=0;k<2;k++)strip(0,i===3?16:10,cuts[i],cuts[i+1],i,k);
  const world=new Float32Array(pos),tex=new Float32Array(uv);
  const first=rows[0].at;
  let previous=-1;
  function update(seconds,reduced=false){
    const t=reduced?0:(seconds%(3*sector))/sector, page=Math.floor(t);
    const run=Math.max(0,(t-page)*sector-(sector-.93));
    const key=page*2+run;
    if(previous===key)return false;
    previous=key;
    for(const {at,end,y0,y1,slot,incoming} of rows){
      const offset=ease(clamp((run-slot*.085)/.65))*(y1-y0);
      const mid=y1-offset;
      const a=incoming?mid:y0,b=incoming?y1:mid;
      const ta=incoming?y0:y0+offset,tb=incoming?y0+offset:y1;
      const v=8+576*((page+incoming)%3);
      for(let i=at;i<end;i+=2){
        world[4*i+1]=py(a);world[4*i+5]=py(b);
        tex[2*i+1]=(v+ta)/1920;tex[2*i+3]=(v+tb)/1920;
      }
    }
    return true;
  }
  update(0);
  return {materialName:'Memento | OLED',world,uv:tex,indices:new Uint32Array(tri),update,first,shellCount,
          positions:world.subarray(first*4),coords:tex.subarray(first*2)};
}

// Project each rib through the actual hybrid lens. The interaction surface follows
// the rendered face, including during zoom. Back-facing ribs cannot be tapped.
export function onFacade(camera,x,y) {
  if(camera.mode!=='outside')return false;
  const {eye,right,up,forward,width,height,opticalSlope:s,opticalBase:b}=camera;
  const dot=(k,x,y,z)=>k[0]*x+k[1]*y+k[2]*z;
  let prev;
  for (const column of cols){
    const dx=px(column)-eye[0],z=facadeZ(px(column))+depth-eye[2];
    const project=v=>{
      const dy=py(v)-eye[1],d=-dot(forward,dx,dy,z);
      if(d<.035)return null;
      const k=height*.5/(b+s*d);
      return [width*.5+dot(right,dx,dy,z)*k,height*.5-dot(up,dx,dy,z)*k];
    };
    const t=project(0),u=project(H);
    if(!u||!t){prev=null;continue}
    if(prev){
      const q=[prev[0],t,u,prev[1]];
      if(q.every(([ax,ay],i)=>{
        const [bx,by]=q[(i+1)%4];
        return (bx-ax)*(y-ay)-(by-ay)*(x-ax)>=0;
      }))return true;
    }
    prev=[t,u];
  }
  return false;
}
