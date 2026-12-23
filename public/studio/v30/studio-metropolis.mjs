// Geometry in the original Y-up city space. Both rasterizers see the same
// occluders. All dimensions below are metres, times in seconds.
const TAU=Math.PI*2;
const col=k=>[(128*k+38)/2048,2008/2048,(128*k+91)/2048,2030/2048];
const coal=0, steel=10, glass=3, cold=12, ember=14, amber=5, ivory=6, red=13;
const mod=(v,n)=>v-n*Math.floor(v/n);


function skyline(o,windowTile,caps) {
  // A pair of forked concrete shafts and an exposed service core. The two
  // fins are intentionally asymmetric, so even the side view has a silhouette.
  function spire(x,top,z,w,depth,key) {
    const cap=caps[key%16],foot=-18;
    o.box(x,top-.62,z,w*.92,top-foot,depth*.94,coal,3,cap);
    const split=key%2?1:-1;
    for(const dir of [-1,1]){
      const high=top+(split===dir?.3:-.46);
      const cx=x+w*dir*.29,cz=z+depth*dir*.075;
      o.box(cx,high,cz,w*.41,high-foot,depth,9,coal,cap);
      for(let j=0;j<5;j++){
        const level=high-.23-j*2.52;
        if(level<-8)break;
        const id=(key+j*2)%24;
        o.face(cx,level-1.22,cz+depth*.5+.002,w*.35,2.4,0,windowTile(id,.02,.91,j%2));
        if(dir>0)o.face(cx+w*.205+.002,level-1.22,cz,depth*.89,2.4,1,windowTile(id+1,.05,.91));
        o.box(cx,level,cz,w*.438,.082,depth+.045,steel,coal,9);
        if(j===0||j===2)o.box(cx,level-.052,cz,w*.413,.021,depth+.024,key%3?amber:cold,7,9);
      }
      o.box(cx,high+.11,cz,w*.32,.19,depth*.79,1,0,cap);
      o.box(cx-w*.178*dir,high-.03,cz+depth*.5+.04,.063,high+9,.09,coal,steel,9);
      o.box(cx-w*.178*dir,high-.15,cz+depth*.5+.09,.018,high+5,.023,cold,1,cold);
      const mast=.54+(key%3)*.35;
      o.box(cx,high+mast,cz,.035,mast,.035,3,9,steel);
      o.box(cx,high+mast,cz,.059,.079,.059,red,red,red);
    }
    const front=z+depth*.535;
    for(let j=0;j<3;j++){
      o.box(x+(j-1)*w*.038,top-.7-j*.42,front,.018,top+7,.026,j===1?amber:7,9,4);
    }
    for(let j=0;j<6;j++){
      const y=top-.94-j*1.83;
      o.box(x,y,z,w*1.057,.132,depth*1.217,coal,9,cap);
      o.box(x,y-.07,z,w*1.061,.035,depth*1.221,j%3===0?7:1,1,1);
      o.box(x+.46*w,y-.08,z+.614*depth,.095,.044,.032,ember,4,5);
    }
    o.chunk();
  }
  for(const tower of [
    [-9.7,1.58,-2.83,1.98,1.58,4], [1.32,2.3,-10.7,2.15,1.75,8],
    [-10.84,4.24,2.43,1.82,1.55,0], [5.66,5.08,-10.1,2.04,1.61,14],
    [-15.35,6.2,-4.85,3.04,2.08,18],[-6.3,4.6,-16.3,2.88,2.36,6],
    [-15.84,5.21,6.74,2.1,2.7,8],[9.63,6.25,-14.5,2.68,2.11,12],
    [-23.8,7.03,-12.1,4.05,2.45,22],[-13.55,8.52,-29.3,3.63,2.64,2],
    [-35.6,12.41,-6.8,4.34,2.62,16],[-6.92,12.2,-34.2,4.3,2.09,12]
  ])spire(...tower);
}
// The elevated roads lie on separate levels. Cars enter through the fog at
// the far ends of each run, never jumping from one carriageway to the other.
const routes=[
  [0,4.48,-1.91,-18,17], [1,-3.96,-1.16,-21,16],
  [0,-7.12,-.98,-24,18], [1,5.71,-2.28,-18,16]
];
function viaducts(o) {
  for(const [turn,z,y,start,end] of routes){
    const beam=(x,h,d,l,b,w,f,t=f,cap=f)=>turn?
      o.box(z+d,y+h,x,w,b,l,t,f,cap):o.box(x,y+h,z+d,l,b,w,f,t,cap);
    for(let x=start;x<end;x+=2){
      const len=Math.min(2,end-x),mid=x+len/2;
      beam(mid,0,0,len,.15,.61,9,1,coal);
      beam(mid,.018,0,len,.021,.014,steel,1,7);
      for(const d of [-1,1]){
        beam(mid,.049,.304*d,len,.082,.026,steel,coal,15);
        beam(mid,-.055,.307*d,len-.04,.018,.029,d<0?7:4,9,d<0?7:4);
        for(let i=0;i<4;i++)beam(x+(i+.5)*len/4,.005,.258*d,len*.135,.005,.016,1,1,7);
      }
      beam(mid,-.12,0,.108,10,.23,1,0,9);
      beam(mid,-.1,0,.32,.11,.58,9,steel,9);
      beam(mid,.176,-.29,.013,.18,.013,1,1,1);
      beam(mid,.184,-.255,.03,.021,.094,6,6,6);
      if((x-start)%8===0)o.chunk();
    }
    o.chunk();
  }
}
function ring(batch,x,y,z,r,thickness,colour,count=32,arc=1,angle=0) {
  const panel=col(colour);
  function point(i,radius){
    const a=angle+i*arc*TAU/count;
    return [x+radius*Math.cos(a),y,z+radius*Math.sin(a)];
  }
  for(let k=0;k<count;k++)batch.quad(point(k,r),point(k+1,r),point(k+1,r-thickness),point(k,r-thickness),panel);
}
const pads=[[-2.65,-2.456,7.74],[7.6,-2.795,-.54],[-5.15,-3.12,-6.28]];
function ports(o) {
  for(const [x,y,z] of pads){
    o.box(x,y+.073,z,1.04,.15,1.04,1,9,2);
    o.box(x,y+.09,z,.92,.05,.92,9,9,0);
    ring(o,x,y+.095,z,.436,.016,cold);
    ring(o,x,y+.096,z,.365,.012,7);
    for(let i=0;i<12;i++){
      const a=i/12*TAU;
      o.box(x+.477*Math.cos(a),y+.123,z+.477*Math.sin(a),.045,.038,.045,4,7,amber);
    }
    o.chunk();
  }
}
export function buildDistrict(o,windows,caps) {
  skyline(o,windows,caps);viaducts(o);ports(o);
}

