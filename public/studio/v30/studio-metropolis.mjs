import {mementoMark} from './studio-mark.mjs';
// Geometry in the original Y-up city space. Both rasterizers see the same
// occluders. All dimensions below are metres, times in seconds.
const TAU=Math.PI*2;
import {roads,col,vehicles,mod} from './studio-roads.mjs';
import {buildDistrict as masonry,parcels3D,permanent} from './studio-district.mjs';
const coal=0, steel=10, cold=12, ember=14, amber=5, ivory=6, red=13;
function ring(batch,x,y,z,r,thickness,colour,count=32,arc=1,angle=0) {
  const panel=col(colour);
  function point(i,radius){
    const a=angle+i*arc*TAU/count;
    return [x+radius*Math.cos(a),y,z+radius*Math.sin(a)];
  }
  for(let k=0;k<count;k++)batch.quad(point(k,r),point(k+1,r),point(k+1,r-thickness),point(k,r-thickness),panel);
}
// Projectors on the two existing near rooftops, then in the outer boroughs.
const anchors=[[-1.77,-2.456,7.12,2.38],[7.88,-2.795,-.49,2.77],[-9.04,-2.68,4.76,1.44],
  [-10.91,-2.79,8.52,3.8],[6.68,-4.18,-11.33,2.03],[-5.24,-4.88,-9.76,1.77],
  [-10.87,-4.68,-4.8,1.38],[10.23,-3.52,6.12,2.07]];
