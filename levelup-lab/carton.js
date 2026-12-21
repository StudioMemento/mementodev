// One sheet. x is across the lid, y is along the blank, z is board height.
// All angles are absolute in the blank's frame. Only hinges rotate.
const pi=Math.PI,s=Math.sin,c=Math.cos
// A double side wall forms the collar for the two front locking ears.
// Coordinates refer to the unprinted face. The stock grows outwards by .016.
const W=2.53,D=1.2,H=1.56,S=H-.030,bridge=.118,inner=S-.022
const front=W-.069,cap=W-bridge-.035,lip=W-.033,length=2*D+.032,apron=H-.047
const span=2*(W+S+bridge+inner)
// A sphere around the hinge centre is invariant under yaw and pitch.
// Project its silhouette once for each fold. A wider gate adds side room
// without making camera distance depend on the corner nearest the lens.
export function viewWidth(canvas,t,faces,distance=0){
 const width=canvas.clientWidth,height=Math.max(1,canvas.clientHeight)
 const column=canvas.parentElement?.clientWidth||width
 const field=span*1.052-4.45*ramp(t,.27,.65)-.64*ramp(t,.76,1)
 let r2=0
 for(const face of faces)for(const [x,y,z] of face.p)r2=Math.max(r2,x*x+y*y+z*z)
 const radius=Math.sqrt(r2/(distance?1-r2/(distance*distance):1))
 return Math.max(field*width/column,2.045*radius*Math.max(1,width/height))
}
function ramp(t,a=0,b=1){const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)}
export function fold(t=0,yaw=0,ordered=false,pitch=0){
 const turn=(a,b)=>pi/2*ramp(t,a,b)
 const end=turn(.025,.206),tab=turn(.206,.333),side=turn(.333,.48)
 const roll=side+turn(.48,.558),tuck=roll+turn(.558,.65)
 // Tuck both dust flaps into the cavity. Fold both locking tabs *before*
 // the apron swings over the front edge, then slide them between the layers.
 const lid=end+turn(.724,.881),wing=turn(.65,.724)
 const lock=lid+turn(.882,1),tongue=turn(.711,.844)
 // Track the hinge and ease over the rim. Maintain a constant camera distance.
 const lift=ramp(t,.025,.245),seal=ramp(t,.72,.90)
 const spin=-.43*ramp(t,.045,.36)-.145*ramp(t,.62,.94)
 const tilt=pi-.68*ramp(t,.50,.65)*(1-ramp(t,.72,.865))-1.95*ramp(t,.04,.47)-.34*ramp(t,.48,.76)+.13*ramp(t,.78,1)
 const cy=-(D+(apron+.032)/2)*(1-lift)-.52*lift*(1-ramp(t,.33,.60))
 const cz=lift*(1.74-1.23*seal)-.23*ramp(t,.74,.80)*(1-ramp(t,.80,.88))
 // Keep the clean screen-space flip on a flat sheet. Once the box is
 // standing, orbit about its own vertical, then apply the camera pitch.
 // The base centre stays on the axis even with the lid fully extended.
 const incline=Math.max(0,pi/2-tilt)
 const ct=c(tilt+incline),st=s(tilt+incline),cs=c(spin),ss=s(spin)
 const u=c(yaw),v0=s(yaw),p0=c(pitch-incline),p1=s(pitch-incline)
 function P([x,y,z]){
  const v=x*ss+(y-cy)*cs
  if(ordered==='local')return [x,y,z]
  const X=x*cs-(y-cy)*ss,Y=v*ct-(z-cz)*st,Z=v*st+(z-cz)*ct
  const depth=Z*u-X*v0
  return [X*u+Z*v0,Y*p0-depth*p1,Y*p1+depth*p0]
 }
 const faces=[]
 function add(id,parent,points,crease=[],top=false){
  const key=faces.length,p=points.map(P)
  faces.push({key,id,lid:top,parent,p,depth:p.reduce((q,v)=>q+v[2],0)/4,crease})
  return key
 }
 // The first and last point of every side piece lie on the parent hinge.
 function wingPanel(id,parent,fn,k,b0,b1,r,trim=0,crease=[],top=false){
  const pts=[fn(0,b0),fn(r,b0+trim),fn(r,b1-trim),fn(0,b1)]
  return add(id,parent,k>0?pts:pts.reverse(),crease,top)
 }
 const base=add('main',null,[[-W,-D,0],[W,-D,0],[W,D,0],[-W,D,0]],[0,1,2,3])
 let back
 for(const j of [-1,1]){
  const A=(x,r)=>[x,j*(D+r*c(end)),r*s(end)]
  const wall=add(j===1?'front':'back',base,[A(-front*j,0),A(front*j,0),A(front*j,H),A(-front*j,H)],[1,3,...(j===-1?[2]:[])])
  if(j===-1)back=wall
  for(const k of [-1,1]){
   const flap=(r,u)=>[k*(front+r*c(tab)),j*(D+u*c(end)-r*s(end)*s(tab)),u*s(end)+r*c(end)*s(tab)]
   const pts=[flap(0,.045),flap(1.05,.095),flap(1.05,H-.108),flap(0,H-.074)]
   if(j*k<0)pts.reverse()
   add('ear',wall,pts)
  }
 }
 for(const k of [-1,1]){
  const outer=(r,y)=>[k*(W+r*c(side)),y,r*s(side)]
  const ridge=(r,y)=>[k*(W+S*c(side)+r*c(roll)),y,S*s(side)+r*s(roll)]
  const tuckIn=(r,y)=>[k*(W+S*c(side)+bridge*c(roll)+r*c(tuck)),y,S*s(side)+bridge*s(roll)+r*s(tuck)]
  const edge=wingPanel(k<0?'label':'right',base,outer,k,-D+.015,D-.015,S,0,[1])
  const lipEdge=wingPanel('ridge',edge,ridge,k,-D+.015,D-.015,bridge,0,[1])
  wingPanel('return',lipEdge,tuckIn,k,-D+.015,D-.015,inner,.032)
 }
 const L=(x,r)=>[x,-D-H*c(end)-r*c(lid),H*s(end)+r*s(lid)]
 const top=add('main',back,[L(-cap,length),L(cap,length),L(cap,0),L(-cap,0)],[0,1,3],true)
 function extension(k,r,u,x,y,z,angle,theta){
  return [k*(x+r*c(theta)),y-u*c(angle)+r*s(theta)*s(angle),z+u*s(angle)+r*s(theta)*c(angle)]
 }
 for(const k of [-1,1]){
  const flap=(r,u)=>extension(k,r,u,...L(cap,0),lid,wing)
  // Relief at the leading corner clears the front panel through the entire arc.
  const pts=[flap(0,2*D-.045),flap(.9,2*D-.244),flap(.9,.134),flap(0,.045)]
  add('dust',top,k>0?pts:pts.reverse(),[],true)
 }
 const [,y,z]=L(lip,length)
 const T=(x,u)=>[x,y-u*c(lock),z+u*s(lock)]
 const clasp=add('lock',top,[T(-lip,apron),T(lip,apron),T(lip,0),T(-lip,0)],[1,3],true)
 for(const k of [-1,1]){
  const flap=(r,v)=>extension(k,r,-v,lip,y,z,lock,tongue)
  wingPanel('tongue',clasp,flap,k,-apron+.058,-.12,.59,.152,[],true)
 }
 return ordered?faces:faces.sort((a,b)=>a.depth-b.depth)
}

