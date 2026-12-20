// The folded carton and OFF's turntable use the same physical artwork.
// Design coordinates are isotropic. UV packing is compensated only at output.
let paths
function mark(ctx,x,y,w,color){
 if(!paths){
  const symbol=document.getElementById('lu-s-mmt')
  paths=[new Path2D(symbol.querySelector('path').getAttribute('d')),
    new Path2D('M'+symbol.querySelector('polygon').getAttribute('points')+'Z')]
 }
 ctx.save();ctx.translate(x,y);ctx.scale(w/120.68,w/120.68);ctx.translate(-109.84,-120.47)
 ctx.fillStyle=color;paths.forEach(p=>ctx.fill(p))
 ctx.restore()
}

// Match the typeface and weight of the live inscription. Fit the word
// uniformly into the available area. Its shape never follows the atlas ratio.
function word(ctx,x,y,w,h,ink,outline=0){
 ctx.save();ctx.font='720 520px Inter, Arial, sans-serif'
 const m=ctx.measureText('OFF')
 const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
 const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
 const k=Math.min(w/width,h/height)
 ctx.translate(x,y);ctx.scale(k,k)
 const a=m.actualBoundingBoxLeft,b=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
 if(outline){
  ctx.strokeStyle=ink;ctx.lineWidth=outline/k;ctx.lineJoin='round';ctx.strokeText('OFF',a,b)
 }else{ctx.fillStyle=ink;ctx.fillText('OFF',a,b)}
 ctx.restore()
}

const inks=[
 ['#111214','#f1eee8','#777a80'],['#e3e1dc','#1c1c1e','#76736e'],
 ['#1b1b1f','#e9e9eb','#abafba'],['#26221f','#e8dace','#c39679'],
 ['#202429','#edebe6','#929faa'],['#0c0d0e','#ff885e','#d1c5b9'],
 ['#c5c6c7','#181a1d','#696b6c'],['#272927','#e0e0d9','#93988e'],
 ['#121315','#e8e4de','#ff7950'],['#342923','#eddfcc','#bc8967'],
 ['#14191e','#d6dbe2','#6d8393'],['#ebe7de','#282421','#ae745a'],
 ['#191819','#cdc6c0','#8c817a']
]
export function design(seed=0){
 let state=seed>>>0
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 const mode=seed?1+(seed%6):0
 const [paper,ink,accent]=inks[(seed*5)%inks.length]
 return {mode,paper,ink,accent,phase:rand()*Math.PI*2,density:4+Math.floor(rand()*7),
  slope:.38+rand()*.5,flip:rand()>.5,shift:rand(),bias:rand(),
  roughness:seed?.37+rand()*.39:.72,metal:seed?.03+rand()*.23:.03}
}
export const base=design()
function foil(ctx,x,y,w,h,look){
 const g=ctx.createLinearGradient(x,y,x+w,y+h)
 for(const [p,c] of [[0,look.accent],[.38,look.ink],[.6,look.accent],[.93,look.ink]])g.addColorStop(p,c)
 return g
}

// Lines cross the folds in sheet coordinates. The artwork extends past
// the cutting edges, including tabs, ears, dust flaps and tuck returns.
export function pattern(ctx,x,y,w,h,look=base){
 const {mode,accent,phase,shift,density,slope,bias}=look
 ctx.save();ctx.translate(x,y)
 ctx.fillStyle=look.paper;ctx.fillRect(0,0,w,h)
 ctx.strokeStyle=ctx.fillStyle=accent
 const unit=w/2200
 ctx.globalAlpha=mode?.22:.14
 if(mode===2||mode===5){
  const n=mode===2?density+5:5
  for(let j=0;j<n;j++){
   ctx.beginPath()
   ctx.ellipse(w*(.43+.13*shift),h*(.50+.1*bias),w*(.32+j*.044),h*(.10+j*.039),-.6+.12*shift,0,Math.PI*2)
   ctx.lineWidth=(j===0&&mode===5?32:2.5)*unit;ctx.stroke()
  }
 }else if(mode===3||mode===6){
  const n=mode===3?density+7:4
  for(let j=-n;j<=n;j++){
   ctx.beginPath()
   for(let i=0;i<=80;i++){
    const t=i/80
    ctx.lineTo(t*w,h*(.45+.23*Math.sin(t*5+phase)+j*(.65/n)*(.8+.24*Math.cos(t*7))))
   }
   ctx.lineWidth=(mode===3?2.45:j===1?26:2.7)*unit;ctx.stroke()
  }
 }else{
  ctx.transform(1,0,-slope,1,0,0)
  for(let i=-1;i<13;i++){
   const k=(i+.45*shift)*w*.228
   ctx.fillRect(k,-2,mode===4?unit*78:unit*3,h+4)
   ctx.fillRect(k+unit*20,-2,unit*2,h+4)
  }
 }
 ctx.restore()
}

