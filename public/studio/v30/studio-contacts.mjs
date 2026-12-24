// Physical contacts shared by the GPU rig and the software worker.
// Units are metres. Both desks and both hands are evaluated on the actor clock.
const {sin,cos,PI,max,min,abs}=Math;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const ramp=(a,b,t)=>smooth((t-a)/(b-a));
const mix=(x,y,f)=>x+(y-x)*f;
const angle=(x,y,t)=>x+Math.atan2(sin(y-x),cos(y-x))*t;

export function chairPath(id,progress,initial,entry,facing,desk,device,other,time){
  // The same path runs backwards on departure. First walk to the near arm,
  // roll the chair out, transfer weight, swivel and only then roll to the desk.
  const approach=ramp(0,.193,progress),pull=ramp(.21,.475,progress);
  const pivot=ramp(.512,.786,progress),roll=ramp(.703,1,progress);
  const sit=ramp(.432,.667,progress),weight=ramp(.418,.645,progress);
  const grip=ramp(.061,.192,progress)*ramp(.533,.458,progress);
  const side=id?-1:1;
  const yaw=angle(angle(initial[3],facing,pull),mix(side*PI,other[2],device),pivot);
  const lift=(id?.057:.032)*sit;
  const cx=mix(mix(initial[0],id?1.31:-.383,pull),mix(desk[0],other[0],device),roll)+sin(yaw)*lift;
  const cz=mix(mix(initial[2],-1.534,pull),mix(desk[1],other[1],device),roll)+cos(yaw)*lift+.277*sin(PI*device);
  const offset=(id?.192:.133)-lift+.0029*sin(time*1.72)*roll;
  const x=mix(mix(entry[0],id?mix(1.372,1.296,pull):mix(-.678,-.601,pull),approach),cx+sin(yaw)*offset,weight);
  const z=mix(mix(entry[1],mix(id?-1.391:-1.466,-1.248,pull),approach),cz+cos(yaw)*offset,weight);
  const turn=facing-side*2.914*ramp(.012,.19,progress)*ramp(.59,.435,progress);
  // Near armrest in chair coordinates. The wrist follows its rotation
  // with the palm just above the 0.650 / 0.683 m padded top.
  const wrist=[cx-side*.258*cos(yaw)+.008*sin(yaw),id?.686:.719,cz+side*.258*sin(yaw)+.008*cos(yaw)];
  return {x,z,dir:angle(turn,yaw,weight),sit,chair:[cx,0,cz,yaw],grip,wrist,
    approach:ramp(.005,.085,progress)*ramp(.36,.188,progress),
    crouch:-.023*sin(PI*sit)-.013*grip};
}
const sequence=[0,2,1,0,1,3,2,0,1,2,0,3,1];
export function stroke(time,id,right,code,game){
  const u=time*(2.25+code*1.16+game*1.09)+(right?.47:0)+id*.79;
  const n=Math.floor(u),phase=u-n;
  return {finger:sequence[(n+id*3+(right?4:0))%sequence.length],
    depth:ramp(.08,.38,phase)*ramp(.89,.51,phase),phase};
}
export function mousePath(t,id,mixAmount,game) {
  // A fast sweep, fine adjustment and a hold on the same target during click.
  const p=t*(game?2.16:1.04)+id*2.4,i=Math.floor(p),u=ramp(.055,.719,p-i);
  const goal=k=>[.034*sin(k*2.23)+.011*sin(4.171*k),.023*sin(1.38*k+.6)];
  const a=goal(i),b=goal(i+1),f=1+.39*game;
  return [mixAmount*(-.009+mix(a[0],b[0],u)*f),mixAmount*(.038+mix(a[1],b[1],u)*f),
    ramp(.71,.804,p-i)*ramp(.96,.85,p-i)];
}

