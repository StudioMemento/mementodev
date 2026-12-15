// Orbit • cut aluminium crown, the lower terraces and the winding viaduct.
// Y up, metres. The room remains in its original coordinate system.
// Geometry, UV and projection are built once and shared by WebGL and the WASM fallback.
export const metalURL = new URL('./orbit-metal.webp', import.meta.url);
export const horizonURL = new URL('./orbit-horizon.webp', import.meta.url);
const pi=Math.PI, turn=pi*2, yaw0=39.697051*pi/180;
const clamp=t=>Math.max(0,Math.min(1,t));
const lerp=(a,b,t)=>a+(b-a)*t;
const points=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const unit=([a,b])=>{const m=Math.hypot(a,b)||1;return [a/m,b/m]};
const frame=(a,b)=>unit([a[1]-b[1],b[0]-a[0]]);
function mesh(name) {
  const pos=[],uv=[],tri=[];
  const point=([x,y,z],u,v)=>{pos.push(x,y,z,1);uv.push(u,v/1024)};
  // A pair of rails can taper in both depth and height. Longitudinal UVs follow
  // true arc length, including the transition from the radiused salon to the notch.
  function band(rail,mat,u0=0,u1=1,reverse=false) {
    let len=0,start=pos.length/4;
    for(let i=1;i<rail.length;i++)len+=dist(rail[i][0],rail[i-1][0]);
    let offset=0;
    for(let i=0;i<rail.length;i++){
      const [[x,z],a,b]=rail[i];
      if(i)offset+=dist(rail[i][0],rail[i-1][0]);
      const u=lerp(u0,u1,len?offset/len:i/(rail.length-1));
      if(i){
        const j=start+i*2;
        if(!reverse)tri.push(j-2,j-1,j,j,j-1,j+1);
        else tri.push(j-2,j,j-1,j,j+1,j-1);
      }
      point(a,u,64*mat+(mat===15?29:5.5));point(b,u,64*mat+(mat===15?35:58.5));
    }
  }
  function finish() {
    return {world:new Float32Array(pos),uv:new Float32Array(uv),indices:new Uint32Array(tri),materialName:name,image:0};
  }
  return {band,finish};
}
// Sampled directly on the top edge of V11 | Monolite Smussi. The first
// 48 millimetres below the stone stay clear. No changes are made to the slab.
const contour=[[-3.342,1.466],[-3.036,1.506],[-2.616,1.570],[-2.219,1.633],[-1.549,1.738],[-.959,1.827],[-.37,1.909],[.189,1.978],[.69,2.024],[1.102,2.042],[1.397,2.022],[1.558,2.006],[1.719,1.977],[1.874,1.931],[2.023,1.866],[2.094,1.827],[2.194,1.754],[2.256,1.700],[2.315,1.641],[2.37,1.579],[2.423,1.514],[2.452,1.482],[2.484,1.430],[2.515,1.376],[2.546,1.322],[2.58,1.23],[2.61,1.137],[2.644,.984],[2.655,.818],[2.666,.657],[2.683,.085],[3.211,.086],[3.214,-.93],[3.206,-2.196],[2.68,-2.196],[2.681,-3.107],[-3.342,-3.107]];
function rounded(path,r) {
  const out=[];
  for(let i=0;i<path.length;i++){
    const a=path[(i+path.length-1)%path.length], b=path[i], c=path[(i+1)%path.length];
    const R=typeof r==='number'?r:r[i]||0;
    if(R===0){out.push(b);continue}
    const d=Math.min(R,dist(a,b)*.45,dist(b,c)*.45);
    const p=b.map((x,k)=>lerp(x,a[k],d/dist(a,b))),q=b.map((x,k)=>lerp(x,c[k],d/dist(b,c)));
    for(let j=0;j<=6;j++)out.push(b.map((x,k)=>lerp(lerp(p[k],x,j/6),lerp(x,q[k],j/6),j/6)));
  }
  return out;
}
function normals(path) {
  const n=path.length;
  return path.map((p,i)=>{
    const a=frame(path[(i+n-1)%n],p),b=frame(p,path[(i+1)%n]);
    const d=1+Math.max(-.55,a[0]*b[0]+a[1]*b[1]);
    return [(a[0]+b[0])/d,(a[1]+b[1])/d];
  });
}
export function createCrown(){
  const m=mesh('Orbit | Anodised crown');
  const path=rounded(contour,{0:.11,30:.16,31:.13,33:.10,34:.15,35:.09,36:.11});
  const normal=normals(path);
  const pierce=(i,d,y)=>[path[i][0]+d*normal[i][0],y,path[i][1]+d*normal[i][1]];
  // Two floating lips, a dark shadow gap and a narrow recessed light diffuser.
  // End points are (depth from wall, height, surface of the preceding section).
  const profile=[[-.012,-.066],[.057,-.069,1],[.073,-.082,7],[.073,-.144,3],
    [.061,-.15,0],[.026,-.16,4],[.026,-.207,2],[.098,-.215,4],
    [.12,-.226,7],[.123,-.248,3],[.121,-.327,3],[.105,-.336,7],
    [.045,-.36,0],[.046,-.398,4],[.046,-.464,2],[.079,-.47,4],[.083,-.492,3],
    [.064,-.504,4],[-.01,-.515,0]];
  for(let j=1;j<profile.length;j++){
    const [a,y]=profile[j-1], [b,z,mat]=profile[j];
    m.band(points(path.length+1,i=>{i%=path.length;return [path[i],pierce(i,a,y),pierce(i,b,z)]}),mat);
  }
  // Bevelled, continuous bent ribs. The central LED cuts and the whole glass
  // cassette remain uncovered. Side returns have a rolled shoulder at the top.
  function rib(origin,tangent,from,width,depth,mat=5,bend=0,stop=-7.55){
    const [ox,oz]=origin,[tx,tz]=tangent,nx=-tz,nz=tx;
    const track=points(bend?20:2,i=>{
      const a=i/19,theta=pi*.5*a;
      return bend ? [from+bend*Math.sin(theta),-.50-bend*(1-Math.cos(theta))]
                  : [from,i?stop:-.50];
    });
    if(bend)track.push([from+bend,stop]);
    function p(i,x,d){
      let [f,h]=track[i];
      const theta=bend?Math.min(1,i/19)*pi*.5:pi*.5;
      f+=x*Math.sin(theta); h+=x*Math.cos(theta);
      return [ox+f*tx+nx*d,h,oz+f*tz+nz*d];
    }
    const w=width*.5,ds=[[-w,-.008],[-w,depth*.72],[-w*.8,depth],[w*.8,depth],[w,depth*.72],[w,-.008]];
    for(let j=1;j<ds.length;j++){
      const q=track.map(([f,h],i)=>[[f,h],p(i,...ds[j-1]),p(i,...ds[j])]);
      m.band(q,[0,0,7,mat,3,0][j],.05,.94);
    }
  }
  for(const s of [-1,1]){
    const v=s===1?[3.213,.086]:[-3.342,-3.107];
    const tang=[0,-s];
    // The thin section of the right-hand LED at z=-1.80 is left open.
    for(const [x,w,d,k,b] of [[.025,.045,.045,5,0],[.105,.082,.08,3,0],
       [.197,.05,.058,6,0],[.289,.085,.076,5,0],[.04,.082,.092,2,.365],
       [.097,.084,.085,5,.44],[.26,.24,.065,8,.515],[.52,.083,.086,3,.50],
       [.65,.16,.052,9,.55],[.864,.048,.045,7,.504],[1.01,.22,.076,8,.53],
       [1.32,.058,.07,6,.41],[2.02,.08,.063,3,0],[2.126,.043,.039,7,0]])rib(v,tang,x,w,d,k,b);
  }
  const front=[-3.342,1.466],dir=unit([1,.141]);
  for(const [x,w,d,k] of [[.060,.064,.043,5],[.153,.070,.077,3],[.26,.025,.056,7],[.38,.165,.05,8],[.546,.11,.057,9],[.712,.092,.068,3],[.826,.05,.048,6],[1.25,.04,.05,7],[1.324,.062,.060,3]])rib(front,dir,x,w,d,k);
  for(const [x,w,k] of [[1.347,.045,3],[1.412,.048,6],[1.47,.025,7],[1.538,.07,3]]){
    const z=2.027-(x-1.34)*.086;
    rib([x,z],[.996,-.085],0,w,.044,k,0,-1.98+(x-1.37)*1.3);
  }
  // Inset running lights at the curtain wall joints.
  for(const [x,z,tx,tz,h] of [[1.635,2.001,.985,-.175,-1.69],[2.645,.927,.106,-.994,-2.61]]){
    rib([x,z],[tx,tz],0,.041,.045,5,0,h);
    rib([x+(-tz)*.04,z+tx*.04],[tx,tz],0,.019,.016,6,0,h+.062);
  }
  for(const [x,k] of [[1.03,6],[1.17,8],[1.28,7]]){
    rib(front,dir,x,.038,.039,k,0,-6.8);
  }
  // Tie the right-hand fascia into vertical rails with a curved reveal.
  for(const [x,w,mat] of [[-.063,.063,3],[-.182,.07,8],[-.296,.063,3],[-.40,.032,6]]){
    rib([2.684,.106],[0,-1],x,w,.056,mat,0,-1.7+x*.72);
  }
  // A frame of narrow service doors below the information panel.
  for(let i=0;i<8;i++){
    const a=-1.94+i*.324,b=a+.312;
    const z=x=>2.025+.132*x-.009*x*x-.017*Math.cos(x*1.94);
    for(let j=0;j<3;j++){
      const h=-2.673-j*1.17;
      m.band([[ [a,0],[a,h,z(a)],[a,h-1.151,z(a)] ],[ [b,0],[b,h,z(b)],[b,h-1.151,z(b)] ]],
        i%3===0?9:8,.0625*(i+3),.0625*(i+4));
    }
  }
  return m.finish();
}
export function districtLens(cam) {
  const R=cam.right, back=cam.forward||cam.back, pitch=Math.asin(back[1]);
  const aspect=(cam.width||cam.w)/(cam.height||cam.h);
  const overscan=cam.overscan||1, actual=aspect;
  const mobile=clamp((1.60-actual)/1.12);
  const radius=cam.radius??9;
  const zoom=clamp((9-radius)/5.5)-.30*clamp((radius-9)/1.8);
  const f=(1.03-.736*mobile)*(1+.17*zoom)/overscan;
  const horizon=(.522-.24*(pitch-.434)-.095*mobile-.094*zoom)/overscan+.50*(1-1/overscan);
  const axis=[-R[2],0,R[0]], setback=61-8*zoom;
  const high=4.4+13.8*mobile, shift=Math.atan2(axis[0],axis[2])-yaw0;
  // Cylindrical far azimuth. Zoom only changes the angular aperture, never
  // the building's scale in the room coordinate system.
  const pan=(2.13-1.60*mobile)*(1+.094*zoom)/overscan;
  return {aspect,f,horizon,setback,high,axis,side:R,pan,shift,
    sky:[.5-shift*.395, .5+(.071-.144*mobile-.083*zoom-.26*(pitch-.434))/overscan, pan,pan/2.70+.167*mobile]};
}
export function createDistrict(bakedLanes=false){
  const beacons=[];
  const m=mesh('Orbit | District'), c=Math.cos(yaw0), s=Math.sin(yaw0);
  let seed=50117;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  // This local alignment is used at construction time only. All of the mesh
  // is fixed in the world as the spectator changes yaw or pitch.
  const at=(x,y,z)=>[x*c+z*s,y,-x*s+z*c];
  function shell(x,z,rx,rz,angle,n=24){
    const C=Math.cos(angle),S=Math.sin(angle);
    const path=points(n,i=>{
      const a=i*turn/n;
      const shape=t=>Math.sign(t)*Math.pow(Math.abs(t),.67);
      const u=rx*shape(Math.sin(a)),v=rz*shape(Math.cos(a));
      return [u*C-v*S,u*S+v*C];
    });
    path.push(path[0]);
    return (h,k,H,K,mat,u=0,v=1)=>{
      m.band(path.map(([a,b])=>[[a,b],at(x+a*k,h,z+b*k),at(x+a*K,H,z+b*K)]),mat,u,v);
    };
  }
  function spire(x,z,y,h,r,tip){
    const b=shell(x,z,r,r,0,6);
    b(y+h,.36,y,1,3);b(y+.58*h,.91,y+.48*h,.93,1);
    if(tip){b(y+h+.04,1.04,y+h-.16,1.04,15);beacons.push(...at(x,y+h,z));}
  }
  function terrace(x,z,y,r,d,angle,tiers,detail){
    let h=y;
    for(let j=0;j<tiers.length;j++){
      const rows=tiers[j],rx=r*(1+.35*j),rz=d*(1+.34*j);
      const band=shell(x,z,rx,rz,angle,detail?36:16);
      if(detail&&j&&x>0){
        // A handful of miniature planted terraces on the sunward setbacks.
        const C=Math.cos(angle),S=Math.sin(angle);
        for(let l=0;l<12;l++){
          const a=-1.9+.08*l, p=t=>Math.sign(t)*Math.pow(Math.abs(t),.67);
          const u=rx*p(Math.sin(a))*.86, v=rz*p(Math.cos(a))*.86;
          const px=x+u*C-v*S,pz=z+u*S+v*C;
          const tree=shell(px,pz,.47,.42,l,6), top=h+.93+rand()*.84;
          tree(top,.09,h+.66,1.1,8);tree(h+.66,1.1,h+.25,.38,0);
        }
      }
      const rnd=rand()*.16;
      band(h+.07,.0001,h,.94,1,rnd,.991);
      band(h,.94,h-.125,1,7);
      band(h-.125,1,h-.47,1,3);
      band(h-.47,1,h-.70,.99,j===0||j%2?2:14);
      band(h-.70,.99,h-.9,.926,0);
      for(let f=0;f<rows;f++){
        const Y=h-.9-3.1*f;
        const u=(rand()*7|0)/32;
        band(Y,.93,Y-2.91,.93,rand()<.58?10:12,u,.99);
        band(Y-2.91,.96,Y-3.10,.96,3);
      }
      if(detail){
        const N=16+4*j;
        for(let l=0;l<N;l++){
          const a=turn*l/N;
          const bend=t=>Math.sign(t)*Math.pow(Math.abs(t),.67);
          const u=rx*bend(Math.sin(a)),v=rz*bend(Math.cos(a));
          const px=x+.957*(u*Math.cos(angle)-v*Math.sin(angle)),pz=z+.957*(u*Math.sin(angle)+v*Math.cos(angle));
          const post=shell(px,pz,.19,.26,angle,5);
          post(h-.47,1,h-.91-3.1*rows,1,3);
        }
        // Thin continuous safety railing on the terrace lip.
        if(j>0){
          band(h+.63,.964,h+.565,.964,7);
          band(h+.25,.964,h+.207,.964,5);
        }
      }
      h-=.9+3.1*rows;
    }
    const cap=shell(x,z,.63*r,.55*d,angle,14);
    cap(y+1.5,.001,y+1.4,1,1);
    cap(y+1.4,1,y+1.13,1.015,detail?2:7);cap(y+1.13,1,y,1,8);
    const pod=shell(x+.16*r,z-.13*d,.345*r,.255*d,angle,12);
    pod(y+2.32,.0001,y+2.29,1,1);pod(y+2.29,1,y+1.35,1,3);
    const n=detail?7:2;
    for(let i=0;i<n;i++){
      const x0=x+(rand()-.48)*.82*r,z0=z+(rand()-.40)*.74*d;
      const height=(i===0?1:rand()*.64+.17)*(detail?8.8:5.7);
      spire(x0,z0,y+1.25,height,.07+.105*rand(),i%2===0);
    }
    if(!detail)return;
    if(x<-40){
      // Service antenna on a gimbal. Two thin skins close around its rolled rim.
      const ax=x+r*.34, az=z+d*.68;
      const column=shell(ax,az,.11,.11,0,6);
      column(y+2.35,.8,y,1,3);
      const bowl=(t,u,b)=>{
        const v=Math.sin(t)*u, h=Math.cos(t)*u, w=.27*u*u+b;
        return at(ax+.84*h-.49*w,y+2.4+.88*v+.47*w,az+.50*h+.74*w-.39*v);
      };
      for(let j=0;j<4;j++){
        m.band(points(19,i=>{
          const t=i*turn/18;
          return [[Math.cos(t),Math.sin(t)],bowl(t,.01+.34*j,0),bowl(t,.35+.34*j,0)];
        }),j===3?7:1);
      }
    }
    for(let i=0;i<7;i++){
      const a=i*2.7+.13;
      const ext=shell(x+r*.75*Math.sin(a),z+d*.75*Math.cos(a),r*.115,d*.132,angle,8);
      ext(y+1.02,.001,y+.99,1,1);ext(y+.99,1,y,1,9);
    }
  }
  // 3.10 m storeys, diminishing setbacks and lower roofs next to the main tower.
  const lots=[
    [-43.7,4,-11.5,8.2,6.8,-.25,[2,3],1],[45.8,1,-4.32,4.90,5.1,.225,[1,1,1,2],1],
    [-66,-55,-15,6,5.3,.10,[1,1,2],0],[91,-72,-23,10,8,.35,[2,2],0],
    [26,-48,-17.5,6.1,7,-.35,[2,2],0],[-100,-19,-8,9,10,.5,[2,2],0],
    [-24,-101,-13,7.4,8,-.13,[1,3],0],[-2,-44,-13.6,6,5,.23,[1,2],0],
    [19,40,-9.6,6.5,6.8,.29,[2,2],1],[-29,36,-9.1,6,7,-.35,[1,2],1],
    [-63,23,-14,7,9,.5,[1,2],0],[63,34,-13,9,7,.4,[2,3],0],
    [8,87,-18,11,9,.21,[2,1,2],0],[48,-104,-11,11,9,.21,[1,2],0],
    [-105,62,-18,10,9,.21,[2,1],0],[-67,-131,-9,10,8,.5,[2,3],0],
    [114,21,-12.4,9,9,.21,[1,2,2],0],[118,-34,-18,12,10,.68,[2,3],0]
  ];
  for(const entry of lots)terrace(...entry);
  // One continuous Catmull–Rom alignment, 4.38 m deck with edge barriers
  // and a forked concrete pier every ~19 m. Opposing streams use arc length.
  const controls=[[0,37],[-12,27],[-21,20],[-27,13],[-30.5,5],[-28,-7],[-23,-24],[-29,-39],[-36,-67],[-15,-79],[19,-83],[58,-87],[68,-77],[62,-63],
      [56,-50],[56.5,-42],[57,-31],[49,-22],[34,-16],[14,2],[9,20],[0,37]];
  const n=controls.length-1, steps=14;
  const path=points(n*steps,j=>{
    const i=Math.floor(j/steps),t=j/steps-i;
    return [0,1].map(k=>{
      const [a,b,c,d]=[-1,0,1,2].map(j=>controls[(i+j+n)%n][k]);
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)));
    });
  });
  const norms=normals(path);
  const height=-8.4;
  const road=(i,r,h)=>at(path[i][0]+norms[i][0]*r*.685,height+h*.7,path[i][1]+norms[i][1]*r*.685);
  function sweep(x,y,z,w,mat,u0=0,u1=1){
    for(let k=0;k<path.length;k+=steps*2){
      const size=Math.min(path.length-k,steps*2);
      m.band(points(size+1,j=>{const i=(j+k)%path.length;return [path[i],road(i,x,y),road(i,z,w)]}),mat,u0,u1);
    }
  }
  sweep(-3.2,0,3.2,0,13,0,bakedLanes?.214:1);
  // Narrow geometry, instead of a subpixel mip, for the CPU rasterizer.
  if(bakedLanes){
    for(const lane of [-1.76,-1.06,1.06,1.76]){
      sweep(lane-.109,.032,lane+.109,.032,15,.20,.25);
    }
  }
  for(const side of [1,-1]){
    sweep(side*3.2,0,side*3.2,-.92,14);
    sweep(side*3.18,.34,side*3.18,-.045,14);
    sweep(side*3.22,.36,side*3.05,.36,7);
    sweep(side*3.2,-.92,side*2.0,-1.34,0);
  }
  let length=0;
  for(let i=1;i<path.length;i++){
    length+=dist(path[i],path[i-1]);
    if(length<18)continue;
    length-=18;
    const [x,z]=path[i], [nx,nz]=norms[i], a=Math.atan2(nz,nx);
    const pier=shell(x,z,.75,.70,a,8);
    pier(height-3,.9,height-21,1.04,3);
    for(const side of [1,-1]){
      const v=side*1.38;
      const arch=points(6,k=>{
        const t=k/5, d=v*(1-t)*(1-t);
        return [[d,t],at(x+(d-.55)*nx,height-.69-t*3.53,z+(d-.55)*nz),at(x+(d+.55)*nx,height-.69-t*3.53,z+(d+.55)*nz)];
      });
      m.band(arch,14);
    }
  }
  const district=m.finish();
  district.beacons=new Float32Array(beacons);
  return district;
}
