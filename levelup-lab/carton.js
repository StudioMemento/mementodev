// Hinge geometry of one straight-tuck-end blank. Coordinates are in cm.
// The back stays on the table at y=0. Its two side walls own the seam and the face.
// Both ends have two independent dust flaps, one end panel and a tuck tongue.
const W=8, D=4.8, H=13.8, lap=1.1, tongue=1.3, caliper=.045, dust=W*.46
const X=[1,0,0],Z=[0,0,1],Y=[0,1,0]
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)
const turn=(u,v,a)=>add(u.map(k=>k*Math.cos(a)),v,Math.sin(a))
const half=Math.PI*.5
const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const rect=[[0,0],[1,0],[1,1],[0,1]]
const tip=[[.01,0],[.99,0],[.986,.71],[.948,1],[.052,1],[.014,.71]]
const sidecut=[[.008,0],[.958,0],[.94,.76],[.8,1],[.084,1],[.01,.9]]
const seam=[[0,.019],[1,.066],[1,.934],[0,.981]]
export function fold(t){
 const panels=[]
 function addPanel(p,u,v,w,h,material,poly=rect,back=false,score=''){
  const points=poly.map(([x,y])=>add(add(p,u,x*w),v,y*h))
  panels.push({p,u,v,w,h,material,poly,points,back,score})
 }
 const left=half*ease(t,.02,.28),right=half*ease(t,.08,.34)
 const L=turn([-1,0,0],Y,left),R=turn(X,Y,right)
 const l=add([-W/2,0,-H/2],L,D-caliper),r=add([W/2,0,-H/2],R,D)
 const lid=turn(X,Y,right+half*ease(t,.3,.55))
 const glue=turn([-1,0,0],Y,left+half*ease(t,.19,.39))
 function side(s){
  const u=s===1?R:L
  const p=[s*W/2,0,-H/2]
  addPanel(p,u,Z,s===1?D:D-caliper,H,'side',rect,s===-1,'left')
  // Dust flaps belong to their side wall, including while that wall is moving.
  const inside=turn(Y,[-s,0,0],s===1?right:left)
  for(const end of [-1,1]){
   const h=half*ease(t,end<0?.53:.57,end<0?.704:.742)
   const z=turn([0,0,end],inside,h)
   addPanel([s*W/2,0,end*H/2],u,z,s===1?D:D-caliper,dust,'tab',sidecut,false,'top')
  }
 }
 function closeEnd(s,start){
  const k=ease(t,start,start+.176)
  const a=half*k
  // Guide the free end into the gap below the glue seam, without passing
  // through either dust flap. At full closure the return sits parallel to the face.
  const clearance=D-2*caliper
  const gap=clearance*(1-Math.sin(a))
  const guide=Math.PI-a-Math.asin(Math.min(1,gap/tongue))
  const b=half*ease(t,start-.048,start+.102)+(guide-half)*ease(k,.68,.81)
  const border=H/2+caliper
  // The return tucks between the printed face and the dust flaps.
  const cap=turn([0,0,s],Y,a),tail=turn([0,0,s],Y,a+b)
  const p=[-W/2,0,s*border],q=add(p,cap,D-2*caliper)
  addPanel(p,X,cap,W,D-2*caliper,'lid',rect,s<0,'top')
  addPanel(q,X,tail,W,tongue,'tab',tip,false,'top')
 }
 // The far end is occluded once vertical. The face hides both inserted tongues.
 closeEnd(-1,.68)
 addPanel([-W/2,0,-H/2-caliper],X,Z,W,H+2*caliper,'front')
 side(-1);addPanel(l,glue,Z,lap,H,'tab',seam,false,'left')
 side(1)
 closeEnd(1,.824)
 addPanel(r,lid,Z,W,H,'front',rect,false,'left')
 return panels
}

// Pause after gluing the sleeve. The neck enters the still-open end first.
export function assembly(t){
 // The flacon is fed in on the axis of the sleeve, starting outside the shot.
 const approach=31*(1-ease(t,.44,.51))**1.5,load=ease(t,.51,.66)
 return {phase:t<.46?t*.555/.46:t<.66?.555:.555+(t-.66)*.445/.34,
  z:13.6*(1-load)+approach,opacity:t>=.44?1:0}
}