// The caps in the two baked meshes have independent vertices. Weld only
// equivalent positions for the connected-component lookup, keeping UV seams.
function capGroups(mesh){
  const {indices,local}=mesh,parent=new Int32Array(local.length/4),seen=new Map();
  for(let i=0;i<parent.length;i++){
    const hash=Math.round(local[4*i]*1e4)*1e5+Math.round(local[4*i+2]*1e4);
    if(!seen.has(hash))seen.set(hash,i);
    parent[i]=seen.get(hash);
  }
  function root(i){
    while(parent[i]!==i)i=parent[i]=parent[parent[i]];
    return i;
  }
  for(let i=0;i<indices.length;i+=3){
    const first=root(indices[i]);
    parent[root(indices[i+1])]=first;
    parent[root(indices[i+2])]=first;
  }
  const caps=new Map();
  for(let i=0;i<parent.length;i++){
    const k=root(i),j=4*i;
    if(!caps.has(k))caps.set(k,{xs:Infinity,xe:-Infinity,zs:Infinity,ze:-Infinity,top:0,verts:[],down:0});
    const cap=caps.get(k);
    cap.xs=min(cap.xs,local[j]);cap.xe=max(cap.xe,local[j]);
    cap.zs=min(cap.zs,local[j+2]);cap.ze=max(cap.ze,local[j+2]);
    cap.top=max(cap.top,local[j+1]);cap.verts.push(j+1);
  }
  return [...caps.values()];
}
const fingertipBones=[11,13,15,17,25,27,29,31];
export function prepareKeys(rigs,parts){
  for(const mesh of parts){
    if(mesh.part<16)continue;
    const rig=rigs[mesh.part-16],pads=fingertipBones.map(()=>[]);
    for(let i=0;i<rig.n;i++){
      const index=fingertipBones.indexOf(rig.id[4*i]);
      if(index<0)continue;
      pads[index].push([rig.pos[i*3]/16384,rig.pos[i*3+1]/16384,rig.pos[i*3+2]/16384]);
    }
    rig.input={pads,presses:[],mesh,caps:capGroups(mesh)};
    mesh.changed=true;
  }
}
function lowest(palette,id,vertices){
  let x=0,y=Infinity,z=0;
  const j=id*12;
  for(const [a,b,c] of vertices){
    const height=palette[j+4]*a+palette[j+5]*b+palette[j+6]*c+palette[j+7];
    if(height>=y)continue;
    y=height;x=palette[j]*a+palette[j+1]*b+palette[j+2]*c+palette[j+3];
    z=palette[j+8]*a+palette[j+9]*b+palette[j+10]*c+palette[j+11];
  }
  return [x,y,z];
}
function nearest(caps,x,z){
  let best=null,score=.000625;
  for(const cap of caps){
    const dx=max(0,cap.xs-x,x-cap.xe),dz=max(0,cap.zs-z,z-cap.ze);
    if(dx*dx+dz*dz<score){score=dx*dx+dz*dz;best=cap}
  }
  return best;
}
// Apply only the final millimetres of contact. The two-bone solver does the
// reach. This small affine correction is zero at the elbow and full at the
// wrist, so the sleeve and cuff stay attached to the palm.
function contactOffset(rig,wrist,dy){
  const m=rig.palette,base=(wrist-1)*12;
  const bind=j=>{
    const v=rig.inv[j];
    return [0,1,2].map(n=>-v[n]*v[3]-v[n+4]*v[7]-v[n+8]*v[11]);
  };
  const a=bind(wrist-1),b=bind(wrist);
  const axis=b.map((v,k)=>v-a[k]),gain=dy/axis.reduce((s,v)=>s+v*v,0);
  for(let i=0;i<3;i++){
    m[base+4+i]+=gain*axis[i];
    m[base+7]-=gain*a[i]*axis[i];
  }
  for(let i=wrist;i<wrist+11;i++)m[i*12+7]+=dy;
}
export function touchKeys(rig,id,time,active,mouse,code,game,click){
  const board=rig.input;
  if(!board)return;
  const {mesh,caps,pads,presses}=board;
  if(presses.length){
    for(const key of presses){
      for(const y of key.verts)mesh.world[y]=mesh.local[y];
      key.down=0;
    }
    presses.length=0;mesh.changed=true;
  }
  if(active<.001)return;
  for(let hand=0;hand<2;hand++){
    const right=hand===0,wrist=right?9:23,grip=right?mouse:0;
    const {finger,depth}=stroke(time,id,right,code,game);
    const [x,y,z]=lowest(rig.palette,wrist+2+(grip>.5?0:2*finger),pads[4*hand+(grip>.5?0:finger)]);
    if(!Number.isFinite(y))continue;
    const cap=nearest(caps,x,z),touch=ramp(.77,.969,depth);
    const level=cap?cap.top-.0031*touch+.0088*(1-ramp(.02,.81,depth)):.765;
    const correction=mix(level,.772-.002*click,grip)-y;
    const ready=ramp(.8,1,active)*(1-4*grip*(1-grip));
    const dy=max(-.036,min(.026,correction))*ready;
    if(abs(dy)>.00001)contactOffset(rig,wrist,dy);
    if(cap && grip<.06 && touch>0 && abs(y+dy-level)<.0017){
      cap.down=.0031*touch;
      for(const v of cap.verts)mesh.world[v]=mesh.local[v]-cap.down;
      presses.push(cap);mesh.changed=true;
    }
  }
}

