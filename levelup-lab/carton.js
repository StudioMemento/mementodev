// Two-piece carton in 3D space. Coordinates are in the same proportions as OFF.
const pi=Math.PI,s=Math.sin,c=Math.cos
function ramp(t,a=0,b=1){const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)}
export function fold(t=0,yaw=0,ordered=false){
 const lift=ramp(t,0,.68),close=ramp(t,.68,1),theta=pi/2*ramp(t,.05,.62)
 const spin=(-.03-lift*.49+close*.03)+yaw
 const tilt=.095+lift*.9+close*.055
 const faces=[]
 for(const lid of [false,true]){
  const w=lid?4.37:4.26,d=lid?2.73:2.63,h=lid?.362:1.52
  const x0=(lid?3.9:-2.75)*(1-lift)
  const alpha=lid?pi*(.82*ramp(t,.24,.68)+.18*close):0
  const z0=lid?3.62*ramp(t,.035,.43)-2.08*close:0
  const y0=lid?-1.35*lift*(1-close):0
  function P(x,y,z){
   const X=x0+x,Y=y0+c(alpha)*y-s(alpha)*z,Z=z0+s(alpha)*y+c(alpha)*z
   const v=X*s(spin)+Y*c(spin)
   return [X*c(spin)-Y*s(spin),v*c(tilt)-Z*s(tilt),v*s(tilt)+Z*c(tilt)]
  }
  function face(id,a,b,m,n,crease=[]){
   const p=[a,b,m,n]
   faces.push({key:faces.length,id,lid,p,depth:p.reduce((q,v)=>q+v[2],0)/4,crease})
  }
  const W=w/2,D=d/2,H=h*s(theta),r=h*c(theta)
  face('main',P(-W,-D,0),P(W,-D,0),P(W,D,0),P(-W,D,0),[0,1,2,3])
  for(const k of [-1,1]){
   const side=(a,b)=>P(k*(W+r*a),D*b,H*a)
   const end=(a,b)=>P(W*b,k*(D+r*a),H*a)
   face(k>0?'right':'label',side((1-k)/2,-1),side((1+k)/2,-1),side((1+k)/2,1),side((1-k)/2,1),[0,2])
   face(k>0?'front':'back',end((1-k)/2,-1),end((1-k)/2,1),end((1+k)/2,1),end((1+k)/2,-1))
   // Locking ears are children of the two side walls.
   const beta=pi/2*ramp(t,.075,.49),L=h*.62
   for(const j of [-1,1]){
    const ear=(a,b)=>P(k*(W+r*a-s(beta)*s(theta)*L*b),j*(D+c(beta)*L*b-.026*b),H*a+s(beta)*c(theta)*L*b)
    face('ear',ear(0,0),ear(1,0),ear(.94,1),ear(.06,1))
    faces[faces.length-1].flip=k*j<0
   }
  }
 }
 return ordered?faces:faces.sort((a,b)=>a.depth-b.depth)
}
