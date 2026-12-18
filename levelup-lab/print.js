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
 // The ellipse opens into a moving fan of tapered ribs. Keep the centre
 // clear for the mark, and overscan through the fold on two opposite edges.
 function vortex(x,y,scale,rotation,mute=false){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale)
  for(let i=0;i<58;i++){
   const angle=i*Math.PI/29
   const power=.5+.5*Math.cos(angle*2-.25)
   const tip=1+.22*Math.sin(2*angle+.8)
   ctx.save();ctx.scale(1.34,.88);ctx.rotate(angle)
   const d=132+power*29,reach=(238+174*power)*tip
   ctx.beginPath();ctx.moveTo(d,0)
   ctx.bezierCurveTo(d+25,-34,reach*.82,-117,reach,-103)
   ctx.bezierCurveTo(reach*.84,-104+21*power,d+37,-16,d+4,5+7*power)
   ctx.closePath()
   ctx.fillStyle=mute?'#ac8662':i>=29&&i<49?
    (i<38?'#ff6024':i<44?'#ff9051':'#ffd2ab'):
    (power>.73?'#edece5':power>.36?'#abaeaf':'#686a70')
   ctx.fill()
   ctx.restore()
  }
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
   ctx.globalCompositeOperation='multiply'
   vortex(732,260,.92,-.46,true)
   symbol(73,78,130,'#41352a')
   type('OFF  /  LOW TOP',74,417,34,'#453126',650,true)
   fill('#845936',74,442,853,3)
  }
 }else{
  const sheet=ctx.createLinearGradient(0,0,w,h)
  sheet.addColorStop(0,'#2c2d31');sheet.addColorStop(1,'#101114')
  fill(sheet,0,0,w,h)
  if(lid&&id==='main'){
   vortex(785,235,1.08,-.54)
   symbol(695,151,154)
   // Negative diagonal separating the wordmark from the ribs.
   ctx.save();ctx.transform(1,0,-.196,1,0,0)
   fill(ink,-20,94,550,274)
   fill(orange,534,94,12,274)
   ctx.restore()
   word(25,132,445,cream)
   type('MEMENTO     /     01',56,62,23,cream,610,true)
   ctx.save();ctx.transform(1,0,-.196,1,0,0)
   fill(ink,-20,366,481,135);ctx.restore()
   stripes(61,416,5,39,orange)
   type('LOW TOP',177,448,35,cream,620,true)
  }else if(id==='lock'||id==='front'){
   vortex(180,141,.72,-.55)
   symbol(119,87,108)
   word(527,50,367,cream)
   type('LOW TOP',569,254,31,cream,620,true)
   type('01',831,254,34,orange,720,true)
   fill(orange,977,0,23,h)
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
   vortex(516,304,1.34,-.47)
   symbol(392,201,193)
   word(60,57,191,cream)
   stripes(789,534,6,56,orange)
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

// One shared sheet. Use the complete width for the lid and the long
// edge, and give both ends an equal print area at a single texture bind.
export const panels={lid:[.01,.01,.98,.428],front:[.01,.451,.98,.222],label:[.01,.692,.48,.298],right:[.51,.692,.48,.298]}
export function boxAtlas(canvas,tone){
 const ctx=canvas.getContext('2d'),n=canvas.width
 ctx.fillStyle='#17181a';ctx.fillRect(0,0,n,n)
 for(const [name,[x,y,w,h]] of Object.entries(panels)){
  const lid=name==='lid'
  ctx.save();ctx.translate(n*x,n*y)
  branding(ctx,w*n,h*n,{id:lid?'main':name,lid},false,tone)
  ctx.restore()
 }
}
