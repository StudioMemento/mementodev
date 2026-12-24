import {col} from './studio-roads.mjs';
import {mementoMark} from './studio-mark.mjs';
import {roads,randomFrom,clearRoads,viaducts} from './studio-roads.mjs';
import {reelScreens} from './studio-reels.mjs';

// Half-extents of the hand-modelled rooftops, including their antennas.
// A high route can pass above a low mechanical roof. Never sink a column
// into the roof below, even when the deck is high enough to clear it.
export const reserved=[
  [0,-.55,3.46,2.78,3],[-2.63,7.52,1.774,1.70,-1.47],[7.94,-.61,1.964,1.783,-1.39],
  [-9.04,4.76,1.14,1.2,-1.71],[-10.89,-4.69,1.19,1.01,-4.2],[6.68,-11.33,.96,.97,-3.74],
  [-5.58,-9.41,1.03,1,-4.43],[-10.9,8.52,1.71,2.01,-1.93],[10,6.12,2.34,1.83,-2.83],
  [-6.32,-.46,3.19,.77,-3.58]
];
// The raised court around the landmark is deliberately left empty.
export const court=[9.6,-6.13,3.68,3.54,8];
export const screenLots=reelScreens.map(({face:[x,y,z,s,d]})=>
  [x-d*.61*s,z-(1-d)*.61*s,s*.61+.1,s*.61+.1,y+s+.5]);
const overlap=([x,z,a,b],[u,v,c,d])=>Math.abs(x-u)<a+c+.08&&Math.abs(z-v)<b+d+.08;
export const permanent=[...reserved,court,...screenLots];
const seed=0x44f2ae19;

// Compound blocks step down towards the outer edge. At the fog line the
// smaller, more closely packed blocks give the parallel projection depth.
function parcels(){
  const rand=randomFrom(seed),lots=[];
  function put(x,z,w,d,y,type){
    const l=[x,z,w*.5,d*.5,y,type];
    if(permanent.some(b=>overlap(l,b))||lots.some(b=>overlap(l,b))||!clearRoads(l,.18))return false;
    lots.push(l);return true;
  }
  for(const [x,z,width,depth,top] of [
    [-10.91,1.11,4.8,4.6,4.36],[-11.53,-6.81,4.1,3.69,3.08],[-1.42,-11.1,5.24,3.64,1.35],
    [5.26,-9.64,3.41,3,2.56],[-8.75,8.36,3.95,4,3.12],[-15,5.86,5,4,4.83],
    [-13.12,-.19,3.6,2.63,4.62],[-8.65,-1.48,3.48,2.6,3.98],[-3.4,-5.27,3,3,2.22],
    [2.28,-5.01,2.5,2.91,1.62],[14,1.04,3.74,2.73,3.69],[-6.32,14.41,5.32,3.6,3.75],
    [14.2,6.27,4.15,3.93,-1.7],[5.49,8.73,5.46,4.68,-2.25],[.6,10.43,4,3,-2.69],
    [-17.2,-1.44,4.73,4,5.2],[10.61,-15.99,5,3.6,3.84],[-4.67,-17.2,4.33,3.9,2.46]
  ]){
    const type=Math.floor(rand()*3);
    for(let i=0;i<42;i++){
      const m=1-.011*i;
      if(put(x+(i?rand()-.5:0)*2.9,z+(i?rand()-.5:0)*3.1,width*m,depth*m,top,type))break;
    }
  }
  for(let i=0;i<3500;i++){
    const far=i>=1260;
    const x=(rand()-.64)*(far?72:38),z=(rand()-.64)*(far?72:38);
    const r=Math.hypot(x,z);
    if((!far&&r>22)||(far&&(r<19||r>46))||r<5.4)continue;
    if(x>0&&z>0&&(x>15||z>15))continue;
    const width=far?.51+rand()**1.4*1.25:i<440?2.16+rand()*2.68:1.04+rand()*1.14;
    const depth=width*(.72+rand()*.57);
    const y=x>-1&&z>-1? -2.54-rand()*2.21:
       x>0||z>0?-.44+rand()*4.95:
       far?-(r-15)*(.18+rand()*.26)+rand()*3.92:-3.66+rand()*5.13;
    if(far&&Math.max(x,z)>0&&Math.min(x,z)>-6)continue;
    put(x,z,width,depth,y,far?4:Math.floor(rand()*4));
    if(lots.length>=475)break;
  }
  // Three receding rings continue beyond the original street grid.
  // Lower districts open sight lines to a denser row of spires.
  for(let tier=0;tier<3;tier++){
    const radius=29+tier*9;
    for(let i=0;i<111+18*tier;i++){
      const angle=Math.PI*(.315+1.395*(i+.33*rand())/(111+18*tier));
      const r=radius+rand()*5.4,x=r*Math.cos(angle),z=r*Math.sin(angle);
      const height=r*(-.205+.078*rand())+3.45*Math.sin(4*angle+1.4*tier)+rand()*3.72;
      put(x,z,.62+rand()*.95,.57+rand()*.88,height,4);
    }
  }
  return lots;
}

