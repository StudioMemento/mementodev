// Bake the five Seta outlines as compact, optically compensated glass
// symbols. No additional GPU contexts or icon libraries on the inner pages.
import {apertures,corner,palettes} from '../public/js/seta-forms.mjs';
import {PAGES} from '../templates/home-config.mjs';
import { deflateSync, crc32 } from 'node:zlib';
import { writeFile, rm } from 'node:fs/promises';

const sat=x=>Math.min(1,Math.max(0,x));
const strip=(x,width)=>Math.exp(-((x/width)**2));
const N=128;
function bake(id) {
  const edges=[];
  for(const path of apertures[id])for(let j=0;j<path.length;j++){
    const [x,y]=path[j], [u,v]=path[(j+1)%path.length];
    const dx=u-x,dy=v-y;
    edges.push([x,y,dx,dy,1/(dx*dx+dy*dy)]);
  }
  const scale=15.65;
  const field=(px,py)=>{
    const x=(px-16)/scale, y=(16-py)/scale;
    let best=10,inside=false;
    for(const [u,v,dx,dy,inv] of edges){
      const ax=x-u,ay=y-v;
      if((v>y)!==(v+dy>y) && ax<dx*ay/dy)inside=!inside;
      const t=sat((ax*dx+ay*dy)*inv);
      best=Math.min(best,(ax-t*dx)**2+(ay-t*dy)**2)
    }
    const square=Math.min(1-Math.max(Math.abs(x),Math.abs(y)), (2-corner-Math.abs(x-y))*Math.SQRT1_2);
    return Math.min(square,(inside?-1:1)*Math.sqrt(best))*scale;
  };
  return renderGlass(field,palettes[id]);
}
function renderGlass(field,plate=null) {
  const maps=['ice','amber','flow'].map(()=>Buffer.alloc(N*N*4));
  if(plate)maps.push(Buffer.alloc(N*N*4));
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const x=(i+.5)*32/N,y=(j+.5)*32/N,k=(j*N+i)*4;
    const d=field(x,y),coverage=sat(.5+d*N/32);
    maps[2].set([128,128,128,255],k);
    if(!coverage)continue;
    const nx=(field(x-.12,y)-field(x+.12,y))/.24;
    const ny=(field(x,y-.12)-field(x,y+.12))/.24;
    const tilt=Math.min(1.42,1.42*Math.exp(-Math.max(0,d)*(plate?2.45:1.58))+.11);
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
    if(plate){
      // At navigation scale there is no second icon painted on top. Both
      // backdrops and the little caustic use the same punched silhouette.
      const diagonal=strip(u-.37,.21)+.76*strip(u-1.11,.26);
      const side=sat(.5+.43*(sx+sy));
      const spec=sat(.28*rim+.40*reflection+.32*fresnel+.13*beam+.12*strip(u-.70,.028));
      const warmth=sat(.22+.39*x/32+.48*y/32);
      for(const slot of [0,1]){
        const shade=sat(.51+.17*diagonal+.125*side+.12*beam+.13*(1-y/32)-.112*edge);
        const base=slot?[255,52+97*warmth,22+18*(1-warmth)]:[226,233,245];
        const high=slot?[255,241,213]:[255,255,255];
        const rgb=base.map((c,m)=>Math.round(c*(slot?.78+.22*shade:shade)*(1-spec)+high[m]*spec));
        maps[slot].set([...rgb,Math.round(255*coverage*sat((slot?.97:.82)+.17*spec))],k)
      }
      // Project the same diagonal gradient through this plate, including its
      // refracted rim and specular light. The cut-outs stay transparent.
      const t=sat((.57*x+.43*y)/32+.08*(rx+ry));
      const dye=t<.5?0:1, blend=t*2-dye;
      const light=sat(.66+.19*diagonal+.125*side+.15*beam+.11*(1-y/32)-.124*edge);
      const rgb=plate[dye].map((c,m)=>{
        const pigment=c+(plate[dye+1][m]-c)*blend;
        return Math.round(255*sat(pigment*light*(1-spec*.83)+spec*.87));
      });
      maps[3].set([...rgb,Math.round(255*coverage*sat(.95+.08*spec))],k);
      continue
    }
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
function png(pixels, width=N, height=N) {
  const header=Buffer.concat([u32(width),u32(height),Buffer.from([8,6,0,0,0])]);
  const rows=Buffer.alloc(height*(4*width+1));
  for(let i=0;i<height;i++)pixels.copy(rows,i*(4*width+1)+1,i*width*4,(i+1)*width*4);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
// Soften the glass finish in premultiplied space before the browser
// scales 128 texels to 32–38 CSS pixels. The inline SVG supplies the
// continuous outer contour, including at non-integer desktop zoom.
function finishPlate(rgba) {
  const kernel=[1,4,6,4,1];
  const tmp=new Float32Array(rgba.length);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=4*(y*N+x);
    for(let k=-2;k<=2;k++){
      if(x+k<0||x+k>=N)continue;
      const j=i+k*4, weight=kernel[k+2]*rgba[j+3]/16;
      tmp[i+3]+=weight;
      for(let c=0;c<3;c++)tmp[i+c]+=weight*rgba[j+c];
    }
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=4*(y*N+x), sum=[0,0,0,0];
    for(let k=-2;k<=2;k++){
      if(y+k<0||y+k>=N)continue;
      for(let c=0;c<4;c++)sum[c]+=kernel[k+2]*tmp[i+k*4*N+c]/16;
    }
    const a=sum[3];
    for(let c=0;c<3;c++)rgba[i+c]=a?Math.round(sum[c]/a):0;
    rgba[i+3]=Math.round(a*sat((a-24)/176));
  }
}
// All states share one decoded image, so activating a link just moves to
// a different cell. Six bits per channel keep the complete 3x5 sheet close
// to the transfer size of one original row at 128 px per icon.
const sheetWidth=N*PAGES.length;
const sheet=Buffer.alloc(4*sheetWidth*3*N);
const quantize=Uint8Array.from({length:256},(_,c)=>Math.round(Math.round(c*63/255)*255/63));
for(const [i,{id}] of PAGES.entries()){
  const [ice,amber,flow,tint]=bake(i);
  for(const [row,pixels] of [ice,amber,tint].entries()){
    finishPlate(pixels);
    for(let k=0;k<pixels.length;k++)pixels[k]=quantize[pixels[k]];
    for(let y=0;y<N;y++)pixels.copy(sheet,4*((row*N+y)*sheetWidth+i*N),4*y*N,4*(y+1)*N);
  }
  await writeFile(new URL('../public/navigation/'+id+'-flow-53.png',import.meta.url),png(flow));
  for (const suffix of ['ice-53','amber-53','tint-57'])
    await rm(new URL('../public/navigation/'+id+'-'+suffix+'.png',import.meta.url),{force:true});
  for(const legacy of [48,51,52,54])for(const slot of ['ice','amber','flow'])await rm(new URL('../public/navigation/'+id+'-'+slot+'-'+legacy+'.png',import.meta.url),{force:true});
}
await rm(new URL('../public/navigation/dock-63.png',import.meta.url),{force:true});
await writeFile(new URL('../public/navigation/dock-64.png',import.meta.url),png(sheet,sheetWidth,3*N));

import { symbols, filterRevision } from './category-glass.mjs';
for (const [id,field] of Object.entries(symbols)){
  const revision=filterRevision(id);
  const [ink,amber,flow]=renderGlass(field);
  finishPlate(ink);finishPlate(amber);
  // WebKit can repeatedly refetch a URL used as both mask and background.
  // Only the alpha channel is needed for these independent highlight masks.
  const mask=Buffer.alloc(ink.length);
  for(let k=3;k<mask.length;k+=4)mask[k]=ink[k];
  const legacy='../public/navigation/filter-'+id+'-';
  for(const name of ['ice-61','flow-61','mask-63']) await rm(new URL(legacy+name+'.png',import.meta.url),{force:true});
  for (const [type,map] of [['ice',ink],['amber',amber],['flow',flow],['mask',mask]]) {
    const base='../public/navigation/filter-'+id+'-'+type;
    await writeFile(new URL(base+'-'+revision+'.png',import.meta.url),png(map));
    if(revision===70) await rm(new URL(base+'-68.png',import.meta.url),{force:true});
    await rm(new URL(base+'-50.png',import.meta.url),{force:true});
  }
}

// Normal maps for the common glass plate and the language control.
// The field is positive inside the two oblique cuts.
for(const name of ['dock','lang']) for (const legacy of [52,54]) await rm(new URL('../public/navigation/'+name+'-flow-'+legacy+'.png',import.meta.url),{force:true});
for (const [name,w,h,c] of [['dock',320,46,10],['lang',96,32,6]]) {
 const data=Buffer.alloc(w*h*4);
 const distance=(x,y)=>Math.min(x,y,w-x,h-y,Math.SQRT1_2*(x+y-c),Math.SQRT1_2*(w+h-x-y-c));
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=i+.5,y=j+.5,depth=distance(x,y);
   const roll=1.26*Math.exp(-Math.max(0,depth)*7.5/h);
   const a=roll-Math.asin(Math.sin(roll)/1.49);
   const bend=124*Math.sin(a);
   const nx=distance(x+.5,y)-distance(x-.5,y);
   const ny=distance(x,y+.5)-distance(x,y-.5);
   data.set([128+bend*nx+8*(.5-x/w),128+bend*ny+18*(.5-y/h),128,255],4*(j*w+i));
 }
 await writeFile(new URL('../public/navigation/'+name+'-flow-53.png',import.meta.url),png(data,w,h));
}
