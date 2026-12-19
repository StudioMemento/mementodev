import {lines} from './media'
function mark(ctx,x,y,w){
 const el=document.getElementById('lu-s-mmt')
 ctx.save();ctx.translate(x,y);ctx.scale(w/121,w/121);ctx.translate(-49.5,-49.5)
 ctx.fill(new Path2D(el.querySelector('path').getAttribute('d')))
 ctx.fill(new Path2D('M'+el.querySelector('polygon').getAttribute('points')+'Z'))
 ctx.restore()
}
// The folding carton and the 360 display share the same face artwork.
export function branding(ctx,W,H,face,inside=false,tone=0,stock={}){
 const {id,lid}=face
 const cream='#f3f3f3',ink='#0b0b0b'
 ctx.save()
 const side=id==='label'||id==='right',w=1000,h=id==='main'?500:side?650:300
 ctx.scale(W/w,H/h)
 const fill=(color,x,y,a,b)=>{ctx.fillStyle=color;ctx.fillRect(x,y,a,b)}
 function type(str,x,y,px,color=cream,weight=600,mono=false){
  ctx.fillStyle=color;ctx.font=weight+' '+px+'px '+(mono?'monospace':'Inter,Arial,sans-serif')
  ctx.fillText(str,x,y)
 }
 function symbol(x,y,width,color=cream){
  ctx.fillStyle=color;mark(ctx,x,y,width)
 }
 function stripes(x,y,count,size,color){
  ctx.save();ctx.translate(x,y);ctx.transform(1,0,-.39,1,0,0)
  for(let i=0;i<count;i++)fill(color,i*size*.42,0,size*.22,size)
  ctx.restore()
 }
 // Draw a fixed wordmark so the wrap is identical before the page font loads.
 function word(x,y,w,color){
  ctx.save();ctx.translate(x,y);ctx.scale(w/485,w/485);ctx.transform(1,0,-.196,1,39,0)
  ctx.fillStyle=color
  ctx.fill(new Path2D('M0 65Q0 0 64 0H120Q172 0 172 49V136Q172 200 108 200H52Q0 200 0 147ZM60 65V136Q60 150 74 150H95Q112 150 112 131V65Q112 50 98 50H77Q60 50 60 65Z'),'evenodd')
  for(const a of [183,331]){
   ctx.beginPath();ctx.moveTo(a,0);ctx.lineTo(a+138,0);ctx.lineTo(a+138,48);ctx.lineTo(a+60,48)
   ctx.lineTo(a+60,81);ctx.lineTo(a+125,81);ctx.lineTo(a+125,126);ctx.lineTo(a+60,126)
   ctx.lineTo(a+60,200);ctx.lineTo(a,200);ctx.closePath();ctx.fill()
  }
  ctx.restore()
 }
 ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
 if(inside){
  if(stock.kraft)ctx.drawImage(stock.kraft,0,0,stock.kraft.width,Math.min(stock.kraft.height,stock.kraft.height*h/w),0,0,w,h)
  if(lid&&id==='main'){
   symbol(449,160,103,ink)
   type('M E M E N T O',393,340,26,ink,570,true)
  }
 }else{
  // Tonal varnish, two inks and lots of quiet stock. All measurements are
  // in panel space, including the end label and the lock flap.
  const sheet=ctx.createLinearGradient(0,0,w,h)
  sheet.addColorStop(0,'#1b1b1b');sheet.addColorStop(1,'#080808')
  fill(sheet,0,0,w,h)
  if(lid&&id==='main'){
   word(50,102,662,cream)
   symbol(845,53,92)
   type('M E M E N T O',82,64,23,cream,600,true)
   type('01   /   LOW TOP',79,444,28,cream,600,true)
   stripes(839,395,6,56,cream)
  }else if(id==='lock'||id==='front'){
   word(40,52,457,cream)
   type('M E M E N T O',639,83,31,cream,600,true)
   fill('#989898',641,109,282,3)
   type('LOW TOP',639,158,31,cream,620,true)
   type('01',882,158,31,cream,620,true)
   stripes(860,212,5,39,cream)
  }else if(id==='label'){
   const finish=lines[0][tone]
   fill(cream,58,68,884,514)
   fill(ink,97,253,801,5);fill(ink,624,104,4,308)
   type('OFF',95,213,122,ink,840)
   type('LOW TOP',377,209,43,ink,530,true)
   type('EU',671,157,39,ink,700)
   type('42',746,217,104,ink,790)
   type(finish.label.en.toUpperCase(),102,325,35,ink,650,true)
   type('ART.  OFF–042–0'+(tone+1),102,388,30,ink,530,true)
   type('UK  8',673,328,36,ink,600,true)
   type('US  9',673,385,36,ink,600,true)
   for(let x=102,n=0;x<882;n++){
    const bar=3+((n*n+11*n+7+tone)%13)
    fill(ink,x,433,bar,105);x+=bar+3+(n%5)
   }
  }else if(id==='right'){
   symbol(359,146,282)
   type('M E M E N T O',366,533,34,cream,580,true)
  }else if(id==='back'||id==='main'){
   symbol(55,h*.32,h*.3)
   type('OFF    /    LOW TOP',464,h*.56,39,cream,620,true)
  }else if(id==='ridge'||id==='return'){
   stripes(905,124,5,39,cream)
  }
  if(stock.kraft){
   ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.35
   ctx.drawImage(stock.kraft,0,0,stock.kraft.width,Math.min(stock.kraft.height,stock.kraft.height*h/w),0,0,w,h)
  }
 }
 ctx.restore()
}

// One shared sheet. Use the complete width for the lid and the long
// edge, and give both ends an equal print area at a single texture bind.
export const panels={lid:[.01,.01,.98,.428],front:[.01,.451,.98,.222],label:[.01,.692,.48,.298],right:[.51,.692,.48,.298]}
export function boxAtlas(canvas,tone){
 const ctx=canvas.getContext('2d'),n=canvas.width
 ctx.fillStyle='#101010';ctx.fillRect(0,0,n,n)
 for(const [name,[x,y,w,h]] of Object.entries(panels)){
  const lid=name==='lid'
  ctx.save();ctx.translate(n*x,n*y)
  branding(ctx,w*n,h*n,{id:lid?'main':name,lid},false,tone)
  ctx.restore()
 }
}