// Hold the actual hinges at the open-box pose while the insert seats,
// followed by the shoe. Both the depth renderer and Canvas use this clock.
export const openPose=.745
export function assembly(p){
 const tray=ramp(p,.416,.546),item=ramp(p,.554,.703)
 const latch=ramp(p,.691,.747)
 return {
  fold:p<=.416?p/.416*.65:p<.75?.65:.65+.35*((p-.75)/.25),
  trayAlpha:tray,trayZ:.035,
  shoeAlpha:item,shoeZ:.089+.18*(1-item),
  latch,shine:ramp(p,.666,.723)*(1-ramp(p,.73,.789))
 }
}
// Offset of the foam cut from the measured side profile of OFF.
const profile=[
 [-1.97,-.66],[-1.95,.36],[-1.84,.56],[-1.55,.61],[-1.22,.39],[-1.06,.39],
 [-.91,.86],[-.75,.98],[-.51,.99],[-.23,.87],[.29,.53],[.86,.24],
 [1.35,.04],[1.77,-.15],[1.96,-.3],[1.96,-.61],[1.72,-.8],[1.18,-.9],
 [.23,-.976],[-1.71,-.953],[-1.94,-.86]
]
export const trayX=2.255,trayY=1.122
// Both parts use the same local datum. Rotate the shorter toe into the
// opposite shoe's arch, and mirror thickness to get the opposite foot.
export const pairRatio=.738,itemTurn=13*pi/180,itemScale=.95*pairRatio
export const pair=[1,-1].map(sign=>{
 const x=-.6*sign,y=-.32*sign
 const socket=profile.map(([u,v])=>[x+sign*pairRatio*u,y+sign*pairRatio*v])
 return {sign,x,y,socket}
})
export const trayHeight=.39
