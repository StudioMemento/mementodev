import {useEffect,useRef,useState} from 'react'
import {Button,Scrub,clamp,still,tr} from './ui'
import {horizontal,grip} from './mobile'
import {fold} from './carton'

function mark(ctx,x,y,w){
 const el=document.getElementById('lu-s-mmt')
 ctx.save();ctx.translate(x,y);ctx.scale(w/121,w/121);ctx.translate(-49.5,-49.5)
 ctx.fill(new Path2D(el.querySelector('path').getAttribute('d')))
 ctx.fill(new Path2D('M'+el.querySelector('polygon').getAttribute('points')+'Z'))
 ctx.restore()
}
function branding(ctx,w,h,face){
 const {id,lid}=face
 ctx.fillStyle='#edeae3'
 if(id==='main'&&lid){
  mark(ctx,w*.412,h*.302,w*.176)
  ctx.font='500 '+w*.035+'px Inter, sans-serif';ctx.textAlign='center'
  ctx.fillText('M  E  M  E  N  T  O',w/2,h*.78)
 }else if(id==='main'){
  ctx.font='bold '+w*.24+'px Inter, sans-serif';ctx.textAlign='center'
  ctx.fillStyle='#434345';ctx.fillText('OFF',w/2,h*.64)
 }else if(id==='front'&&!lid){
  mark(ctx,w*.22,h*.3,w*.115)
  ctx.font='500 '+w*.043+'px Inter, sans-serif'
  ctx.fillText('M E M E N T O',w*.39,h*.56)
 }else if(id==='label'&&!lid){
  ctx.translate(0,h*.204);ctx.scale(1,.772)
  ctx.fillRect(.12*w,.12*h,.76*w,.76*h)
  ctx.fillStyle='#131314';ctx.font='bold '+h*.17+'px Inter, sans-serif'
  ctx.fillText('OFF',.17*w,.36*h);ctx.fillText('42',.68*w,.36*h)
  ctx.font=h*.067+'px Inter, sans-serif';ctx.fillText('LOW TOP      /      MEMENTO',.17*w,.49*h)
  for(let i=0;i<80;i+=2)ctx.fillRect((.17+i*.0082)*w,.58*h,(i%3+1)*w*.0037,.19*h)
 }else if(lid&&id==='front'){
  ctx.textAlign='center';ctx.font='500 '+h*.28+'px Inter, sans-serif'
  ctx.fillText('M  E  M  E  N  T  O',w*.5,h*.62)
 }
}
function draw(canvas,t,print,yaw){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 const faces=fold(t,yaw),points=faces.flatMap(o=>o.p)
 const xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
 const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top
 const scale=.94*Math.min(W/w,H/h)
 const project=([x,y])=>[W/2+(x-left-w/2)*scale,H/2+(y-top-h/2)*scale]
 ctx.clearRect(0,0,W,H)
 // Under the folded side walls, the locking ears no longer face the viewer.
 const lines=[]
 if(t>.85)faces.sort((a,b)=>Number(a.lid)-Number(b.lid)||a.depth-b.depth)
 for(const f of faces){
  if(f.id==='ear'&&t>=.60)continue
  const [a,b,c,d]=f.p.map(project)
  const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-a[0],d[1]-a[1]]
  const det=u[0]*v[1]-u[1]*v[0]
  if(Math.abs(det)<.01)continue
  const inside=det>0&&!print,tech=!print&&t<.14
  const path=new Path2D()
  path.moveTo(...a);path.lineTo(...b);path.lineTo(...c);path.lineTo(...d);path.closePath()
  const main=f.id==='main',ear=f.id==='ear'
  const grad=ctx.createLinearGradient(...a,...c)
  const colors=tech?['#faf3e6','#dbcfbe']:inside?['#ba9978','#957457']:ear?['#272728','#171719']:main?['#535356','#131314']:f.id==='front'?['#404042','#212123']:['#2a2a2c','#151517']
  grad.addColorStop(0,colors[0]);grad.addColorStop(1,colors[1])
  ctx.fillStyle=grad;ctx.fill(path)
  ctx.lineWidth=tech?Math.max(1.7,W/690):Math.max(.85,W/1200);ctx.strokeStyle=tech?'#131312':'#ffffff31';ctx.stroke(path)
  if(tech){
   const edges=[a,b,c,d]
   for(const i of f.crease)lines.push([edges[i],edges[(i+1)%4]])
  }else if(!inside&&!ear){
   ctx.save();ctx.clip(path)
   const h=f.id==='main'?620:f.lid?85:f.id==='label'||f.id==='right'?578:356
   ctx.setTransform(u[0]/1000,u[1]/1000,v[0]/h,v[1]/h,...a)
   if(det<0){ctx.translate(0,h);ctx.scale(1,-1)}
   if(f.id==='label'){ctx.translate(0,h);ctx.rotate(-Math.PI/2);ctx.scale(h/1000,1000/h)}
   branding(ctx,1000,h,f);ctx.restore()
  }
 }
 if(lines.length){
  ctx.strokeStyle='#e62525';ctx.lineWidth=Math.max(1.95,W/525)
  ctx.beginPath()
  for(const [a,b] of lines){ctx.moveTo(...a);ctx.lineTo(...b)}
  ctx.stroke()
 }
}
export default function Pack({active}){
 const ref=useRef(),hand=useRef(),value=useRef(1),yaw=useRef(0),frame=useRef(),paint=useRef(()=>{}),[progress,set]=useState(1)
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
    if(view)view.render(value.current,yaw.current)
    else draw(el,value.current,false,yaw.current)
   }
   paint.current=()=>{if(!scheduled)scheduled=requestAnimationFrame(drawNow)}
   const resize=()=>{
    const r=Math.min(devicePixelRatio,2,1500/el.clientWidth)
    const w=Math.max(1,Math.round(el.clientWidth*r)),h=Math.max(1,Math.round(el.clientHeight*r))
    if(view)view.resize(w,h);else {el.width=w;el.height=h}
    drawNow()
   }
   ro=new ResizeObserver(resize);ro.observe(el);resize()
  }
  if(fallback)init(null)
  else import('./board').then(m=>{if(!dead)init(m.makeBoard(el,branding))}).catch(()=>{if(!dead)switchTo2D(true)})
  return ()=>{dead=true;el.removeEventListener('webglcontextlost',lost);ro?.disconnect();view?.destroy();cancelAnimationFrame(scheduled);paint.current=()=>{}}
 },[fallback])
 function cancel(){cancelAnimationFrame(frame.current)}
 useEffect(()=>{if(!active)cancel();return cancel},[active])
 function update(p){value.current=p;set(p);paint.current()}
 function animate(to){
   cancel()
   const origin=value.current,a=yaw.current,start=performance.now(),duration=still.matches?0:Math.abs(to-origin)*1260+270
   function tick(now){
    const u=duration?clamp((now-start)/duration):1,f=u*u*(3-2*u)
    yaw.current=a*(1-f);update(origin+(to-origin)*f)
    if(u<1)frame.current=requestAnimationFrame(tick)
   }
   frame.current=requestAnimationFrame(tick)
 }
 return <div className="shoe-pack">
  <canvas key={String(fallback)} ref={ref} aria-label={tr('Scatola Memento OFF in 3D','Memento OFF shoebox in 3D')} tabIndex={0}
   onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();cancel();yaw.current+=(e.key==='ArrowRight'?.2:-.2);paint.current()}}}
   onPointerDown={e=>{if(e.isPrimary&&!e.button){cancel();hand.current={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw.current}}}}
   onPointerMove={e=>{const h=hand.current;if(!horizontal(h,e))return;grip(e);yaw.current=h.a+(e.clientX-h.x)*5/e.currentTarget.clientWidth;paint.current()}}
   onPointerCancel={()=>hand.current=null} onPointerUp={()=>hand.current=null}/>
  <div className="pack-tools">
   <Button id="flat" label={tr('Fustella interna','Inside dieline')} active={progress<.03} on={()=>animate(0)}/>
   <Scrub min={0} max={1} step={.001} value={progress} style={{'--pos':progress*100+'%'}} aria-label={tr('Monta la scatola','Assemble box')} aria-valuetext={Math.round(progress*100)+'%'} onValue={p=>{cancel();update(p)}}/>
   <Button id="cube" label={tr('Scatola montata','Assembled box')} active={progress>.97} on={()=>animate(1)}/>
  </div>
 </div>
}
