// Plan coordinates are X,Z, elevation is Y. The knots describe connected
// districts, not the spacing or timing of the vehicles.
const TAU=Math.PI*2;
export const mod=(v,n)=>v-n*Math.floor(v/n);
export function randomFrom(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export const col=k=>[(128*k+38)/2048,2008/2048,(128*k+91)/2048,2030/2048];
export function path(knots,maxStep=.4){
  const n=knots.length, samples=[];
  let total=0,last;
  function sample(i,t){
    const p0=knots[mod(i-1,n)],p1=knots[i%n],p2=knots[(i+1)%n],p3=knots[(i+2)%n];
    const v=p1.map((b,k)=>{
      const a=p0[k],c=p2[k],d=p3[k];
      return b+t*.5*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)));
    });
    if(last)total+=Math.hypot(v[0]-last[0],v[1]-last[1]);
    samples.push([total,...v]);last=v;
  }
  for(let i=0;i<n;i++)for(let j=0;j<64;j++)sample(i,j/64);
  sample(0,0);
  // Resample by ground distance, with one shared vertex pair at the seam.
  const count=Math.ceil(total/maxStep),step=total/count,points=[];
  for(let i=0,j=1;i<count;i++){
    const s=i*step;
    while(samples[j][0]<s)j++;
    const [s0,x,z,y]=samples[j-1],[s1,u,v,h]=samples[j],f=(s-s0)/(s1-s0);
    points.push({x:x+(u-x)*f,z:z+(v-z)*f,y:y+(h-y)*f});
  }
  points.forEach((p,i)=>{
    const a=points[mod(i-1,count)],b=points[(i+1)%count],dx=b.x-a.x,dz=b.z-a.z;
    const length=Math.hypot(dx,dz);
    p.tx=dx/length;p.tz=dz/length;
  });
  function at(distance,offset=0,direction=1){
    const u=mod(distance,total)/step,i=Math.min(count-1,Math.floor(u)),f=u-i;
    const p=points[i],q=points[(i+1)%count];
    const ax=p.x-p.tz*offset,az=p.z+p.tx*offset;
    const dx=q.x-q.tz*offset-ax,dz=q.z+q.tx*offset-az;
    const tx=p.tx+(q.tx-p.tx)*f,tz=p.tz+(q.tz-p.tz)*f;
    return [ax+f*dx,p.y+f*(q.y-p.y),az+f*dz,Math.atan2(tz*direction,tx*direction),
      Math.atan2((q.y-p.y)*direction,Math.hypot(dx,dz))];
  }
  return {points,step,total,at};
}

