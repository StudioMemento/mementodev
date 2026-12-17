// Two independent blanks. Side walls rise first, locking flaps swing in,
// end walls close against them. Turn the lid only above the clearance plane.
const pi=Math.PI,s=Math.sin,c=Math.cos
function ramp(t,a=0,b=1){const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)}
export function fold(t=0,yaw=0,ordered=false,pitch=0){
 const rise=ramp(t,.04,.45),close=ramp(t,.815,1)
 const side=pi/2*ramp(t,.025,.225),tab=pi/2*ramp(t,.225,.38),end=pi/2*ramp(t,.38,.55)
 const center=ramp(t,.48,.815),spin=-.03-.47*ramp(t,.02,.84)+yaw
 const tilt=pitch+.095+.955*ramp(t,.06,.93)
 const faces=[]
 for(const lid of [false,true]){
  const w=lid?4.405:4.26,d=lid?2.795:2.63,h=lid?.362:1.52
  const x0=(lid?3.9:-2.75)*(1-center)
  const alpha=lid?pi*ramp(t,.51,.81):0
  const z0=lid?3.66*rise-(3.66-1.534)*close:0
  const y0=lid?-.32*rise*(1-center):0
  function P(x,y,z){
   const X=x0+x,Y=y0+c(alpha)*y-s(alpha)*z,Z=z0+s(alpha)*y+c(alpha)*z
   const v=X*s(spin)+Y*c(spin)
   return [X*c(spin)-Y*s(spin),v*c(tilt)-Z*s(tilt),v*s(tilt)+Z*c(tilt)]
  }
  function face(id,a,b,m,n,crease=[]){
   const p=[a,b,m,n]
   faces.push({key:faces.length,id,lid,p,depth:p.reduce((q,v)=>q+v[2],0)/4,crease})
  }
  const W=w/2,D=d/2
  face('main',P(-W,-D,0),P(W,-D,0),P(W,D,0),P(-W,D,0),[0,1,2,3])
  for(const k of [-1,1]){
   const wall=(a,b)=>P(k*(W+h*c(side)*a),D*b,h*s(side)*a)
   const flap=(a,b)=>P(W*b,k*(D+h*c(end)*a),h*s(end)*a)
   face(k>0?'right':'label',wall((1-k)/2,-1),wall((1+k)/2,-1),wall((1+k)/2,1),wall((1-k)/2,1),[0,2])
   face(k>0?'front':'back',flap((1-k)/2,-1),flap((1-k)/2,1),flap((1+k)/2,1),flap((1+k)/2,-1))
   // The hinge sits on the rim. Extrude tabs inward so the end panel can close against them.
   for(const j of [-1,1]){
    const L=h*.60
    const ear=(a,b)=>P(k*(W+h*c(side)*a-s(tab)*s(side)*L*b),j*(D+c(tab)*L*b),h*s(side)*a+s(tab)*c(side)*L*b)
    face('ear',ear(.052,0),ear(.95,0),ear(.87,1),ear(.13,1))
    faces[faces.length-1].flip=k*j>0
   }
  }
 }
 return ordered?faces:faces.sort((a,b)=>a.depth-b.depth)
}