// Raise each projector on a narrow service core above its own roof.
const lifts=[.88,2.12,2.4,2.74,2.47,4.53,3.54,1.73];
const pads=anchors.map(([x,y,z,diameter],i)=>[x,y+lifts[i],z,diameter*(i===1?.93:1)]);
function ports(o) {
  for(const [i,[x,y,z]] of pads.entries()){
    const height=lifts[i];
    o.box(x,y,z,.61,height+.36,.61,9,10,9);
    for(const dir of [-1,1]){
      o.box(x+dir*.28,y-.08,z+.315,.052,height,.036,10,15,9);
      o.box(x+dir*.28,y-.1,z+.335,.018,height*.55,.018,12,12,10);
    }
    for(let k=0;k<4;k++)o.box(x,y-.05-k*.062,z,.97-k*.092,.034,.97-k*.092,10,1,7);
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
  masonry(o,windows,caps);ports(o);
}

// Append rigid parts to the existing transit batch. Each part is modelled
// once in local space, with one transform per part and no objects per vertex.
export function makeTransit(a) {
  const parts=[];
  let start=a.size();
  function part(motion,lights,lamps) {
    const end=a.size();
    parts.push({start,end,motion,lights,lamps});start=end;
  }
  vehicles(a,part);
  function aircraft(flight,scale) {
    // Chamfered fuselage cross sections from the tail boom to the nose.
    const sections=[[-.95,.115,.024,.022],[-.34,.04,.067,.067],[-.21,.016,.143,.143],[.085,.03,.17,.158],[.286,-.003,.132,.124],[.401,-.05,.066,.059]];
    const p=(j,k)=>{
      const [x,y,w,h]=sections[j],q=k*TAU/8+.392699;
      return [x,y+h*Math.sin(q),w*Math.cos(q)];
    };
    for(let j=0;j<sections.length-1;j++)for(let k=0;k<8;k++){
      const window=j>1&&k<4&&k!==1;
      a.quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),col(window?15:k<4?steel:coal));
    }
    for(let i=1;i<7;i++)a.quad(p(5,0),p(5,i),p(5,i+1),p(5,i+1),col(1));
    a.box(-.914,.27,0,.068,.245,.031,9,coal,red);
    a.box(-.915,.272,0,.05,.024,.042,red,red,red);
    a.box(-.767,.129,0,.09,.024,.385,coal,11,steel);
    a.box(-.083,.208,0,.297,.099,.19,9,9,11);
    a.box(-.039,.266,0,.038,.105,.038,9,1,1);
    a.box(-.039,.271,0,.069,.021,.069,11,7,9);
    a.box(.305,-.078,0,.078,.073,.102,1,ivory,9);
    a.box(.354,-.091,0,.024,.04,.06,cold,cold,6);
    for(const s of [-1,1]){
      a.box(-.026,.042,s*.164,.238,.024,.008,7,3,steel);
      a.box(.01,.055,s*.169,.183,.017,.009,cold,3,steel);
      a.box(-.47,.104,s*.052,.098,.024,.01,amber,9,amber);
      a.box(.185,-.218,s*.136,.13,.021,.027,9,1,steel);
      a.box(0,-.224,s*.136,.49,.024,.021,1,9,steel);
      a.box(-.162,.109,s*.111,.185,.054,.084,11,3,1);
      a.box(-.21,.083,s*.151,.044,.024,.028,s>0?red:cold,6,6);
      for(const x of [-.139,.143])a.box(x,-.066,s*.126,.019,.157,.018,1,1,steel);
    }
    part(flight,2);
    for(let i=0;i<4;i++){
      const c=Math.cos(TAU*i/4),s=Math.sin(TAU*i/4);
      const blade=(r,d)=>[c*r-s*d,0,r*s+c*d];
      a.quad(blade(.025,-.017),blade(.69,-.026),blade(.69,.024),blade(.025,.015),col(9));
      a.quad(blade(.664,-.023),blade(.698,-.023),blade(.698,.018),blade(.664,.018),col(4));
    }
    part(t=>{const [x,y,z,heading,bank]=flight(t);return [x-.039*scale*Math.cos(heading),y+.263*scale,z-.039*scale*Math.sin(heading),heading+29*t,bank,scale];});
    a.box(0,.008,0,.245,.013,.012,9,9,10);a.box(0,.124,0,.013,.245,.012,9,9,10);
    part(t=>{const [x,y,z,h]=flight(t);
      return [x-.924*scale*Math.cos(h),y+.14*scale,z-.924*scale*Math.sin(h),h,62*t,scale];
    });
  }
  // The aircraft share the continuous skyways. Precompute flight levels
  // with rotor clearance above neighbouring lots and a smooth climb-in.
  const airspace=[...permanent,...parcels3D,
    ...pads.map(([x,y,z,size])=>[x,z,size*.78,size*.68,y+.49+size*1.17])];
  function flightPath(id,start,speed,scale,altitude){
    const r=roads[id],n=r.points.length;
    const floor=r.points.map(({x,z})=>{
      // Give the central studio extra headroom on close flyovers.
      const distance=Math.hypot(Math.max(0,Math.abs(x)-3.4),Math.max(0,Math.abs(z+.53)-2.74));
      let h=Math.max(altitude,6.45-distance*.59);
      for(const [u,v,w,d,y] of airspace){
        if(Math.hypot(Math.max(0,Math.abs(x-u)-w),Math.max(0,Math.abs(z-v)-d))<.96*scale+.32)
          h=Math.max(h,y+.71+scale*.23);
      }
      return h;
    });
    const envelope=floor.map((h,i)=>{
      for(let j=1;j<=32;j++)h=Math.max(h,Math.max(floor[mod(i-j,n)],floor[(i+j)%n])-j*r.step*.42);
      return h;
    });
    const heights=envelope.map((h,i)=>(h*2+envelope[(i+1)%n]+envelope[mod(i-1,n)])*.25+.1);
    return t=>{
      const s=mod(start+speed*t+.26*Math.sin(.82*t+id),r.total),u=s/r.step,i=Math.min(n-1,Math.floor(u));
      const [x,,z,theta]=r.at(s,0,Math.sign(speed));
      const y=heights[i]+(heights[(i+1)%n]-heights[i])*(u-i)+.094*Math.cos(1.51*t+id);
      return [x,y,z,theta,-.043+.045*Math.cos(t*.87+id),scale];
    };
  }
  aircraft(flightPath(0,27.65,-1.62,1.38,1.23),1.38);
  aircraft(flightPath(1,-24.5,2.23,1.12,1.55),1.12);
  aircraft(flightPath(2,1.75,-1.11,1.03,1.41),1.03);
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
  for(let i=0;i<10;i++){
    const r=roads[i%3],sign=i%2?1:-1;
    drone(t=>{
      const [x,y,z,h]=r.at(t*(.81+.083*i)*sign+i*14.19+.23*Math.cos(.74*t+i),.08*sign,sign);
      return [x,y+.79+(i%3)*.153+.094*Math.sin(t*1.72+i),z,h,-.073+.045*Math.sin(t),.9+.18*(i%4)];
    });
  }
  const luminousStart=a.size()/16*6;
  for(const [i,[x,y,z,size]] of pads.entries()){
    const light=i===1||i%2===0?cold:ember;
    for(let k=0;k<3;k++){
      ring(a,0,k*.065,0,.345+.043*k,.016,light,23,.71,k*2.08);
    }
    part(t=>[x,y+.19+.05*Math.sin(2*t+i),z,t*1.75,0,1]);
    if(i===1||i===3||i===5)continue;
    if(i===0||i===6){
      // Keep projector rings below the mark. A limited yaw lets both gaps
      // read from the complete exterior orbit, including the side views.
      mementoMark(a,[0,0,0],.895,true);
      part(t=>[x,y+.395+.63*size+.065*Math.sin(1.63*t+i),z,
        -.72+.124*Math.sin(.67*t+i),0,size]);
      continue;
    }
    // A rotating wireframe double pyramid with an illuminated core.
    const stroke=(p,q,thickness,color)=>{
      const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
      const len=Math.hypot(dx,dz)||1,off=[-dz/len*thickness,.0,dx/len*thickness];
      const plus=(v,d)=>v.map((a,b)=>a+off[b]*d);
      a.quad(plus(p,1),plus(q,1),plus(q,-1),plus(p,-1),col(color));
      const b=[dx/len*thickness,-Math.sign(dy)*thickness,dz/len*thickness];
      a.quad(p,q,q.map((x,j)=>x+b[j]),p.map((x,j)=>x+b[j]),col(color));
    };
    let prev=[.394,0,0];
    for(let j=1;j<=6;j++){
      const pt=[.394*Math.cos(j*TAU/6),0,.394*Math.sin(j*TAU/6)];
      stroke(prev,pt,.013,light);
      for(const tip of [-.49,.49])stroke([0,tip,0],pt,.015,light);
      prev=pt;
    }
    for(let k=-4;k<=4;k++)ring(a,0,.084*k,0,.086+.051*(4-Math.abs(k)),.006,light,14,.62,k);
    part(t=>[x,y+.35+.63*size+.078*Math.sin(1.63*t+i),z,.65*t,0,size]);
  }
  // Suspended light sculptures. Use a reserved sub-range of the cyan and
  // amber swatches to add a scanline material in the hardware renderer.
  // The fallback still draws the original wirework and animated silhouettes.
  function sculpture(index){
    const [x,y,z,size]=pads[index],colour=index===1?cold:ember;
    const surface=col(colour);surface[1]=.9966;surface[3]=.999;
    const wire=col(colour);
    const stroke=(p,q,r,c=wire)=>{
      const [px,b,d]=p,[e,f,g]=q,dx=e-px,dy=f-b;
      const k=r/(Math.hypot(dx,dy)||1);
      const u=dy*k,v=-dx*k;
      a.quad([px-u,b-v,d],[e-u,f-v,g],[e+u,f+v,g],[px+u,b+v,d],c);
    };
    if(index===1||index===3){
      // A pair of luminous koi. The fins, fork, gills, eyes and body are
      // articulated together by a travelling wave in body coordinates.
      const cross=[
        [-.86,.008,.036,.034],[-.81,.004,.094,.089],[-.72,.012,.163,.137],
        [-.58,.015,.218,.173],[-.39,.02,.246,.191],[-.21,.021,.252,.183],
        [-.05,.022,.21,.164],[.12,.02,.17,.133],[.29,.033,.116,.094],
        [.43,.044,.072,.054],[.54,.064,.067,.041]
      ];
      const contour=(j,k,s=1)=>{
        const [u,h,r,w]=cross[j],t=k*TAU/18;
        return [u,h+s*r*Math.cos(t),s*w*Math.sin(t)];
      };
      for(let j=0;j<cross.length-1;j++){
        for(let l=0;l<18;l++){
          if(l%3||j%2)a.quad(contour(j,l),contour(j+1,l),contour(j+1,l+1),contour(j,l+1),surface);
          if(l%3===0)stroke(contour(j,l,1.015),contour(j+1,l,1.015),.005);
          if(j===3||j===6||j===9)stroke(contour(j,l,1.016),contour(j,l+1,1.016),.0035);
        }
      }
      function fin(spine,tips){
        for(let i=1;i<tips.length;i++){
          const p=spine[i-1],q=spine[i],u=tips[i-1],v=tips[i];
          a.quad(p,q,v,u,surface);
          stroke(u,v,.006);stroke(p,u,.004);
        }
      }
      fin([[-.38,.22,0],[-.22,.21,0],[-.14,.18,0],[.04,.13,0],[.23,.1,0]],
        [[-.38,.22,0],[-.05,.38,.01],[.018,.37,.017],[.19,.25,.034],[.33,.16,.041]]);
      for(const s of [-1,1]){
        fin([[.46,.04,0],[.47,.05,0],[.52,.07,0],[.57,.087,0],[.54,.065,0]],
          [[.54,.06,0],[.66,.08+s*.197,.03],[.89,.077+s*.342,.021],[.847,.067+s*.146,.017],[.72,.071,.01]]);
        fin([[-.45,0,s*.138],[-.39,.012,s*.168],[-.34,.01,s*.167],[-.24,-.05,s*.14]],
          [[-.41,-.09,s*.21],[-.18,-.21,s*.381],[.021,-.251,s*.406],[-.021,-.17,s*.27]]);
        const eye=[-.669,.068,s*.153];
        for(let l=0;l<12;l++){
          const spot=(j,r)=>[eye[0]+r*Math.cos(TAU*j/12),eye[1]+r*Math.sin(TAU*j/12),eye[2]];
          a.quad(spot(l,.029),spot(l+1,.029),spot(l+1,.016),spot(l,.016),col(6));
          a.quad(spot(l,.016),spot(l+1,.016),eye,eye,col(3));
        }
        for(let k=0;k<8;k++){
          const barb=j=>[-.824-j*.016,-.024-j*.021,s*(.045+j*.018)];
          stroke(barb(k),barb(k+1),.005);
        }
      }
      part(t=>[x-.16+.19*Math.sin(t*.51+index),y+.94*size+.148*Math.sin(.82*t+index),z,
        (index===1?-.7:2.55)+.31*Math.sin(t*.5),.05*Math.cos(t*.8),size*.758],4);
    }else{
      // Orbital lattices, with a bright equatorial belt.
      for(let i=-5;i<=5;i++){
        const theta=i*Math.PI/12;
        ring(a,0,.409*Math.sin(theta),0,.41*Math.cos(theta),i===0?.016:.007,colour,24);
      }
      for(let j=0;j<9;j++){
        const az=j*Math.PI/9;
        function grid(k,r){
          const q=k*TAU/24;
          return [r*Math.cos(az)*Math.cos(q),r*Math.sin(q),r*Math.sin(az)*Math.cos(q)];
        }
        for(let k=0;k<24;k++)a.quad(grid(k,.41),grid(k+1,.41),grid(k+1,.403),grid(k,.403),wire);
      }
      ring(a,0,0,0,.65,.021,colour,56,.91);
      ring(a,0,.01,0,.61,.006,colour,40,.72);
      part(t=>[x,y+.77*size+.124*Math.sin(t*.9),z,.63*t,-.36,size],0);
    }
  }
  for(const id of [1,3,5])sculpture(id);
  return mesh=>{
    mesh.luminousStart=luminousStart;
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
        const [x,y,z,size]=pads[j],hot=j%2&&j!==1;
        light(x,y+.197,z,.81,hot?.85:.19,hot?.31:.63,hot?.11:.97,1);
        light(x,y+size*1.06,z,size*.64,hot?.92:.11,hot?.42:.69,hot?.19:.99,3);
        light(x,y+.79*size,z,size*.92,hot?.48:.045,hot?.14:.24,hot?.052:.46,4);
      }
      for(const part of parts){
        const [x,y,z,angle,roll=0,scale=1]=part.motion(t);
        const ca=Math.cos(angle)*scale, sa=Math.sin(angle)*scale, cr=Math.cos(roll), sr=Math.sin(roll);
        if(part.lights===1){
          const {height,length,glow}=part.lamps;
          light(x+length*ca,y+height,z+length*sa,glow,.81,.964,1.15,1);
          light(x-length*ca,y+height,z-length*sa,glow*.91,1.05,.092,.032,1);
        }else if(part.lights===2){
          const blink=.18+.86*Math.pow(Math.max(0,Math.cos(t*6+x*.9)),8);
          light(x-.92*ca,y+.272*scale,z-.92*sa,.16,blink,.05,.024,0);
          light(x+.375*ca,y-.089*scale,z+.375*sa,.273*scale,.88,.79,.64,1);
          light(x+.375*ca,y-.095*scale,z+.375*sa,1.56*scale,.88,.82,.67,2);
        }else if(part.lights===3){
          light(x+.116*ca,y+.011,z+.116*sa,.157,.15,.68,1.08,1);
        }
        for(let i=part.start,j=i-parts[0].start;i<part.end;i+=4,j+=4){
          const dx=original[j]*cr-original[j+1]*sr;
          let dz=original[j+2];
          if(part.lights===4){
            const u=original[j]+.86;
            dz+=u*u*.084*Math.sin(2.64*t-3.9*u+x);
          }
          v[i]=x+dx*ca-dz*sa;
          v[i+1]=y+(original[j]*sr+original[j+1]*cr)*scale;
          v[i+2]=z+dx*sa+dz*ca;
        }
      }
    };
  };
}
