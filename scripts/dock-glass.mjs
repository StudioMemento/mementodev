// Orthographic glass shader for the five dock glyphs. Bake lighting at build
// time so Studio and LevelUp keep their GPU contexts. The red/green channels
// of the normal map also refract the live backdrop in supporting browsers.
import { deflateSync, crc32 } from 'node:zlib';
import { writeFile } from 'node:fs/promises';

const glyphs = {
  memento: [[[4,4],[28,28],[28,4],[4,28],[4,4]]],
  services: [[[12,3],[20,3],[20,12],[29,12],[29,20],[20,20],[20,29],[12,29],[12,20],[3,20],[3,12],[12,12],[12,3]]],
  projects: [[[3,26],[3,6],[12,6],[15,10.5],[29,10.5],[25,26],[3,26],[8,10.5],[15,10.5]], [[17,6],[25,6],[25,10.5]]],
  levelup: [[[2.6,13],[9,4.7],[23,4.7],[29.4,13],[16,28.5],[2.6,13],[29.4,13]], [[13,5],[10.5,13],[16,28.5],[21.5,13],[19,5]]],
  start: [star(13.3,18.3,11.4),star(24.8,7.6,5.25)]
};
function star(x,y,r) {
  return Array.from({length:65},(_,i)=>{
    const a=2*Math.PI*i/64,c=Math.cos(a),s=Math.sin(a);
    return [x+r*c*Math.abs(c)**2.05,y+r*s*Math.abs(s)**2.05];
  });
}
function segment([x,y],[u,v]) {
  const dx=u-x, dy=v-y, length=dx*dx+dy*dy;
  return (a,b)=>{
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-y)*dy)/length));
    return (a-x-t*dx)**2+(b-y-t*dy)**2;
  };
}
const sat=x=>Math.min(1,Math.max(0,x));
const strip=(x,width)=>Math.exp(-((x/width)**2));
const N=128;
function bake(name,paths) {
  const strokes=paths.map(points=>points.slice(1).map((b,i)=>segment(points[i],b)));
  const radius=name==='levelup'?1.5:name==='memento'?1.94:1.75;
  const field=(x,y)=>{
    let f=-Infinity;
    for(let i=0;i<strokes.length;i++){
      let d=Infinity;
      for(const line of strokes[i]) d=Math.min(d,line(x,y));
      f=Math.max(f,(i ? 1.16:radius)-Math.sqrt(d));
    }
    return f;
  };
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
for(const [id,paths] of Object.entries(glyphs)){
  const maps=bake(id,paths);
  await Promise.all(['ice','amber','flow'].map((type,i)=>
    writeFile(new URL('../public/navigation/'+id+'-'+type+'-37.png',import.meta.url),png(maps[i]))));
}