const road=(width,knots,speed,density)=>({...path(knots),half:width/2,speed,density});
export const roads=[
  road(.81,[
    [-13.4,1,-1.69],[-10,1.94,-1.97],[-6.3,1.76,-1.91],[-3.4,3.54,-1.87],
    [-.3,4.35,-1.7],[3.5,3.25,-1.63],[7,2.77,-1.69],[12,3.25,-1.73],
    [16,-.6,-1.82],[15.4,-5.7,-1.69],[13.6,-11,-1.57],[5,-14.5,-1.95],
    [-3,-13.7,-2.1],[-9,-15.1,-1.91],[-14,-11,-1.72],[-17,-4,-1.67]
  ],[1.82,1.14],[2.43,2.91]),
  road(.675,[
    [1.32,12.4,-.54],[.74,7.88,-.54],[2.8,5.25,-.41],[4.62,1.76,-.38],
    [4.53,-2.15,-.29],[3.42,-5.33,-.14],[.28,-7.65,-.08],[-3.66,-7.14,-.28],
    [-7.3,-7.69,-.51],[-10.34,-10.1,-.38],[-10.54,-15.8,-.25],[-3,-20,-.26],
    [9,-20.4,-.32],[16.8,-16.3,-.48],[20.6,-8,-.45],[19,4.4,-.44],[12.1,10.6,-.38],[5.3,14.4,-.44]
  ],[2.32,1.73],[3.04,3.61]),
  road(.61,[
    [-4.62,6.6,-.63],[-4.37,3.12,-.61],[-5.58,-.5,-.4],[-7.88,-3.1,-.37],
    [-12,-3.4,-.34],[-15,-6.8,-.52],[-20.8,-7.08,-.42],[-24.4,-1.2,-.54],
    [-22,8,-.44],[-15.04,11.7,-.58],[-9.82,12.74,-.54],[-5.46,10.7,-.46]
  ],[1.07,1.69],[3.38,2.84])
];
// Conservative clearance for the entire strip between samples. Include
// the sill and its rails, half a sample interval and the deck underside.
function hits(r,[x,z,w,d,top=Infinity],margin){
  const reach=r.half+margin+r.step*.51;
  for(const p of r.points){
    if(p.y-.255>top)continue;
    const a=Math.max(0,Math.abs(p.x-x)-w),b=Math.max(0,Math.abs(p.z-z)-d);
    if(a*a+b*b<=reach*reach)return true;
  }
  return false;
}
export function clearRoads(lot,margin=.09){
  return roads.every(r=>!hits(r,lot,margin));
}
export function viaducts(o,lots){
  const piers=[];
  for(const [id,r] of roads.entries()){
    const {points,half:h}=r;
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length];
      const v=(p,d,y)=>[p.x-p.tz*d,p.y+y,p.z+p.tx*d];
      const strip=(u,l,w,k,c)=>o.quad(v(p,u,l),v(q,u,l),v(q,w,k),v(p,w,k),col(c));
      strip(-h,0,h,0,0);
      strip(-h,-.114,h,-.114,1);
      strip(-.009,.005,.009,.005,id===1?7:15);
      for(const s of [-1,1]){
        const edge=h*s,kerb=(h-.031)*s;
        strip(edge,-.114,edge,.054,9);
        strip(kerb,.054,kerb,0,1);
        strip(kerb,.055,edge,.055,id===1?15:10);
        strip(edge*1.004,-.084,edge*1.004,-.108,i%6===0?1:id===2?15:7);
        if(i%3!==2)strip((h-.068)*s,.007,(h-.081)*s,.007,15);
        if(i%7===0){
          const [x,y,z]=v(p,edge,.084);
          o.box(x,y,z,.063,.071,.061,4,4,id===1?12:6);
        }
      }
      if(i%6===1){
        const [x,y,z]=v(p,h*(i%12===1?-1:1),0);
        o.box(x,y+.259,z,.016,.27,.016,10,9,10);
        o.box(x,y+.274,z,.058,.031,.058,6,6,4);
      }
      // No pillars through a lower carriageway or the preserved roof set.
      if(i%8===0 && roads.every(other=>other===r||!hits(other,[p.x,p.z,.23,.23],.04)) &&
        !lots.some(([x,z,w,d])=>Math.abs(p.x-x)<w+.26&&Math.abs(p.z-z)<d+.26)){
        o.box(p.x,p.y-.102,p.z,.169,13,.182,9,1,1);
        o.box(p.x,p.y-.109,p.z,.351,.13,.351,1,9,1);
        o.box(p.x,p.y-.23,p.z,.231,.038,.231,id===1?15:7,9,1);
        piers.push([p.x,p.z,.22,.22]);
      }
      if(i%16===15)o.chunk();
    }
    o.chunk();
  }
  return piers;
}

