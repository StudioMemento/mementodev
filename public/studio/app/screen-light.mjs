// Display spill. Representative RGB from the six portfolio exposures, balanced
// against the existing baked tungsten backlight. No GPU readback per frame.
const cues=[4.6,3.1,3.8,3.5,4.2,3.7];
const light=[[19,8,2],[23,11,3],[4,6,9],[3,5,8],[6,10,26],[8,6,24]];
const cycle=cues.reduce((a,b)=>a+b,0);
export function portfolioSpill(seconds, reduced) {
  let t=(reduced?3.4:seconds)%cycle,i=0;
  while(i<cues.length-1 && t>=cues[i])t-=cues[i++];
  const a=light[i],b=light[(i+1)%light.length];
  const k=Math.max(0,1-(cues[i]-t)/(i%2?.74:.38));
  if(!k)return a;
  const w=k*k*(3-2*k);
  return a.map((v,j)=>v+w*(b[j]-v));
}

// Software: intersect an oriented wall exactly once per pose. Each accepted
// pixel must already belong to the wall in the scene depth buffer. This avoids
// spill on the TV bezel, plants and furniture and never changes the baked atlas.
export function createWallBounce(){
  let key='', count=0, indices=new Uint32Array(0), weights=new Float32Array(0);
  function prepare(c,z){
    count=0;
    const {w,h,right:r,up:u,back:b,offset:[a,d],eyeDepth:e,slope,base}=c;
    const x0=r[0]*a+u[0]*d+b[0]*e, y0=r[1]*a+u[1]*d+b[1]*e,z0=r[2]*a+u[2]*d+b[2]*e;
    if(z0 < -3.04 && slope>.1)return;
    const wall=-3.0404;
    let xMin=w,xMax=0,yMin=h,yMax=0;
    for(const x of [-.98,1.73])for(const y of [.72,2.69]){
      const depth=e-(b[0]*x+b[1]*y+b[2]*wall);
      if(depth<.035)return;
      const k=.5*h/(base+slope*depth);
      const screenX=.5*w+(r[0]*x+r[1]*y+r[2]*wall-a)*k;
      const screenY=.5*h-(u[0]*x+u[1]*y+u[2]*wall-d)*k;
      xMin=Math.min(xMin,screenX);xMax=Math.max(xMax,screenX);
      yMin=Math.min(yMin,screenY);yMax=Math.max(yMax,screenY);
    }
    const l=Math.max(0,Math.floor(xMin)),t=Math.max(0,Math.floor(yMin));
    const end=Math.min(w,Math.ceil(xMax)),bottom=Math.min(h,Math.ceil(yMax));
    if(end<=l||bottom<=t)return;
    const capacity=(end-l)*(bottom-t);
    if(capacity>indices.length){
      const size=Math.ceil(capacity/65536)*65536;
      indices=new Uint32Array(size);weights=new Float32Array(size);
    }
    for(let y=t;y<bottom;y++){
      const v=1-(2*y+1)/h;
      for(let x=l;x<end;x++){
        const j=w*y+x, nd=z[j];
        if(nd<-1e8)continue;
        const dep=(1-base*nd)/(1+slope*nd), s=base+slope*dep, q=(2*x+1-w)/h;
        if(Math.abs(z0+s*(r[2]*q+u[2]*v)-dep*b[2]-wall)>.0022)continue;
        const dx=Math.abs(x0+s*(r[0]*q+u[0]*v)-dep*b[0]-.374)-.731;
        const dy=Math.abs(y0+s*(r[1]*q+u[1]*v)-dep*b[1]-1.722)-.419;
        const dist=Math.sqrt(Math.max(0,dx)**2+Math.max(0,dy)**2);
        if(dist>.55)continue;
        indices[count]=4*j; weights[count++]=Math.exp(-7.8*dist);
      }
    }
  }
  return (c,rgb,depth)=>{
    const pose=[c.w,c.h,c.base,c.slope,c.inside,...c.offset,c.eyeDepth,...c.back,...c.up].join('/');
    if(pose!==key){prepare(c,depth);key=pose}
    const [r,g,b]=portfolioSpill(c.seconds,c.reduced);
    for(let i=0;i<count;i++){
      const j=indices[i],f=weights[i];
      rgb[j]+=r*f;rgb[j+1]+=g*f;rgb[j+2]+=b*f;
    }
  };
}
