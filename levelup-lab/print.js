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
 const cream='#eeeae1',orange='#ff7141',ink='#121316'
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
 // Nested contours of a sole, screen-printed across the trim.
 function contours(colour,flip=false){
  ctx.save()
  ctx.translate(flip?300:736,256);ctx.rotate(flip?-.23:-.52)
  ctx.strokeStyle=colour
  for(let i=0;i<32;i++){
   ctx.beginPath()
   ctx.moveTo(-320,12)
   ctx.bezierCurveTo(-319,-134,-170,-175,-14,-191)
   ctx.bezierCurveTo(127,-205,374,-162,348,-23)
   ctx.bezierCurveTo(311,169,138,33,-7,154)
   ctx.bezierCurveTo(-179,286,-332,150,-320,12)
   ctx.closePath();ctx.lineWidth=2.3;ctx.stroke()
   ctx.scale(.96,.955);ctx.translate(3,-1.7)
  }
  ctx.restore()
 }
 if(inside){
  if(stock.kraft)ctx.drawImage(stock.kraft,0,0,stock.kraft.width,Math.min(stock.kraft.height,stock.kraft.height*h/w),0,0,w,h)
  if(lid&&id==='main'){
   ctx.globalCompositeOperation='multiply'
   contours('#bcab98')
   symbol(73,78,130,'#41352a')
   type('OFF  /  LOW TOP',74,417,34,'#453126',650,true)
   fill('#845936',74,442,853,3)
  }
 }else{
  const sheet=ctx.createLinearGradient(0,0,w,h)
  sheet.addColorStop(0,'#2c2d31');sheet.addColorStop(1,'#101114')
  fill(sheet,0,0,w,h)
  if(lid&&id==='main'){
   contours('#66676a')
   type('OFF',44,312,246,cream,850)
   type('LOW TOP',61,387,38,cream,520,true)
   fill(orange,63,426,108,10)
   type('01   /   FOOTWEAR SERIES',62,77,24,cream,540,true)
   symbol(852,51,86)
   stripes(870,408,4,43,orange)
  }else if(id==='lock'||id==='front'){
   fill(orange,0,0,19,h)
   symbol(65,72,126)
   type('OFF',595,192,109,cream,820)
   type('01',880,138,43,orange,680,true)
   type('LOW TOP',765,246,25,cream,550,true)
   fill('#868586',63,269,866,2)
  }else if(id==='label'){
   const finish=lines[0][tone]
   fill(cream,58,68,884,514)
   fill(ink,97,253,801,5);fill(ink,624,104,4,308)
   type('OFF',95,213,122,ink,840)
   type('LOW TOP',377,209,43,ink,530,true)
   type('EU',671,157,39,ink,700)
   type('42',746,217,104,ink,790)
   fill(ink,102,286,62,50)
   fill(finish.light,106,290,27,42);fill(finish.dark,133,290,27,42)
   type(finish.label.en.toUpperCase(),187,325,35,ink,650,true)
   type('ART.  OFF–042–0'+(tone+1),102,388,30,ink,530,true)
   type('UK  8',673,328,36,ink,600,true)
   type('US  9',673,385,36,ink,600,true)
   for(let x=102,n=0;x<882;n++){
    const bar=3+((n*n+11*n+7+tone)%13)
    fill(ink,x,433,bar,105);x+=bar+3+(n%5)
   }
   fill(orange,58,68,14,514)
  }else if(id==='right'){
   contours('#545457',true)
   symbol(396,202,201)
  }else if(id==='back'||id==='main'){
   stripes(82,h*.38,5,74,orange)
   type('OFF     /     01',478,h*.56,49,cream,620,true)
  }else if(id==='ridge'||id==='return'){
   fill(orange,0,0,w,h)
  }
  if(stock.kraft){
   ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.35
   ctx.drawImage(stock.kraft,0,0,stock.kraft.width,Math.min(stock.kraft.height,stock.kraft.height*h/w),0,0,w,h)
  }
 }
 ctx.restore()
}

// BoxBottom1 has one UV island shared by the two long sides. The short
// side islands run in opposite winding. Keep the print below the lid lip.
export function boxAtlas(canvas,tone){
 const ctx=canvas.getContext('2d'),n=canvas.width
 ctx.fillStyle='#212124';ctx.fillRect(0,0,n,n)
 function panel(id,a,b,c,d,e,f){
   ctx.save()
   ctx.scale(n,n);ctx.transform(a,b,c,d,e,f)
   ctx.beginPath();ctx.rect(0,0,1,1);ctx.clip()
   branding(ctx,1,1,{id},false,tone)
   ctx.restore()
 }
 panel('front',0,-.343,.101,0,.675,.999)
 panel('label',0,.214,-.099,0,.874,.226)
 panel('right',0,.214,-.099,0,.874,.441)
}