// Append rigid parts to the existing transit batch. Each part is modelled
// once in local space, with one transform per part and no objects per vertex.
export function makeTransit(a) {
  const parts=[];
  let start=a.size();
  function part(motion,lights) {
    const end=a.size();
    parts.push({start,end,motion,lights});start=end;
  }
  function car(turn,centre,y,start,end,side,i,count,road) {
    const length=.248+(i%3)*.035;
    a.box(0,.073,0,length,.056,.12,i%3?steel:9,coal,i%2?9:11);
    a.box(-.021,.106,0,length*.55,.043,.105,3,3,11);
    a.box(-.026,.108,0,length*.33,.017,.108,1,1,11);
    for(const d of [-1,1]){
      a.box(length*.5,.068,d*.04,.035,.038,.045,cold,cold,ivory);
      a.box(-length*.5,.068,d*.041,.029,.035,.038,red,red,red);
      // Narrow wet-road reflections travel with each headlight.
      a.quad([length*.5,.009,.038*d+.012],[length*.5+.27,.009,.05*d+.026],
        [length*.5+.27,.009,.05*d-.026],[length*.5,.009,.038*d-.012],col(15));
    }
    const distance=end-start,spacing=distance/count;
    const shift=(i+.28*Math.sin(i*12.7+side)+road*.31)*spacing;
    const speed=(road%2?1.09:1.41)+(side===1?.37:0);
    part(t=>{
      const travel=mod(shift+speed*t,distance);
      const along=side>0?start+travel:end-travel;
      const across=centre+(turn?-1:1)*side*.135;
      return turn?[across,y,along,side*Math.PI/2]:[along,y,across,side===1?0:Math.PI];
    },1);
  }
  for(const [road,r] of routes.entries()){
    const count=Math.floor((r[4]-r[3])/1.86);
    for(const d of [-1,1])for(let i=0;i<count;i++) car(...r,d,i,count,road);
  }
  function aircraft(flight,scale) {
    // Chamfered fuselage cross sections from the tail boom to the nose.
    const sections=[[-.95,.115,.024,.022],[-.34,.04,.067,.067],[-.21,.016,.143,.143],[.085,.03,.17,.158],[.286,-.003,.132,.124],[.401,-.05,.066,.059]];
    const p=(j,k)=>{
      const [x,y,w,h]=sections[j],q=k*TAU/8+.392699;
      return [x,y+h*Math.sin(q),w*Math.cos(q)];
    };
    for(let j=0;j<sections.length-1;j++)for(let k=0;k<8;k++){
      const window=j>1&&k<4&&k!==1;
      a.quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),col(window?3:k<4?steel:coal));
    }
    for(let i=1;i<7;i++)a.quad(p(5,0),p(5,i),p(5,i+1),p(5,i+1),col(1));
    a.box(-.914,.27,0,.068,.245,.031,9,coal,red);
    a.box(-.915,.272,0,.05,.024,.042,red,red,red);
    a.box(-.767,.129,0,.09,.024,.385,coal,11,steel);
    a.box(-.083,.208,0,.297,.099,.19,9,9,11);
    a.box(-.039,.266,0,.038,.105,.038,9,1,1);
    a.box(.305,-.078,0,.078,.073,.102,1,ivory,9);
    a.box(.354,-.091,0,.024,.04,.06,cold,cold,6);
    for(const s of [-1,1]){
      a.box(-.026,.042,s*.164,.238,.024,.008,7,3,steel);
      a.box(.185,-.218,s*.136,.13,.021,.027,9,1,steel);
      a.box(0,-.224,s*.136,.49,.024,.021,1,9,steel);
      a.box(-.162,.109,s*.111,.185,.054,.084,11,3,1);
      a.box(-.21,.083,s*.151,.044,.024,.028,s>0?red:cold,6,6);
      for(const x of [-.139,.143])a.box(x,-.066,s*.126,.019,.157,.018,1,1,steel);
    }
    part(t=>[...flight(t),scale],2);
    for(let i=0;i<4;i++){
      const c=Math.cos(TAU*i/4),s=Math.sin(TAU*i/4);
      const blade=(r,d)=>[c*r-s*d,0,r*s+c*d];
      a.quad(blade(.025,-.017),blade(.69,-.023),blade(.69,.018),blade(.025,.013),col(1));
      a.quad(blade(.664,-.023),blade(.698,-.023),blade(.698,.018),blade(.664,.018),col(4));
    }
    part(t=>{const [x,y,z,heading,bank]=flight(t);return [x-.039*scale*Math.cos(heading),y+.263*scale,z-.039*scale*Math.sin(heading),heading+29*t,bank,scale];});
    a.box(0,.008,0,.245,.013,.012,9,9,10);a.box(0,.124,0,.013,.245,.012,9,9,10);
    part(t=>{const [x,y,z,h]=flight(t);
      return [x-.924*scale*Math.cos(h),y+.14*scale,z-.924*scale*Math.sin(h),h,62*t,scale];
    });
  }
  // Bank into the turns above the arterial roads, outside the room envelope.
  aircraft(t=>[-3.99+.12*Math.sin(.53*t),1.19+.13*Math.cos(.98*t),
    19-mod(13.13+t*1.48,38),-Math.PI/2,-.08+.03*Math.sin(.81*t)],1.08);
  aircraft(t=>[mod(t*1.31+23.8,43)-21.5,1.3+.17*Math.sin(.93*t),-7.06,0,.038*Math.cos(t*.65)],.78);
  aircraft(t=>[26-mod(5.2+t*1.79,52),.06+.21*Math.sin(t*.52),4.48,Math.PI,.05],.8);
  function drone(track) {
    a.box(0,.055,0,.215,.085,.168,11,3,steel);
    a.box(.107,.023,0,.021,.045,.093,cold,ivory,ivory);
    a.box(0,-.028,0,.058,.062,.063,coal,3,9);
    for(const i of [-1,1])for(const j of [-1,1]){
      a.box(.118*i,.043,.065*j,.085,.022,.03,3,11,9);
      a.box(.149*i,.04,.098*j,.03,.026,.095,9,9,steel);
      ring(a,.143*i,.048,.155*j,.075,.016,1,12);
      ring(a,.143*i,.049,.155*j,.076,.008,i>0?cold:ember,4,.27);
    }
    part(track,3);
  }
  for(let i=0;i<5;i++){
    const side=i%2?1:-1;
    drone(t=>{
      const travel=mod(t*(.95+.13*i)+i*4.86+13.53,36);
      const y=.53+.78*(i%3)+.15*Math.sin(t*1.85+i);
      return i<3?[(travel-18)*side,y,4.35+.1*i,side===1?0:Math.PI,.05*Math.cos(t),1]:
        [5.72+.15*Math.sin(t),y+.5,(travel-18)*side,side*Math.PI/2,-.06,1.1];
    });
  }
  for(const [i,[x,y,z]] of pads.entries()){
    const light=i===1?amber:cold;
    for(let k=0;k<3;k++){
      ring(a,0,k*.065,0,.345+.043*k,.016,light,23,.71,k*2.08);
    }
    part(t=>[x,y+.19+.05*Math.sin(2*t+i),z,t*1.75,0,1]);
    // A rotating wireframe double pyramid with an illuminated core.
    const meridian=(u,v)=>[u*.465,v*.52,0];
    const stroke=(p,q,thickness,color)=>{
      const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
      const len=Math.hypot(dx,dz)||1,off=[-dz/len*thickness,.0,dx/len*thickness];
      const plus=(v,d)=>v.map((a,b)=>a+off[b]*d);
      a.quad(plus(p,1),plus(q,1),plus(q,-1),plus(p,-1),col(color));
      const b=[dx/len*thickness,-Math.sign(dy)*thickness,dz/len*thickness];
      a.quad(p,q,q.map((x,j)=>x+b[j]),p.map((x,j)=>x+b[j]),col(color));
    };
    if(i===0){
      const path=[[-.86,-.88],[-.86,.88],[.86,-.88],[.86,.88],[-.86,-.88]];
      for(let j=1;j<path.length;j++){
        const [u,v]=path[j-1],[u1,v1]=path[j];
        const from=meridian(u,v),to=meridian(u1,v1);
        const dir=from[1]===to[1]?0:.017;
        a.quad([from[0]-dir,from[1],0],[from[0]+dir,from[1],0],[to[0]+dir,to[1],0],[to[0]-dir,to[1],0],col(light));
      }
    }else{
      let prev=[.394,0,0];
      for(let j=1;j<=6;j++){
        const pt=[.394*Math.cos(j*TAU/6),0,.394*Math.sin(j*TAU/6)];
        stroke(prev,pt,.013,light);
        for(const tip of [-.49,.49])stroke([0,tip,0],pt,.015,light);
        prev=pt;
      }
    }
    for(let k=-4;k<=4;k++)ring(a,0,.084*k,0,.086+.051*(4-Math.abs(k)),.006,light,14,.62,k);
    part(t=>[x,y+.91+.078*Math.sin(1.63*t+i),z,i===0?-.63+.49*Math.sin(.74*t):.85*t,0,1]);
  }
  return mesh=>{
    const data=new Float32Array(512*8);
    const lamps=mesh.lamps={data,count:0};
    function light(x,y,z,r,R,G,B,type) {
      const n=lamps.count++*8;
      data[n]=x;data[n+1]=y;data[n+2]=z;data[n+3]=r;
      data[n+4]=R;data[n+5]=G;data[n+6]=B;data[n+7]=type;
    }
    const v=mesh.world, original=v.slice(parts[0].start);
    return t=>{
      lamps.count=0;
      for(let j=0;j<pads.length;j++){
        const [x,y,z]=pads[j],hot=j===1;
        light(x,y+.197,z,.81,hot?.85:.19,hot?.31:.63,hot?.11:.97,1);
        light(x,y+1.39,z,.71,hot?.99:.1,hot?.48:.73,hot?.22:.97,3);
        light(x,y+.89,z,.81,hot?.42:.03,hot?.11:.19,hot?.05:.3,0);
      }
      for(const part of parts){
        const [x,y,z,angle,roll=0,scale=1]=part.motion(t);
        const ca=Math.cos(angle)*scale, sa=Math.sin(angle)*scale, cr=Math.cos(roll), sr=Math.sin(roll);
        if(part.lights===1){
          light(x+.167*ca,y+.067,z+.167*sa,.197,.84,.964,1.15,1);
          light(x-.164*ca,y+.067,z-.164*sa,.158,1.05,.092,.032,1);
        }else if(part.lights===2){
          const blink=.18+.86*Math.pow(Math.max(0,Math.cos(t*6+x*.9)),8);
          light(x-.92*ca,y+.272*scale,z-.92*sa,.16,blink,.05,.024,0);
          light(x+.375*ca,y-.089*scale,z+.375*sa,.265,.88,.79,.64,1);
          light(x+.375*ca,y-.095*scale,z+.375*sa,1.67,.88,.82,.67,2);
        }else if(part.lights===3){
          light(x+.116*ca,y+.011,z+.116*sa,.157,.15,.68,1.08,1);
        }
        for(let i=part.start,j=i-parts[0].start;i<part.end;i+=4,j+=4){
          const dx=original[j]*cr-original[j+1]*sr, dz=original[j+2];
          v[i]=x+dx*ca-dz*sa;
          v[i+1]=y+(original[j]*sr+original[j+1]*cr)*scale;
          v[i+2]=z+dx*sa+dz*ca;
        }
      }
    };
  };
}