// Timed reactions use the same event envelopes as the gestures and props.
// They act on the neck and spine before the hand IK, never on the root height.
export function bodyLanguage(p,state,id){
  const {act:t=0,action,travel,p:place,gain=1}=state;
  if(travel||!action||gain<=0)return p;
  const hand=id?-1:1;
  const cue=(period,offset,rise,stay,fall)=>{
    const u=(t+period-offset)%period;
    return ramp(0,rise,u)*ramp(rise+stay+fall,rise+stay,u);
  };
  const react=(yaw,bow,tilt,lean)=>{
    p.yaw+=gain*yaw;p.bow+=gain*bow;
    p.tilt+=gain*tilt;p.lean+=gain*lean;
  };
  switch(action){
    case 'work':
    case 'code': {
      // Read the next line, glance at the keys, return to the screen.
      const scan=cue(id?4.7:5.1,.23,1.58,.12,.43);
      const down=cue(id?7.4:6.8,3.55,.28,.37,.45)*(1-p.peek);
      react(-.081*scan*hand,.148*down,.021*down*hand,.024*scan);
      break;
    }
    case 'design':
    case 'devices': {
      const review=p.penPause||cue(4.29,2.4,.4,.32,.6);
      react(.048*hand*sin(2.71*t)*(1-review),.068-.092*review,.041*hand*review,.038-.055*review);
      break;
    }
    case 'collect':
    case 'load':
    case 'brew':
    case 'coffee': {
      const lift=cue(5.04,(state.barista?1.26:0)-id*.12+.51,.55,.18,.61);
      const look=action==='coffee'?lift:1-p.serve;
      react(-hand*.049*look,.087*look,.024*hand*p.serve,.035*look);
      break;
    }
    case 'snack':
      react(-.027*hand*p.bite,.02*p.chew,.033*hand*p.bite,.045*p.bite);
      break;
    case 'relax': {
      const settle=ramp(0,1.07,t);
      react(-.061*hand*settle,-.096*settle,.06*hand*settle,-.072*settle);
      break;
    }
    case 'phone': {
      const read=cue(id?1.72:2.33,.81,.19,.36,.33);
      react(.036*read,.054*read,.018*hand*read,.018*read);
      break;
    }
    case 'meeting':
    case 'brainstorm': {
      const agree=cue(4.41,1.76+id*.53,.19,.047,.31);
      const hear=action==='meeting'?1-p.meeting:p.listen;
      react(0,.098*agree*hear,-.046*hand*hear,.052*hear);
      break;
    }
    case 'game':
      react(0,.04*p.flinch,-.048*p.flinch*hand,.028*cue(2.11,1.31,.39,.083,.32));
      break;
    case 'music':
    case 'vibe':
      react(-.04*p.adjust,.034*sin(p.beat-.42),-.037*cos(.5*p.beat),-.021*p.adjust);
      break;
    case 'think': {
      const gaze=cue(4.1,.27,.54,1.13,.97);
      react(.152*hand*gaze,-.084*gaze,.052*hand*gaze,-.02*gaze);
      break;
    }
    case 'bathroom':
    case 'smoke':
      if(place.job==='handle')react(.08*hand,.14,-.035*hand,.067);
      break;
    case 'stretch':
      react(.083*p.side,-.087*p.stretch,-.055*p.side,-.039*p.stretch);
      break;
    case 'wave': {
      const hello=cue(id?3.98:3.58,.19,.23,.09,.38);
      react(0,.082*hello,-.044*hand*hello,.051*hello);
      break;
    }
    case 'selfie':
      react(-.034*p.selfie,.043*p.shutter,.039*hand*p.selfie,.038*p.selfie);
      break;
    case 'meditate':
      react(0,.038*(1-p.breath),0,-.021*p.breath);
      break;
  }
  return p;
}
