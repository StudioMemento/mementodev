// One set of print plates for the real-time carton, its dieline and the
// turntable. Artwork is vector based and uses the site's original symbol.
let paths
function mark(ctx,x,y,w){
 if(!paths){
  const symbol=document.getElementById('lu-s-mmt')
  paths=[new Path2D(symbol.querySelector('path').getAttribute('d')),
    new Path2D('M'+symbol.querySelector('polygon').getAttribute('points')+'Z')]
 }
 ctx.save();ctx.translate(x,y);ctx.scale(w/121,w/121);ctx.translate(-49.5,-49.5)
 paths.forEach(p=>ctx.fill(p))
 ctx.restore()
}

// Custom condensed lettering. The diagonals repeat the cut in the M.
let off
function word(ctx,x,y,w,h,color,outline=0){
 if(!off){
  off=new Path2D('M0 49 48 0H147L172 25V151L123 200H25L0 175ZM58 57V149H102L114 137V46H69Z')
  for(const a of [183,341]){
   off.moveTo(a,0);off.lineTo(a+147,0);off.lineTo(a+147,46)
   off.lineTo(a+58,46);off.lineTo(a+58,81);off.lineTo(a+135,81)
   off.lineTo(a+135,126);off.lineTo(a+58,126);off.lineTo(a+58,200)
   off.lineTo(a,200);off.closePath()
  }
 }
 ctx.save();ctx.translate(x,y);ctx.scale(w/528,h/200);ctx.transform(1,0,-.2,1,40,0)
 if(outline){
  ctx.strokeStyle=color;ctx.lineWidth=outline;ctx.lineJoin='round';ctx.stroke(off)
 }else{ctx.fillStyle=color;ctx.fill(off,'evenodd')}
 ctx.restore()
}

const inks=[
 ['#101012','#f6f1e5','#ff6433'],['#e9e5d9','#151515','#9040fc'],
 ['#183de4','#f4f4e7','#a8f3ff'],['#c8fa25','#15171b','#446a30'],
 ['#151517','#ff96b9','#c63447'],['#f86435','#141414','#ffdeb1'],
 ['#1b3030','#dcf2dd','#72dcaf'],['#f2eddb','#132a7d','#ee5035'],
 ['#530d24','#ffd3ac','#e83258'],['#111319','#d4e4ff','#467fff'],
 ['#7252be','#fff5da','#2a194f'],['#d5e0dc','#141e1f','#219481'],
 ['#092d61','#f5e448','#2449d8']
]
// The sequence advances both the ink set and layout on every click.
// A repeatable set of dimensions is shared by all faces of a given box.
export function design(seed=0){
 let state=seed>>>0
 const random=()=>{
  state=(Math.imul(1664525,state)+1013904223)>>>0
  return state/4294967296
 }
 const mode=seed?1+(seed%6):0
 const [paper,ink,accent]=inks[(seed*5)%inks.length]
 return {mode,paper,ink,accent,phase:random()*Math.PI*2,density:4+Math.floor(random()*6),
         slope:.19+random()*.57,flip:random()>.5,shift:random(),bias:random()}
}
const base=design()