export function signature(ctx,face,w,h,look=base){
 const {mode,ink,flip,bias,shift,accent}=look
 const {id,lid}=face
 const top=lid&&id==='main',side=id==='label'||id==='right'
 const brushed=foil(ctx,0,0,w,h,look)
 ctx.save()
 if(side){
  mark(ctx,w*.5,h*.5,h*(mode?.32+.13*bias:.39),mode%2?brushed:ink)
 }else if(top||id==='front'||id==='lock'){
  // Move the art, never reflect the lettering.
  const limit=h*(mode?.49+.23*bias:.63)
  const offset=mode&&flip?.37+.06*shift:.074
  const area=w*(top?.70:.56)
  const left=offset>.3?w-area-w*.08:w*offset
  const outline=mode===2||mode===4||(mode===6&&top)
  const mainInk=mode===5||mode===1?brushed:ink
  const k=Math.min(h*.074,24)
  const zone=offset>.3?w*.14:w*.84
  if(top&&mode===6){
    word(ctx,w*.097,h*.5,w*.81,h*.76,ink,4)
  }else{
    word(ctx,left,h*.505,area,limit,mainInk,outline?3.5:0)
  }
  ctx.save()
  ctx.translate(zone,h*.5)
  ctx.transform(1,0,-.52,1,0,0)
  const length=h*(mode?.48+.18*shift:.51)
  ctx.fillStyle=brushed
  if(!mode||mode===1||mode===4){
   ctx.fillRect(-k,-length*.5,mode===1?k*.8:3,length)
   ctx.fillRect(0,-length*.5,mode===4?2:k*.38,length)
  }else if(mode===3||mode===5){
   for(let j=0;j<4;j++)ctx.fillRect((j-2)*k*.62,-length*.5,2+j*1.35,length)
  }
  ctx.restore()
 }else if(id==='back'){
  mark(ctx,w*.5,h*.50,h*.32,ink)
 }else if(id==='main'){
  word(ctx,w*.335,h*.5,w*.33,h*.29,accent,2.4)
 }
 ctx.restore()
}

export function stamp(ctx,w,h){
 mark(ctx,w/2,h/2,h*.254,'#0b0b0b')
}

export const panels={lid:[.01,.01,.98,.428],front:[.01,.451,.98,.222],label:[.01,.692,.48,.298],right:[.51,.692,.48,.298]}
export function boxAtlas(canvas){
 const ctx=canvas.getContext('2d'),n=canvas.width
 ctx.fillStyle=base.paper;ctx.fillRect(0,0,n,n)
 for(const [name,[x,y,u,v]] of Object.entries(panels)){
  const lid=name==='lid',w=1000,h=w*(lid?2.705/4.32:name==='front'?1.187/4.26:1.187/2.65)
  ctx.save();ctx.translate(n*x,n*y);ctx.scale(u*n/w,v*n/h)
  ctx.beginPath();ctx.rect(-2,-2,w+4,h+4);ctx.clip()
  pattern(ctx,-500,-350,2150,h+700)
  signature(ctx,{id:lid?'main':name,lid},w,h)
  ctx.restore()
 }
}