// Length, width, body height, glass height, roof, overhang, tail.
// Vehicle units are scaled up for the closest expressway.
const designs=[
  [.51,.206,.083,.061,.46,.29,.12], // low coupé
  [.58,.22,.102,.069,.52,.24,.14],  // sedan
  [.52,.207,.113,.09,.63,.24,.05],  // hatchback
  [.71,.225,.113,.105,.76,.14,.035],// delivery van
  [.93,.247,.155,.132,.88,.054,.03],// electric bus
  [.31,.084,.085,.109,.37,.31,.23], // bike
  [.79,.24,.095,.173,.56,.14,.02]   // freight
];
export function trafficPlan(){
  const rand=randomFrom(520422),plan=[];
  for(const [road,r] of roads.entries())for(const dir of [-1,1]){
    const lane=dir===1?0:1,scale=[.79,.68,.59][road],cars=[];
    const speed=r.speed[lane],phase=rand()*TAU;
    let length=0;
    for(let i=0;i<Math.floor(r.total/r.density[lane]);i++){
      const type=[0,0,1,1,1,2,2,3,4,5,5,6][Math.floor(rand()*12)];
      const size=scale*(.92+rand()*.16);
      const [l,b,h,g,roof,nose,tail]=designs[type];
      const car={type,road,dir,size,l:l*size,b:b*size,h:h*size,g:g*size,roof,nose,tail,
        colour:[3,8,9,10,11,15,7,0,1][Math.floor(rand()*9)],offset:(.47+rand()*.075)*r.half*dir};
      // Long clear stretches alternate with small groups. Reserve the full
      // car length even in the most compressed phase of the traffic waves.
      car.extra=.09+rand()**3.25*3.1+(i%7===0?.85:0);
      length+=car.l*1.72+.29;
      cars.push(car);
    }
    const free=(r.total-length)/cars.reduce((s,c)=>s+c.extra,0);
    let s=rand()*r.total;
    const freq=(road===1?3:2)*TAU/r.total;
    for(const c of cars){
      const start=s+c.l*.86;
      s+=c.l*1.72+.29+c.extra*free;
      // The derivative w.r.t. start is >= .76, preserving order at the seam.
      c.distance=t=>{
        const q=start+speed*t;
        return dir*(q+.16*Math.sin(freq*q+.19*t+phase)/freq+
          .08*Math.sin(3*freq*q-.31*t-phase)/(3*freq)+.38*Math.sin(.53*t+phase));
      };
      c.motion=t=>r.at(c.distance(t),c.offset,dir);
      plan.push(c);
    }
  }
  return plan;
}

export function vehicles(a,part){
  for(const car of trafficPlan()){
    const {type,l,b,h,g,roof,nose,tail,colour}=car;
    const L=l/2,W=b/2;
    const panel=(p,q,r,s,c)=>a.quad(p,q,r,s,col(c));
    function body(x1,x2,y,w,x3,x4,top,w1,c,side,cap){
      panel([x3,top,-w1],[x4,top,-w1],[x4,top,w1],[x3,top,w1],cap);
      for(const d of [-1,1]){
        panel([x3,top,w1*d],[x4,top,w1*d],[x2,y,w*d],[x1,y,w*d],side);
        const u=d===1?x4:x3,v=d===1?x2:x1;
        panel([u,top,-w1],[u,top,w1],[v,y,w],[v,y,-w],c);
      }
    }
    body(-L,L,.019,W*.9,-.94*L,.995*L,h,W,colour,colour,colour);
    const rear=-L+tail*l,front=rear+roof*l;
    if(type===6){
      a.box(-.188*l,h+g,0,l*.61,g,b,9,10,15);
      a.box(.317*l,h+g*.86,0,l*.286,g*.88,b*.93,3,1,7);
    }else{
      body(rear-.026*l,L-nose*l+.066*l,h,W*.97,rear+.03*l,front-.021*l,h+g,W*.795,3,type===3?colour:1,type===5?9:colour);
    }
    if(type===4){
      for(let j=0;j<7;j++)a.box((j-3)*l*.115,h+g*.71,0,.012,g*.67,b*.947,7,7,9);
      a.box(0,h+g+.016,0,l*.48,.017,b*.55,9,1,10);
    }else if(type===5)a.box(0,h+g+.03,0,b*.87,.061,b*.85,10,7,11);
    for(const d of [-1,1]){
      const z=W*d*.697;
      a.box(L,h*.846,z,.02,h*.32,b*.255,12,12,6);
      a.box(-L,h*.873,z,.02,h*.376,b*.261,13,13,13);
      panel([L,.012,z-.012],[L+.21,.012,z-.032],[L+.21,.012,z+.032],[L,.012,z+.012],15);
      if(type!==5){
        for(const x of [-.32,.305])panel([x*l-.045,h*.53,W*d],[x*l+.045,h*.53,W*d],
          [x*l+.045,.005,W*d],[x*l-.045,.005,W*d],0);
      }
    }
    part(car.motion,1,{length:L,height:h*.82,glow:type===5?.18:type>2?.318:.263});
  }
}