export const parcels3D=parcels();
export function buildDistrict(o,windows,caps){
  const rand=randomFrom(seed+1);
  const window=(id,reverse=false)=>windows(id%24,.01,.96,reverse);
  const roof=i=>caps[i%16];
  // Three staggered shafts with a deep, luminous reveal. A dark front
  // shields the core, which is exposed again above the observation deck.
  function monolith(){
    const [x,z]=court,top=6.57;
    const B=(u,y,v,w,h,d,f,s=1,c=9)=>o.box(x+u,y,z+v,w,h,d,f,s,c);
    B(0,-2.97,0,6.86,12,6.58,1,1,roof(11));
    B(0,-2.81,0,6.42,.22,6.25,9,10,roof(6));
    B(0,-2.86,0,6.49,.051,6.29,12,15,12);
    B(-.25,top,-.39,3.28,24,3.16,1,3,roof(13));
    for(let i=0;i<10;i++){
      B(-.21,top-.24-i*1.41,1.21,.84,1.41,.32,window(8+i),9,1);
      B(1.38,top-.63-i*1.41,.25,.23,1.41,.76,9,window(21+i),1);
    }
    for(let s of [-1,1]){
      const high=s>0?top-.42:top+.26;
      B(-.21+s*1.1,high,.05,1.58,19,3.56,0,3,roof(0));
      B(-.21+s*1.1,high-.16,1.83,1.6,.087,.15,9,9,9);
      B(-.21+s*.374,high-.22,1.85,.044,16,.061,15,1,12);
      for(let j=0;j<7;j++){
        const u=-.21+s*(.53+.207*j);
        B(u,high-.3,1.845,.038,16,.052,9,1,9);
        if(j%3===0)B(u,high-.42,1.88,.013,1.56+j*.56,.028,7,9,1);
      }
      for(let k=0;k<8;k++){
        const y=high-.72-k*1.67;
        B(s*1.98-.24,y,-.04,.71,1.69,3.03,9,window(7+k,s>0),1);
        B(s*1.98-.24,y,-.04,.75,.098,3.11,1,0,1);
        B(-.21+s*1.17,y-.21,1.889,1.32,.08,.033,window(4+k),9,1);
      }
    }
    B(-.21,top-.12,1.45,.077,15,.04,12,12,12);
    B(-.23,top+.192,-.7,.4,.22,1.05,9,0,1);
    B(-.23,top+.99,-.7,.042,.86,.06,9,0,1);
    B(-.23,top+1,-.7,.057,.086,.07,13,13,13);
    for(const level of [3.51,3.14,-1.6]){
      B(-.15,level,0,4.93,.31,4.05,0,9,roof(1));
      B(-.15,level-.096,0,4.98,.039,4.1,level===3.51?12:7,15,10);
      B(-.15,level-.21,0,4.97,.049,4.09,15,1,10);
    }
    // Recessed charcoal screen. It occludes the central lit mullion
    // directly behind the open cuts of the three-piece monogram.
    B(-.21,2.827,1.974,2.16,2.31,.061,9,1,1);
    mementoMark(o,[x-.21,1.672,z+2.047],1.847);
    o.chunk();
  }
  // Radial floor plates, tapered curtain walls and caps. The long axes of
  // adjacent districts have separate alignments, textures and crown heights.
  function drum(x,y,z,rx,rz,h,N,rot,f,cap,tip=1) {
    const point=(i,top)=>{const a=rot+i*Math.PI*2/N,r=top?tip:1;
      return [x+rx*r*Math.cos(a),top?y:y-h,z+rz*r*Math.sin(a)]};
    for(let j=0;j<N;j++){
      const left=point(j+1,true),right=point(j,true);
      o.quad(left,right,point(j,false),point(j+1,false),typeof f==='function'?f(j):col(f));
      o.quad([x,y,z],right,left,[x,y,z],typeof cap==='number'?col(cap):cap);
    }
  }
  function skyline(x,z,W,D,top,i,k,form,cap){
    const c=i%4?15:12;
    const am=Math.min(W,D);
    if(form===0) {
      // Tapered, faceted observatory with a recessed service crown.
      for(let j=0;j<4;j++){
        const w=.43+j*.016,y=top-2.37*j;
        drum(x,y,z,W*w,D*w,2.38,9,i,a=>window(k+2*j+a%3),cap,.92);
        drum(x,y+.018,z,W*w,D*w,.062,9,i,j===0?c:9,cap);
      }
      drum(x,top+.29,z,.319*W,.319*D,.31,9,i,9,roof(k+7));
      drum(x,top+.33,z,.283*W,.283*D,.053,9,i,7,9);
      o.box(x,top+.79,z,.032,.58,.032,10,15,13);
    } else if(form===1) {
      // A twin gate with a high public concourse, notched piers and a void.
      for(const s of [-1,1]){
        const u=x+s*W*.316,level=top+(s*.28);
        for(let j=0;j<3;j++)o.box(u,level-j*3.2,z,W*.315,3.21,D*.78,window(k+j),window(k+j+2),cap);
        o.box(u-s*W*.139,level,z+D*.395,.034,7,.046,c,9,7);
        o.box(u,level+.039,z,W*.34,.081,D*.8,1,9,cap);
      }
      o.box(x,top-.62,z,W*.81,.38,D*.48,window(k+11),9,roof(k));
      o.box(x,top-.98,z,W*.81,.048,D*.52,7,c,1);
      o.box(x,top-2.81,z,W*.89,.21,D*.68,window(k+8),9,cap);
    } else if(form===2){
      // Alternating cantilevered banks of studios and an elevated terrace.
      for(let j=0;j<7;j++){
        const phase=.83*j+i,level=top-j*1.35;
        const u=x+Math.sin(phase)*W*.127,v=z+Math.cos(phase)*D*.13;
        o.box(u,level,v,W*.707,1.372,D*.705,window(k+j),window(k+j+1),cap);
        o.box(u,level+.014,v,W*.725,.102,D*.735,10,9,cap);
        if(j%3===0)o.box(u,level-.079,v,W*.727,.026,D*.739,c,7,cap);
      }
    } else {
      // Dorsal fins and a raked asymmetric crest.
      for(let j=0;j<5;j++){
        const u=x+W*.186*(j-2),high=top-.271*j;
        o.box(u,high,z,W*.177,10,D*(.93-j*.061),window(k+j),window(k+3),cap);
        o.box(u,high+.022,z,W*.18,.1,D*(.93-j*.061),9,1,10);
        if(j%2===0)o.box(u,high-.09,z+D*(.466-j*.0305),.016,am*.61,.016,c,9,9);
      }
    }
    o.box(x,top-8.98,z,W*.956,17,D*.948,window(k+1),window(k+3),cap);
    o.chunk();
  }
  // An angular bronze figure stands on the stepped sky court.
  function guardian(x,y,z,s,flip){
    function band(a,b,w,d,f){
      const p=([u,h,v],i,k,r)=>[x+s*(flip*u+i*w*r),y+h*s,z+s*(v+k*d*r)];
      const shape=[[-1,-1],[1,-1],[1,1],[-1,1]];
      for(let i=0;i<4;i++){
        const q=shape[i],n=shape[(i+1)%4];
        o.quad(p(b,...n,.7),p(b,...q,.7),p(a,...q,1),p(a,...n,1),col(i===2?f:9));
      }
    }
    for(const sign of [-1,1]){
      band([sign*.128,0,.026*sign],[sign*.071,.41,0],.068,.086,10);
      band([sign*.071,.41,0],[sign*.08,.69,-.027],.078,.07,10);
      band([sign*.232,.935,0],[sign*.277,.69,.11],.063,.052,10);
      band([sign*.277,.69,.11],[sign*.057,.797,.2],.058,.062,7);
    }
    band([0,.69,0],[0,1.02,0],.215,.146,10);
    band([0,1.02,.025],[0,1.233,.051],.118,.095,9);
    o.box(x,y+s*1.156,z+s*.136,.14*s,.016*s,.014*s,12,12,1);
    o.box(x,y+s*.87,z+s*.213,.021*s,.732*s,.021*s,7,7,6);
  }
  function courtDeck(x,z,W,D,top,i,k,cap){
    o.box(x,top-.65,z,W*.86,19,D*.86,window(k),window(k+4),cap);
    for(let j=0;j<3;j++)o.box(x,top-.126*j-.38,z,W*(.94-j*.094),.143,D*(.94-j*.094),j===1?7:9,1,cap);
    drum(x,top-.319,z,.308*W,.308*D,.082,12,0,10,1);
    drum(x,top-.247,z,.239*W,.239*D,.082,12,0,15,9);
    guardian(x,top-.245,z,Math.min(1.38,.49*Math.min(W,D)),i%2?1:-1);
    for(const a of [-1,1])for(const b of [-1,1]){
      o.box(x+a*W*.414,top-.057,z+b*D*.414,.036,.34,.036,9,10,6);
      o.box(x+a*W*.414,top-.04,z+b*D*.414,.054,.06,.054,12,7,12);
    }
    o.chunk();
  }
  monolith();
  courtDeck(court[0]-.36,court[1]+2.76,3.72,1.41,-1.34,2,4,roof(11));
  for(const [i,[x,z,w,d,top,form]] of parcels3D.entries()){
    const k=Math.floor(24*rand()),cap=roof(k),neon=i%6===0?12:i%4===0?15:7;
    const W=w*1.92,D=d*1.92;
    if(form===4){
      const size=Math.max(1.6,W*2.7);
      if(i%4===0){
        o.box(x,top+.56,z,W*.62,.61,D*.58,window(k+2),1,cap);
        o.box(x,top+.94,z,W*.16,.47,D*.15,9,7,9);
      }
      o.box(x,top,z,W,size,D,window(k),window(k+1),cap);
      o.box(x,top-size,z,W,16,D,window(k+5),window(k+2),cap);
      if(i%3===1)o.box(x,top+.16,z,.65*w,.2,d,9,1,9);
      if(i%5===1)o.box(x,top+.013,z,W,.061,D,7,9,9);
      o.chunk();continue;
    }
    const grand=w>1.16||d>1.16;
    if(grand&&(i===1||i%8===5||i===0)){
      courtDeck(x,z,W,D,top,i,k,cap);continue;
    }
    if(i%3!==2&&Math.min(W,D)>1.24){
      skyline(x,z,W,D,top,i,k,(i+form)%4,cap);continue;
    }
    const levels=grand?4:3;
    const spacing=grand?2.06+rand()*.69:1.77+rand()*.71;
    let base=top;
    for(let j=0;j<levels;j++,base-=spacing){
      const step=1-j/levels,shrink=grand?step*.41:.07;
      const a=W*(1-shrink),b=D*(1-shrink*.85),u=x+(W-a)*.39*(form%2?1:-1),v=z-(D-b)*.39;
      const f=window(k+j*3,j%2),s=window(k+j*3+1,i%2);
      o.box(u,base,v,a,spacing+.005,b,f,s,cap);
      if(j===0||grand){
        o.box(u,base+.029,v,a+.037,.103,b+.037,1,9,cap);
        o.box(u,base-.035,v,a+.049,.022,b+.049,neon,neon===12?15:7,1);
        if(form===0||form===2){
          for(let l=0;l<3;l++){
            const cx=u+(l-1)*a*.413;
            o.box(cx,base,v+b*.5,a*.043,spacing,.048,9,1,10);
          }
        }
        if(form===1||form===3)for(let l=1;l<4;l++){
          o.box(u,base-l*spacing/4,v,a+.029,.06,b+.026,9,1,10);
        }
      }
      if(grand&&j===0){
        o.box(u,top+.2,v,a*.71,.18,b*.67,1,0,roof(k+5));
        const antenna=.28+.64*rand();
        o.box(u+a*.18,top+antenna,v,.029,antenna,.028,1,10,0);
        o.box(u+a*.18,top+antenna,v,.051,.056,.054,13,13,13);
      }
      if(grand&&j===1){
        // A second independent lift tower on the lower podium, joined
        // by a suspended enclosed concourse within this parcel.
        const side=form%2?-1:1,hub=x+W*side*.343,bridge=base+.83;
        const summit=base+.52+rand()*2.46;
        o.box(hub,summit,z+D*.33,W*.214,summit-base,D*.26,window(k+4),window(k+6),roof(k+2));
        if(summit>bridge){
          o.box(x,bridge,z+D*.3,W*.75,.245,.21,window(k+8),9,10);
          o.box(x,bridge-.18,z+D*.3,W*.76,.048,.215,neon,9,1);
        }
      }
    }
    o.box(x,base,z,W,22,D,window(k+4),window(k+6),cap);
    o.chunk();
  }
  viaducts(o,[...permanent,...parcels3D]);
}