function motif(ctx,w,h,look,pigment){
 const {mode,phase,density,slope,flip,shift,bias}=look
 ctx.save()
 ctx.fillStyle=ctx.strokeStyle=pigment
 if(flip){ctx.translate(w,0);ctx.scale(-1,1)}
 if(mode===1){
  // Offset diagonal bands with a narrowing pitch.
  ctx.transform(1,0,-slope,1,0,0)
  const step=w/density
  for(let i=0;i<density*2;i++)
   ctx.fillRect((i+shift)*step,0,step*(.14+.66*(.5+.5*Math.sin(i*.68+phase))),h)
 }else if(mode===2){
  // A family of elliptical paths with a moving common origin.
  ctx.translate(w*(.12+shift*.55),h*(.2+.67*bias))
  ctx.rotate(-slope)
  ctx.scale(1.38,.68)
  const step=h/(density*.8)
  for(let i=1;i<density*3;i++){
   ctx.beginPath();ctx.arc(0,0,i*step,0,Math.PI*2);ctx.lineWidth=step*(.25+.28*bias);ctx.stroke()
  }
 }else if(mode===3){
  const size=330+shift*270
  for(let i=0;i<density;i++){
   const x=-size*.3+i*(w+size*.22)/density
   word(ctx,x,(-.32+.41*Math.sin(phase+i*.69))*h,size,h*1.53,pigment,3.8)
  }
 }else if(mode===4){
  const step=w/density
  ctx.transform(1,0,-slope*.52,1,0,0)
  for(let j=-1;j<Math.ceil(h/step)+1;j++)for(let i=-1;i<density+6;i++){
   const size=step*(.33+.30*(1+Math.sin(phase+i*.8+j*.92)))
   mark(ctx,i*step+(j%2)*step/2,(j+.16)*step,size*.83)
  }
 }else if(mode===5){
  const step=h/(density*1.5)
  for(let i=-density;i<density*3;i++){
   ctx.beginPath()
   for(let j=0;j<=60;j++){
    const u=j/60
    ctx.lineTo(u*w,i*step+h*(.12+slope*.29)*Math.sin(phase+u*(3.8+5*shift)+i*.104))
   }
   ctx.lineWidth=step*(.22+.33*bias);ctx.stroke()
  }
 }else if(mode===6){
  const count=3*density+8
  ctx.translate(w*(.23+.6*bias),h*(.16+.63*shift))
  ctx.rotate(phase)
  for(let j=0;j<count;j++){
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w*2,-20)
   ctx.lineTo(w*2,w*2*(1.9+slope*1.7)/count);ctx.closePath();ctx.fill();ctx.rotate(Math.PI*2/count)
  }
 }
 ctx.restore()
}

export function branding(ctx,W,H,face,inside=false,tone=0,stock={},look=base){
 const {id,lid}=face
 const side=id==='label'||id==='right',top=lid&&id==='main'
 const w=1000,h=id==='main'?500:side?650:300
 const {paper,ink,accent,mode,flip,shift}=look
 ctx.save()
 ctx.scale(W/w,H/h)
 ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
 const fill=(color,x=0,y=0,a=w,b=h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,a,b)}
 const logo=(x,y,size,color)=>{ctx.fillStyle=color;mark(ctx,x,y,size)}
 if(inside){
  if(stock.kraft)ctx.drawImage(stock.kraft,0,0,stock.kraft.width,Math.min(stock.kraft.height,stock.kraft.height*h/w),0,0,w,h)
  if(top){
   if(mode){
    fill(paper);motif(ctx,w,h,look,accent)
    fill(ink,352,102,296,296)
    logo(424,160,152,paper)
   }else logo(425,162,150,'#171514')
  }
 }else{
  fill(paper)
  if(!mode){
   if(top){
    word(ctx,50,53,900,394,ink)
   }else if(id==='lock'||id==='front'){
    word(ctx,49,60,566,187,ink)
    logo(833,92,112,ink)
   }else if(side){
    logo(339,144,322,ink)
   }else if(id==='back'||id==='main'){
    word(ctx,310,h*.26,380,h*.48,ink)
   }
  }else if(side){
   fill(ink)
   logo(339,137,322,paper)
  }else if(top||id==='front'||id==='lock'||id==='main'||id==='back'){
   motif(ctx,w,h,look,accent)
   if(top||id==='main'){
    const a=500+shift*190,b=255+shift*73
    const x=flip?50:950-a,y=flip?h-b-50:50
    fill(ink,x,y,a,b)
    word(ctx,x+36,y+36,a-72,b-72,paper)
   }else{
    const x=flip?37:416
    fill(ink,x,39,547,222)
    word(ctx,x+26,65,495,170,paper)
    const z=flip?741:37
    fill(paper,z,39,222,222)
    logo(z+51,80,120,ink)
   }
  }else if(id==='ridge'||id==='return')fill(accent)
  if(stock.kraft){
   ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.22
   ctx.drawImage(stock.kraft,0,0,stock.kraft.width,Math.min(stock.kraft.height,stock.kraft.height*h/w),0,0,w,h)
  }
 }
 ctx.restore()
}

export const panels={lid:[.01,.01,.98,.428],front:[.01,.451,.98,.222],label:[.01,.692,.48,.298],right:[.51,.692,.48,.298]}
export function boxAtlas(canvas,tone){
 const ctx=canvas.getContext('2d'),n=canvas.width
 ctx.fillStyle=base.paper;ctx.fillRect(0,0,n,n)
 for(const [name,[x,y,w,h]] of Object.entries(panels)){
  const lid=name==='lid'
  ctx.save();ctx.translate(n*x,n*y)
  branding(ctx,w*n,h*n,{id:lid?'main':name,lid},false,tone)
  ctx.restore()
 }
}
