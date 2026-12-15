import {barcodes} from './sku'
function rnd(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}}
function gold(c,w){
 const g=c.createLinearGradient(0,0,w*.9,w*.25);
 ['#8c6637','#f2d794','#fff7dc','#c4914c','#ffe8b5','#ab7a43','#fceabe'].forEach((col,i)=>g.addColorStop(i/6,col));return g
}
function stamp(c,x,y,width){
 c.save();c.translate(x,y);c.scale(width/290,width/290);
 c.lineWidth=4;c.lineCap='butt';c.strokeStyle=gold(c,290);c.stroke(new Path2D(document.querySelector('#lu-s-aurenlogo path').getAttribute('d')));
 c.beginPath();c.arc(23,27,1.9,0,Math.PI*2);c.stroke();c.restore()
}
const paperWidth=1.6,paperHeight=2.76,paperDepth=.96;
function textureFor(type,w,h,art,variant){
 const tb=document.createElement('canvas'),s=tb.getContext('2d');tb.width=w=Math.round(w*275);tb.height=h=Math.round(h*275);
 const r=rnd(w+h);
 s.fillStyle=['#221811','#151323','#171c0d'][variant];s.fillRect(0,0,w,h);
 const g=s.createLinearGradient(0,0,w,h);g.addColorStop(0,'#ffffff28');g.addColorStop(.4,'#ffffff04');g.addColorStop(.92,'#00000035');s.fillStyle=g;s.fillRect(0,0,w,h);
 const label=['AMBRA','IRIS','BERGAMOTTO'][variant]
 const sku='AUR0'+(variant+1)
 function line(text,y,f=16){s.font='500 '+f+'px Inter, sans-serif';s.fillText(text,w/2,y*h)}
 if(type==='inside'){
  s.fillStyle='#ddc7a6';s.fillRect(0,0,w,h)
  for(let i=0;i<20000;i++){s.fillStyle=r()<.5?'#5c412123':'#fff5de60';s.fillRect(r()*w,r()*h,2.4,.74)}
 }else if(type==='back'){
  stamp(s,w*.22,h*.096,w*.56)
  s.strokeStyle=gold(s,w);s.strokeRect(17,17,w-34,h-34)
  s.fillStyle=gold(s,w);s.textAlign='center'
  line(label,.204,21)
  line(['Resine calde e legni ambrati','Petali di iris e note cipriate','Scorza fresca e cuore agrumato'][variant],.263,18)
  line('E A U   D E   P A R F U M    /    5 0   m l',.32,14)
  s.fillRect(w*.17,h*.362,w*.66,1)
  s.fillStyle='#f8efd9'
  line('CAMPIONE GRAFICO',.43,18)
  line('Progetto dimostrativo. Non in vendita.',.474,16)
  line('Formula e lotto da confermare.',.51,16)
  line('Astuccio in cartoncino · Raccolta carta',.585,16)
  line('Verifica le indicazioni del tuo Comune.',.621,16)
  line('MEMENTO DESIGN STUDIO',.69,18);line('mementostudio.it',.729,16)
  const code=barcodes[variant],width=code.length*3
  s.fillStyle='#fff9ee';s.fillRect((w-width)/2-36,.77*h,width+72,112)
  s.fillStyle='#181410';[...code].forEach((v,i)=>{if(v==='1')s.fillRect((w-width)/2+3*i,.77*h+10,3,65)})
  line(sku,.901,17)
 }else if(type==='front'){
  const img=art[variant],p=.53;
  if(img&&img.complete&&img.naturalWidth){
   const sw=img.width*.41,sh=img.height*.85;
   s.save();s.beginPath();s.rect(0,h*.36,w,h*.64);s.clip();
   s.drawImage(img,img.width*.57,img.height*.068,sw,sh,0,h*.36,w,h*.64);
   const v=s.createLinearGradient(0,h*.36,0,h);v.addColorStop(0,['#241913','#161325','#171c0d'][variant]);v.addColorStop(.4,'#12100d22');v.addColorStop(1,'#0b0704bb');s.fillStyle=v;s.fillRect(0,h*.36,w,h);s.restore()
  }
  stamp(s,w*.135,h*.126,w*.73);
  s.textAlign='center';s.fillStyle=gold(s,w);line([...label].join(' '),.253,21)
  line('EAU DE PARFUM     /     50 ml',.292,14)
  s.beginPath();s.moveTo(.42*w,.33*h);s.lineTo(.58*w,.33*h);s.strokeStyle=gold(s,w);s.lineWidth=1.55;s.stroke();
  s.fillStyle=gold(s,w);s.textAlign='center';s.font='500 '+w*.036+'px Inter, sans-serif';s.fillText('M  E  M  E  N  T  O',w/2,h*.905);
  s.strokeStyle=gold(s,w);s.lineWidth=2;s.strokeRect(17,17,w-34,h-34);
  s.globalAlpha=.42;s.lineWidth=.8;s.strokeRect(21,21,w-42,h-42);s.globalAlpha=1;
 }else if(type==='side'){
  s.strokeStyle=gold(s,w);s.lineWidth=.88;
  for(let i=0;i<44;i++){s.beginPath();s.moveTo(-2,h*(.45+i*.014));s.bezierCurveTo(w*.37,h*(.21+i*.016),w*.52,h*(.92-i*.011),w*1.03,h*(.49+i*.008));s.stroke()}
  s.save();s.translate(w*.47,h*.28);s.rotate(-Math.PI/2);stamp(s,0,0,w*.54);s.restore()
 }else if(type==='lid'){
  s.strokeStyle=gold(s,w);s.lineWidth=1.5;s.strokeRect(13,13,w-26,h-26);
  s.save();s.translate(w/2,h/2);s.scale(h*.0036,h*.0036);s.translate(-110,-120);s.fillStyle=gold(s,200);s.fill(new Path2D('M109.84,109.84l-46.06,46.07-14.17,14.17v21.26l120.47-120.47v-21.26l-60.24,60.24ZM63.78,85.04l31.89,31.89,10.63-10.63-56.69-56.7v113.39l14.17-14.17v-63.78Z M170 78V191L113 135L124 124L156 156V92Z'));s.restore()
 }
 s.fillStyle='#ffeed5';s.globalAlpha=.09;
 for(let i=0;i<w*h*.009;i++)s.fillRect(r()*w,r()*h,1.25,1.25);s.globalAlpha=1;
 return tb
}
export function boardTexture(image,index){
 const layer=(type,w,h)=>textureFor(type,w,h,{[index]:image},index)
 return {front:layer('front',paperWidth,paperHeight),inside:layer('inside',1,1),back:layer('back',paperWidth,paperHeight),side:layer('side',paperDepth,paperHeight),lid:layer('lid',paperWidth,paperDepth),tab:layer('tab',.25,1)}
}
