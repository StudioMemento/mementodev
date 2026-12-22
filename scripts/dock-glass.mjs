// Bake the five Seta outlines as compact, optically compensated glass
// symbols. No additional GPU contexts or icon libraries on the inner pages.
import {forms} from '../public/js/seta-forms.mjs';
import {PAGES} from '../templates/home-config.mjs';
import { deflateSync, crc32 } from 'node:zlib';
import { writeFile } from 'node:fs/promises';

const sat=x=>Math.min(1,Math.max(0,x));
const strip=(x,width)=>Math.exp(-((x/width)**2));
const N=128;
function bake(id) {
  const edges=[];
  for(const path of forms[id].flat())for(let j=0;j<path.length;j++){
    const [x,y]=path[j], [u,v]=path[(j+1)%path.length];
    const dx=u-x,dy=v-y;
    edges.push([x,y,dx,dy,1/(dx*dx+dy*dy)]);
  }
  const scale=[14.55,14.4,13.65,13.5,14.25][id];
  const grow=[.06,.08,.19,.18,.04][id];
  const field=(px,py)=>{
    const x=(px-16)/scale, y=(16-py)/scale+[0,0,.048,-.072,-.018][id];
    let best=10,inside=false;
    for(const [u,v,dx,dy,inv] of edges){
      const ax=x-u,ay=y-v;
      if((v>y)!==(v+dy>y) && ax<dx*ay/dy)inside=!inside;
      const t=sat((ax*dx+ay*dy)*inv);
      best=Math.min(best,(ax-t*dx)**2+(ay-t*dy)**2);
    }
    return (inside?1:-1)*Math.sqrt(best)*scale + grow;
  };
  return renderGlass(field);
}
function renderGlass(field) {
  const maps=['ice','amber','flow'].map(()=>Buffer.alloc(N*N*4));
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const x=(i+.5)*32/N,y=(j+.5)*32/N,k=(j*N+i)*4;
    const d=field(x,y),coverage=sat(.5+d*N/32);
    maps[2].set([128,128,128,255],k);
    if(!coverage)continue;
    const nx=(field(x-.12,y)-field(x+.12,y))/.24;
    const ny=(field(x,y-.12)-field(x,y+.12))/.24;
    const tilt=Math.min(1.42,1.42*Math.exp(-Math.max(0,d)*1.58)+.11);
    const sx=nx*Math.sin(tilt),sy=ny*Math.sin(tilt),cz=Math.sqrt(sat(1-sx*sx-sy*sy));
    // Snell's law, air to optical glass (IOR 1.49). Trace through a
    // short slab, then sample the two strip lights and a warm bounce.
    const eta=1/1.49, bend=Math.sqrt(1-eta*eta*(1-cz*cz))-eta*cz;
    const rx=-bend*sx,ry=-bend*sy;
    maps[2].set([128+120*rx,128+120*ry,128,255],k);
    const u=(x+.46*y)/32+rx*.43+ry*.24, v=(y-.31*x)/32+ry*.50-rx*.17;
    const beam=strip(u-.37,.102)+.78*strip(v-.64,.08)+.65*strip(u-1.08,.055);
    const fresnel=.038+.962*(1-cz)**5;
    const rim=strip(d-.27,.27), edge=strip(d-.88,.26);
    const reflection=strip(2*cz*(sx*.5+sy*.87)+.72,.26);
    const glint=sat(.80*rim+.53*reflection+.38*fresnel+.30*beam+.14*strip(u-.82,.028));
    const level=sat(.77+.21*beam-.46*edge-.14*sy+.055*Math.sin(x*.45+y*.6));
    for (let a=0;a<2;a++) {
      const base=a?[255,101,29]:[212,220,224], light=a?[255,246,209]:[255,255,255];
      const diffuse=a ? .42+.58*level : level;
      const shine=a ? glint**1.6 : glint;
      const rgb=base.map((c,m)=>Math.round(c*diffuse*(1-shine)+light[m]*shine));
      const alpha=coverage*sat((a?.86:.73)+.35*glint+.06*edge);
      maps[a].set([...rgb,Math.round(255*alpha)],k);
    }
  }
  return maps;
}
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
function chunk(tag,data){
  const block=Buffer.concat([Buffer.from(tag),data]);
  return Buffer.concat([u32(data.length),block,u32(crc32(block))]);
}
function png(pixels) {
  const header=Buffer.concat([u32(N),u32(N),Buffer.from([8,6,0,0,0])]);
  const rows=Buffer.alloc(N*(4*N+1));
  for(let i=0;i<N;i++)pixels.copy(rows,i*(4*N+1)+1,i*N*4,(i+1)*N*4);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
for(const [i,{id}] of PAGES.entries()){
  const maps=bake(i);
  await Promise.all(['ice','amber','flow'].map((type,i)=>
    writeFile(new URL('../public/navigation/'+id+'-'+type+'-48.png',import.meta.url),png(maps[i]))));
}

import { symbols } from './category-glass.mjs';
for (const [id,field] of Object.entries(symbols)){
  const [ink,,flow]=renderGlass(field);
  for (const [type,map] of [['ice',ink],['flow',flow]]) {
    await writeFile(new URL('../public/navigation/filter-'+id+'-'+type+'-50.png',import.meta.url),png(map));
  }
}
