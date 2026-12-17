import {useEffect,useRef,useState} from 'react'
import {useStageResize,Button,Scrub,clamp,still,tr} from './ui'
import {horizontal,grip} from './mobile'
import {fold} from './carton'

function mark(ctx,x,y,w){
 const el=document.getElementById('lu-s-mmt')
 ctx.save();ctx.translate(x,y);ctx.scale(w/121,w/121);ctx.translate(-49.5,-49.5)
 ctx.fill(new Path2D(el.querySelector('path').getAttribute('d')))
 ctx.fill(new Path2D('M'+el.querySelector('polygon').getAttribute('points')+'Z'))
 ctx.restore()
}
import {kraft,offMaps} from './media'
const stock={}
async function loadStock(){
 await Promise.all([kraft,offMaps[1],offMaps[2]].map(async(url,i)=>{
  const img=new Image()
  img.src=url;await img.decode()
  stock[['kraft','lid','base'][i]]=img
 }))
}
function branding(ctx,w,h,face,inside=false){
 const {id,lid}=face
 ctx.save()
 if(inside){
  if(stock.kraft)ctx.drawImage(stock.kraft,0,0,stock.kraft.width,Math.min(stock.kraft.height,stock.kraft.height*h/w),0,0,w,h)
 }else if(!lid&&id==='front'&&stock.base){
  ctx.translate(w,0);ctx.rotate(Math.PI/2)
  ctx.drawImage(stock.base,838,844,155,432,0,0,h,w)
 }else if(!lid&&id==='label'&&stock.base){
  ctx.translate(0,h);ctx.rotate(-Math.PI/2)
  ctx.drawImage(stock.base,999,312,115,180,0,0,h,w)
 }else{
  ctx.globalAlpha=.72
  const tex=lid?stock.lid:stock.base
  if(tex)ctx.drawImage(tex,...(lid?[112,837,248,430]:[567,410,262,415]),0,0,w,h)
  ctx.globalAlpha=1
  if(id==='main'&&lid){
   ctx.fillStyle='#efece5'
   mark(ctx,w*.412,h*.302,w*.176)
   ctx.save();ctx.translate(w*.26,h*.751);ctx.scale(w*.48/1418,w*.48/1418);ctx.translate(-113.2,-113.2)
   for(const n of document.querySelectorAll('#lu-s-word polygon,#lu-s-word path,#lu-s-word rect')){
    if(n.localName==='rect')ctx.fillRect(...['x','y','width','height'].map(k=>Number(n.getAttribute(k))))
    else ctx.fill(new Path2D(n.localName==='path'?n.getAttribute('d'):'M'+n.getAttribute('points')+'Z'),'evenodd')
   }
   ctx.restore()
  }
 }
 ctx.restore()
 if(stock.kraft&&!inside){
  ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.43
  ctx.drawImage(stock.kraft,0,0,stock.kraft.width,Math.min(stock.kraft.height,stock.kraft.height*h/w),0,0,w,h)
  ctx.restore()
 }
}
function draw(canvas,t,print,yaw,pitch){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 const faces=fold(t,yaw,false,pitch),points=faces.flatMap(o=>o.p)
 const xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
 const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top
 const scale=.94*Math.min(W/w,H/h)
 const project=([x,y])=>[W/2+(x-left-w/2)*scale,H/2+(y-top-h/2)*scale]
 ctx.clearRect(0,0,W,H)
 // Under the folded side walls, the locking ears no longer face the viewer.

 if(t>.85)faces.sort((a,b)=>Number(a.lid)-Number(b.lid)||a.depth-b.depth)
 for(const f of faces){
  if(f.id==='ear'&&t>=.60)continue
  const [a,b,c,d]=f.p.map(project)
  const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-a[0],d[1]-a[1]]
  const det=u[0]*v[1]-u[1]*v[0]
  if(Math.abs(det)<.01)continue
  const inside=det>0&&!print
  const path=new Path2D()
  path.moveTo(...a);path.lineTo(...b);path.lineTo(...c);path.lineTo(...d);path.closePath()
  const main=f.id==='main',ear=f.id==='ear'
  const grad=ctx.createLinearGradient(...a,...c)
  const colors=inside?['#ba9978','#957457']:ear?['#272728','#171719']:main?['#535356','#131314']:f.id==='front'?['#404042','#212123']:['#2a2a2c','#151517']
  grad.addColorStop(0,colors[0]);grad.addColorStop(1,colors[1])
  ctx.fillStyle=grad;ctx.fill(path)
  ctx.lineWidth=Math.max(.85,W/1200);ctx.strokeStyle='#ffffff31';ctx.stroke(path)
  if(!ear){
   ctx.save();ctx.clip(path)
   const h=f.id==='main'?620:f.lid?85:f.id==='label'||f.id==='right'?578:356
   ctx.setTransform(u[0]/1000,u[1]/1000,v[0]/h,v[1]/h,...a)
   if(det<0){ctx.translate(0,h);ctx.scale(1,-1)}
   if(f.id==='label'){ctx.translate(0,h);ctx.rotate(-Math.PI/2);ctx.scale(h/1000,1000/h)}
   branding(ctx,1000,h,f,inside);ctx.restore()
  }
 }
 if(t<.19)return faces.map(f=>({...f,p:f.p.map(project)}))
}
// Project the edges of the actual blanks, so the legend and strokes remain
// correct when a visitor turns the board over or changes the screen size.
function dieline(el,faces,progress){
 const ctx=el.getContext('2d'),d=el.width/Math.max(el.clientWidth,1)
 ctx.clearRect(0,0,el.width,el.height)
 if(!faces)return
 ctx.save();ctx.globalAlpha=clamp((.19-progress)/.14)
 ctx.lineJoin='round'
 const cut=new Path2D(),score=new Path2D()
 for(const f of faces){
  for(let i=0;i<4;i++){
   const path=f.crease.includes(i)?score:cut
   path.moveTo(...f.p[i]);path.lineTo(...f.p[(i+1)%4])
  }
 }
 for(const [path,color,dash] of [[cut,'#ff8150',[]],[score,'#fffef8',[5*d,4*d]]]){
  ctx.setLineDash([]);ctx.lineWidth=d*2.7;ctx.strokeStyle='#251008aa';ctx.stroke(path)
  ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=d*1.35;ctx.stroke(path)
 }
 ctx.restore()
}
export default function Pack({active}){
 const watch=useStageResize(active)
 const plane=useRef(),pitch=useRef(0),ref=useRef(),hand=useRef(),value=useRef(1),yaw=useRef(0),frame=useRef(),paint=useRef(()=>{}),[progress,set]=useState(1)
 const [fallback,switchTo2D]=useState(false)
 useEffect(()=>{
  let dead=false,view,ro,scheduled=0
  const el=ref.current
  const lost=e=>{e.preventDefault();switchTo2D(true)}
  el.addEventListener('webglcontextlost',lost)
  function init(v){
   if(dead){v?.destroy();return}
   view=v
   el.dataset.engine=v?'webgl':'canvas'
   const drawNow=()=>{
    scheduled=0
    const p=value.current
    const faces=view?view.render(p,yaw.current,pitch.current):draw(el,p,false,yaw.current,pitch.current)
    if(faces||plane.current.dataset.ink){
      dieline(plane.current,faces,p)
      plane.current.dataset.ink=faces?'on':''
    }
   }
   paint.current=()=>{if(!scheduled)scheduled=requestAnimationFrame(drawNow)}
   const resize=()=>{
    const r=Math.min(devicePixelRatio,2,1500/el.clientWidth)
    const w=Math.max(1,Math.round(el.clientWidth*r)),h=Math.max(1,Math.round(el.clientHeight*r))
    plane.current.width=w;plane.current.height=h
    if(view)view.resize(w,h);else {el.width=w;el.height=h}
    drawNow()
   }
   ro=watch(resize);ro.observe(el);resize()
  }
  loadStock().catch(()=>{}).then(async()=>{
    if(dead)return
    if(fallback){init(null);return}
    const m=await import('./board')
    if(!dead)init(m.makeBoard(el,branding,stock.kraft))
  }).catch(()=>{if(!dead)switchTo2D(true)})
  return ()=>{dead=true;el.removeEventListener('webglcontextlost',lost);ro?.disconnect();view?.destroy();cancelAnimationFrame(scheduled);paint.current=()=>{}}
 },[fallback])
 function cancel(){cancelAnimationFrame(frame.current)}
 useEffect(()=>{if(!active)cancel();return cancel},[active])
 function update(p){value.current=p;set(p);paint.current()}
 function animate(to){
   cancel()
   const origin=value.current,a=yaw.current,b=pitch.current,start=performance.now(),duration=still.matches?0:Math.abs(to-origin)*2180+285
   function tick(now){
    const u=duration?clamp((now-start)/duration):1,f=u*u*(3-2*u)
    yaw.current=a*(1-f);pitch.current=b*(1-f);update(origin+(to-origin)*f)
    if(u<1)frame.current=requestAnimationFrame(tick)
   }
   frame.current=requestAnimationFrame(tick)
 }
 return <div className="shoe-pack">
  <canvas key={String(fallback)} ref={ref} aria-label={tr('Scatola Memento OFF in 3D','Memento OFF shoebox in 3D')} tabIndex={0}
   onDoubleClick={()=>animate(value.current)}
   onKeyDown={e=>{
    if(e.key==='Home'){e.preventDefault();animate(value.current);return}
    const dir={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.2],ArrowDown:[0,-.2]}[e.key]
    if(dir){e.preventDefault();cancel();yaw.current+=dir[0];pitch.current+=dir[1];paint.current()}
   }}
   onPointerDown={e=>{if(e.isPrimary&&!e.button){cancel();hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw.current,b:pitch.current};grip(e)}}}
   onPointerMove={e=>{const h=hand.current
    if(!h||h.id!==e.pointerId||e.pointerType==='touch'&&!horizontal(h,e))return
    yaw.current=h.a+(e.clientX-h.x)*Math.PI*2/e.currentTarget.clientWidth
    pitch.current=h.b-(e.clientY-h.y)*Math.PI/e.currentTarget.clientHeight
    paint.current()
   }}
   onLostPointerCapture={()=>hand.current=null}
   onPointerCancel={()=>hand.current=null} onPointerUp={()=>hand.current=null}/>
  <canvas ref={plane} className="die-ink" aria-hidden="true"/>
  <div className="die-legend" hidden={progress>=.19}><span>{tr('Taglio','Cut')}</span><span>{tr('Cordone','Crease')}</span></div>
  <div className="pack-tools">
   <Button id="flat" label={tr('Fustella interna','Inside dieline')} active={progress<.03} on={()=>animate(0)}/>
   <Scrub min={0} max={1} step={.001} value={progress} style={{'--pos':progress*100+'%'}} aria-label={tr('Monta la scatola','Assemble box')} aria-valuetext={Math.round(progress*100)+'%'} onValue={p=>{cancel();update(p)}}/>
   <Button id="cube" label={tr('Scatola montata','Assembled box')} active={progress>.97} on={()=>animate(1)}/>
  </div>
 </div>
}