// Lightweight fallback for browsers without WebGL2.
export function paintBox(canvas,texture,time,yaw=0,pitch=0,flip=false,bottle){
 const {phase:t,z,opacity}=assembly(time)
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d')
 if(!texture||!w||!h)return
 ctx.clearRect(0,0,w,h)
 const y=.051+.37*ease(t,.14,.975)+yaw,p=Math.min(1.48,Math.max(-1.48,.28+.38*ease(t,.03,.872)+pitch))
 const c=Math.cos(y),s=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p)
 const project=([x,y,z])=>[x*c-z*s,(z*c+x*s)*cp-y*sp]
 const panels=fold(t),cloud=panels.flatMap(f=>f.points.map(project))
 const lead=ease(time,.375,.445)*(1-ease(time,.66,.72))
 if(lead>0)for(const x of [-3.85,3.85])cloud.push(project([x,2.35,6.6+lead*(Math.min(z,13.6)-.1)]))
 const lo=[0,1].map(i=>Math.min(...cloud.map(p=>p[i]))),hi=[0,1].map(i=>Math.max(...cloud.map(p=>p[i])))
 const scale=Math.min(w*.90/(hi[0]-lo[0]),h*.88/(hi[1]-lo[1]))
 const mx=w*.5-(hi[0]+lo[0])*scale*.5,my=h*.5-(hi[1]+lo[1])*scale*.5
 function pt(q){const a=project(q);return [a[0]*scale+mx,a[1]*scale+my]}
 // Shadows are projected to the same contact plane as the hinged blank.
 ctx.save();ctx.fillStyle='#0009';ctx.shadowBlur=Math.max(3,scale*.38);ctx.shadowColor='#000d'
 ctx.beginPath()
 for(const {points} of panels){
  const area=points.map(([x,y,z])=>pt([x+.24*y,0,z+.19*y]))
  area.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath()
 }
 ctx.fill();ctx.restore()
 for(const f of panels){
  if(f===panels[12]&&bottle&&opacity&&z>.39){
   // The front panel occludes the bottle as the latter enters the sleeve.
   const [cx,cy]=pt([0,2.35,z])
   ctx.save();ctx.transform(c*scale,s*cp*scale,-s*scale,c*cp*scale,cx,cy)
   ctx.drawImage(bottle,252,44,142,242,-3.81,-6.5,7.62,13)
   ctx.restore()
  }
  const {p,u,v,w:width,h:height,poly,material}=f
  const [a,b]=pt(p),[dx,dy]=project(u),[ex,ey]=project(v),det=dx*ey-dy*ex
  if(Math.abs(det)<.001)continue
  const U=scale*width,V=scale*height
  ctx.save();ctx.transform(dx,dy,ex,ey,a,b)
  ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x*U,y*V):ctx.moveTo(x*U,y*V));ctx.closePath()
  ctx.save();ctx.clip()
  if(det<0){ctx.translate(U,0);ctx.scale(-1,1)}
  if(f.back&&material==='lid'){ctx.translate(U,V);ctx.scale(-1,-1)}
  const surface=flip?(t<.45?'inside':material==='front'?'back':material):material
  ctx.drawImage(texture[surface],0,0,U,V)
  const gradient=ctx.createLinearGradient(0,0,U,V)
  gradient.addColorStop(0,'rgba(255,235,184,'+(.065*Math.abs(det))+')')
  gradient.addColorStop(1,'rgba(0,0,0,'+(.06+.41*(1-Math.abs(det)))+')')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,U,V)
  ctx.restore()
  ctx.lineWidth=Math.max(.85,scale*.029);ctx.strokeStyle='rgba(236,209,152,.56)';ctx.stroke()
  if(f.score&&t<.96){
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(f.score==='left'?0:U,f.score==='left'?V:0)
   ctx.lineWidth=Math.max(1.25,scale*.038);ctx.setLineDash([.11*scale,.09*scale]);ctx.strokeStyle='#ffdea7';ctx.stroke()
  }
  ctx.restore()
 }
}
