// One sheet. x is across the lid, y is along the blank, z is board height.
// All angles are absolute in the blank's frame. Only hinges rotate.
const pi=Math.PI,s=Math.sin,c=Math.cos
const W=2.53,D=1.2,H=1.02,S=H-.038,bridge=.112,inner=S-.035
const front=W-.055,cap=W+.046,lip=W+.102,length=2*D+.085,apron=.79
const span=2*(W+S+bridge+inner)
export const viewWidth=canvas=>span*canvas.clientWidth/Math.max(1,canvas.closest('.lu-stage')?.clientWidth||canvas.clientWidth)
function ramp(t,a=0,b=1){const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)}
export function fold(t=0,yaw=0,ordered=false,pitch=0){
 const turn=(a,b)=>pi/2*ramp(t,a,b)
 const end=turn(.025,.206),tab=turn(.206,.333),side=turn(.333,.48)
 const roll=side+turn(.48,.558),tuck=roll+turn(.558,.65)
 const lid=end+turn(.655,.931),wing=turn(.515,.65)
 const lock=lid+turn(.931,.98),tongue=turn(.98,1)
 // Track the hinge and ease over the rim. Keep the orthographic lens fixed.
 const lift=ramp(t,.025,.245),seal=ramp(t,.65,.95)
 const spin=yaw-.43*ramp(t,.045,.36)-.145*ramp(t,.62,.94)
 const tilt=pi+pitch-1.95*ramp(t,.04,.47)-.34*ramp(t,.48,.76)+.15*ramp(t,.78,1)
 const cy=-(D+(apron+.085)/2)*(1-lift)-.52*lift*(1-seal)
 const cz=lift*(1.74-1.23*seal)
 function P([x,y,z]){
  const v=x*s(spin)+(y-cy)*c(spin)
  return [x*c(spin)-(y-cy)*s(spin),v*c(tilt)-(z-cz)*s(tilt),v*s(tilt)+(z-cz)*c(tilt)]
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
   const pts=[flap(0,.045),flap(.76,.12),flap(.76,H-.145),flap(0,H-.075)]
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
  wingPanel('ear',top,(r,v)=>flap(r,-v),k,-length+.105,-.095,.736,.178,[],true)
 }
 const [,y,z]=L(lip,length)
 const T=(x,u)=>[x,y-u*c(lock),z+u*s(lock)]
 const clasp=add('lock',top,[T(-lip,apron),T(lip,apron),T(lip,0),T(-lip,0)],[1,3],true)
 for(const k of [-1,1]){
  const flap=(r,v)=>extension(k,r,-v,lip,y,z,lock,tongue)
  wingPanel('ear',clasp,flap,k,-apron+.028,-.045,.58,.119,[],true)
 }
 return ordered?faces:faces.sort((a,b)=>a.depth-b.depth)
}
