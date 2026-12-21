// Memento · Seta. The geometry, lens shader and moving lettering originate
// from the supplied V5. No 3D framework or third-party assets are loaded.
import {forms,depths,bevels,labels,slugs} from './seta-forms.mjs';
const surface=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,round(w));c.height=max(1,round(h));return c};
function pageNumber(value){
 const n=typeof value==='number'?value:slugs.indexOf(value);
 if(!Number.isInteger(n)||n<0||n>=slugs.length)throw new RangeError('Section must be an index from 0 to 4 or its slug.');
 return n
}
const language=value=>/^en(?:-|$)/i.test(value||'')?1:0;

const TAU=Math.PI*2, PI=Math.PI, {sin,cos,abs,min,max,sqrt,floor,ceil,round,pow,exp}=Math;
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=x=>(x=clamp(x),x*x*(3-2*x)),step=(a,b,x)=>smooth((x-a)/(b-a));
// Integral of a smooth velocity ramp. Zero velocity and acceleration at
// rest, without a speed surge at mid-travel.
function ease(x){
 const r=.33,t=clamp(x),u=min(t,1-t)/r;
 const s=u<1?r*u*u*u*(1-.5*u):min(t,1-t)-.5*r;
 return t<.5?s/(1-r):1-s/(1-r)
}
const fract=x=>x-floor(x), cycle=i=>(i%5+5)%5;
const seeded=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const black='#090909';
function vignette(g,x,y,r,colors,ratio=1){
 g.save();g.translate(x,y);g.scale(1,ratio);
 const fill=g.createRadialGradient(0,0,0,0,0,r);
 for(let [f,c]of colors)fill.addColorStop(f,c);
 g.fillStyle=fill;g.fillRect(-r,-r,2*r,2*r);g.restore()
}
// Atmosphere, specular reflection and luminous edge in linear animation time.
const tones=[
 [[99,38,12],[1,.99,.97],[1,.32,.094]],
 [[39,53,67],[.91,.975,1.04],[1,.42,.159]],
 [[60,41,77],[1.01,.967,1.07],[1,.56,.395]],
 [[12,55,87],[.88,.979,1.085],[.30,.73,1.0]],
 [[110,26,12],[1.03,.96,.93],[1,.245,.088]]
];
function tint(frame,channel) {
 const {a,b,u}=frame;
 return tones[a][channel].map((v,i)=>mix(v,tones[b][channel][i],u))
}
function base(g,w,h,coat=black){g.fillStyle=coat;g.fillRect(0,0,w,h)}
// Inverse contour length per pair, measured offline on two soft coverage
// masks. A cubic interpolant keeps openings and closing details continuous.
// Index = 5 * source + destination. Reverse travel reads the same curve.
const contourTimes={
 1:[0, 0.02858, 0.05636, 0.08287, 0.10787, 0.1315, 0.15404, 0.17594, 0.19767, 0.21987, 0.24342, 0.26978, 0.30104, 0.33873, 0.38117, 0.42533, 0.46995, 0.51462, 0.55919, 0.60345, 0.64691, 0.68771, 0.72338, 0.75393, 0.78117, 0.80661, 0.83132, 0.85605, 0.88144, 0.90815, 0.93678, 0.96752, 1],
 2:[0, 0.03172, 0.062, 0.09033, 0.11664, 0.14131, 0.16492, 0.18813, 0.21172, 0.23673, 0.26471, 0.29758, 0.33644, 0.37944, 0.42411, 0.46935, 0.51437, 0.55851, 0.60132, 0.6425, 0.68089, 0.71463, 0.74361, 0.76917, 0.79275, 0.81545, 0.83806, 0.86119, 0.88543, 0.91126, 0.93904, 0.96877, 1],
 7:[0, 0.03554, 0.06884, 0.09956, 0.12813, 0.15544, 0.18234, 0.20976, 0.23874, 0.27053, 0.30611, 0.34469, 0.38403, 0.42283, 0.46099, 0.49875, 0.53637, 0.57385, 0.61089, 0.64685, 0.68073, 0.71157, 0.7393, 0.76473, 0.78869, 0.81187, 0.83486, 0.85823, 0.88258, 0.90859, 0.93685, 0.96749, 1],
 8:[0, 0.03377, 0.06544, 0.09468, 0.12193, 0.14784, 0.17308, 0.19823, 0.22395, 0.25107, 0.28061, 0.31336, 0.34887, 0.38563, 0.42274, 0.46019, 0.49829, 0.53739, 0.57778, 0.61969, 0.66283, 0.70523, 0.74295, 0.77429, 0.80076, 0.8243, 0.84643, 0.86828, 0.89081, 0.91481, 0.94096, 0.96949, 1],
 13:[0, 0.03193, 0.06236, 0.09077, 0.11715, 0.14193, 0.16565, 0.18883, 0.21201, 0.23591, 0.26144, 0.28974, 0.32181, 0.3574, 0.39524, 0.43452, 0.47508, 0.51683, 0.55966, 0.6034, 0.64771, 0.69109, 0.72978, 0.76189, 0.78917, 0.81367, 0.83695, 0.86009, 0.88402, 0.90956, 0.9374, 0.9677, 1],
 14:[0, 0.03012, 0.05835, 0.08406, 0.10724, 0.12833, 0.14793, 0.16665, 0.18507, 0.20381, 0.22362, 0.24545, 0.27047, 0.30018, 0.3351, 0.37354, 0.41311, 0.45288, 0.49261, 0.5323, 0.572, 0.61172, 0.65125, 0.68948, 0.72485, 0.75726, 0.78809, 0.81887, 0.85069, 0.88431, 0.92037, 0.95917, 1],
 15:[0, 0.03292, 0.06366, 0.09168, 0.11713, 0.14076, 0.16351, 0.18644, 0.21086, 0.23858, 0.27185, 0.31163, 0.35478, 0.39753, 0.43879, 0.4786, 0.5173, 0.55534, 0.59314, 0.63098, 0.66837, 0.70339, 0.73418, 0.76116, 0.78569, 0.809, 0.83203, 0.85551, 0.88016, 0.90662, 0.93548, 0.96681, 1],
 19:[0, 0.02434, 0.04752, 0.06941, 0.09018, 0.11017, 0.12988, 0.14984, 0.17059, 0.1928, 0.21726, 0.24533, 0.279, 0.31996, 0.36526, 0.40988, 0.45255, 0.49357, 0.53331, 0.57202, 0.60984, 0.64671, 0.68208, 0.71496, 0.74508, 0.77329, 0.80089, 0.82906, 0.85871, 0.89045, 0.92475, 0.96155, 1],
 20:[0, 0.04093, 0.07967, 0.11569, 0.14955, 0.18214, 0.21427, 0.24695, 0.2815, 0.31892, 0.35837, 0.39797, 0.4368, 0.47474, 0.51196, 0.5488, 0.58569, 0.62296, 0.66027, 0.69563, 0.72677, 0.75368, 0.77757, 0.79951, 0.82034, 0.84068, 0.86102, 0.88181, 0.9034, 0.92604, 0.94979, 0.97453, 1],
 21:[0, 0.0366, 0.07159, 0.10454, 0.13565, 0.16551, 0.19473, 0.22417, 0.25503, 0.28866, 0.32555, 0.36429, 0.40314, 0.44143, 0.47908, 0.51629, 0.55336, 0.59062, 0.62827, 0.66589, 0.70169, 0.73375, 0.76206, 0.78762, 0.81146, 0.83436, 0.85687, 0.8794, 0.90224, 0.92563, 0.94971, 0.97452, 1]
};
function shapeTime(a,b,f){
 if(a===b||f<=0||f>=1)return f;
 const row=contourTimes[5*a+b];
 if(!row)return 1-shapeTime(b,a,1-f);
 const x=f*32,j=floor(x),t=x-j;
 const l=row[j],r=row[j+1],A=j?row[j-1]:2*l-r,B=j<31?row[j+2]:2*r-l;
 const m0=(r-A)*.5,m1=(B-l)*.5;
 return l+t*(m0+t*(3*(r-l)-2*m0-m1+t*(2*(l-r)+m0+m1)))
}
// The camera movement is locked to the central axis.
function between(a,b,f){
 a=cycle(a);b=cycle(b);
 return {a,b,f,u:mix(f,smooth(f),.12),shape:shapeTime(a,b,f),travel:sin(f*PI)**2}
}
export function phase(p){return between(floor(p),floor(p)+1,fract(p))}

// A direct two-field blend. Local compensation only where the two rims
// separate keeps thin struts connected without introducing a third shape.
function morphWeights(a,b,t){
 const arc=4*t*(1-t);
 return [1-t,t,.309*arc*sqrt(arc),-.028*arc]
}
function makeDistances(n,span){
 const scale=span*2/(n-1),buf=()=>new Float32Array(n*n),bank=[],filtered=[];
 // Pre-filter ridges in the field, progressively rounding the metal as it flows.
 function soften(g){
  const A=g.slice(),B=buf(),r=16;
  for(let pass=0;pass<6;pass++){
   const src=pass%2?B:A,dst=pass%2?A:B;
   const inc=pass%2?n:1;
   for(let j=0;j<n;j++){
    const start=pass%2?j:j*n;
    let sum=src[start]*(r+1);
    for(let i=1;i<=r;i++)sum+=src[start+i*inc];
    for(let i=0;i<n;i++){
     dst[start+i*inc]=sum/(2*r+1);
     sum+=src[start+min(n-1,i+r+1)*inc]-src[start+max(0,i-r)*inc]
    }
   }
  }
  for(let i=0;i<A.length;i++)A[i]-=.013;
  return A
 }
 function field(i){
  if(bank[i])return bank[i];
  const grid=buf();
  const edges=[];
  for(const ring of forms[i].flat()){
   for(let j=0;j<ring.length;j++){
    const [x,y]=ring[j],[x1,y1]=ring[(j+1)%ring.length],dx=x1-x,dy=y1-y;
    edges.push(x,y,dx,dy,1/(dx*dx+dy*dy),y1,dy?dx/dy:0)
   }
  }
  // The inside test only changes at crossings along a scanline.
  const es=new Float64Array(edges),len=es.length,cut=new Float64Array(len/7);
  for(let row=0;row<n;row++){
   const y=row*scale-span;
   let m=0;
   for(let k=0;k<len;k+=7){
    if((es[k+1]>y)!==(es[k+5]>y))cut[m++]=es[k]+(y-es[k+1])*es[k+6]
   }
   cut.subarray(0,m).sort();
   let index=0,sign=1;
   for(let col=0;col<n;col++){
    const x=col*scale-span;
    while(index<m&&cut[index]<=x){sign=-sign;index++}
    grid[row*n+col]=sign
   }
  }
  // An edge farther than the closest plus the tile diameter cannot win
  // anywhere in the tile. The resulting signed distances stay exact.
  const tile=18,offset=.5*(tile-1),diameter=scale*tile*Math.SQRT2;
  const ds=new Float64Array(len),short=new Float64Array(len);
  for(let j=0;j<n;j+=tile)for(let l=0;l<n;l+=tile){
   const cx=(l+offset)*scale-span,cy=(j+offset)*scale-span;
   let nearest=30,ns=0;
   for(let k=0;k<len;k+=7){
    const u=cx-es[k],v=cy-es[k+1],dx=es[k+2],dy=es[k+3];
    const t=min(1,max(0,(u*dx+v*dy)*es[k+4])),p=u-dx*t,q=v-dy*t;
    ds[k]=p*p+q*q;nearest=min(nearest,ds[k])
   }
   const limit=(sqrt(nearest)+diameter)**2;
   for(let k=0;k<len;k+=7)if(ds[k]<=limit){
    for(let b=0;b<5;b++)short[ns++]=es[k+b]
   }
   const hi=min(n,j+tile),right=min(n,l+tile);
   for(let row=j;row<hi;row++){
    const y=row*scale-span;
    for(let col=l;col<right;col++){
     const x=col*scale-span;
     let d=30;
     for(let k=0;k<ns;k+=5){
      const u=x-short[k],v=y-short[k+1],dx=short[k+2],dy=short[k+3];
      const t=min(1,max(0,(u*dx+v*dy)*short[k+4])),p=u-dx*t,q=v-dy*t;
      d=min(d,p*p+q*q)
     }
     grid[row*n+col]*=sqrt(d)
    }
   }
  }
  filtered[i]=soften(grid);return bank[i]=grid
 }
 const out=buf();
 function blend(a,b,f){
  if(f<=0)return field(a);
  if(f>=1)return field(b);
  const x=field(a),y=field(b),[A,B,soft,bias]=morphWeights(a,b,f);
  const m=step(.02,.31,min(f,1-f)),l=filtered[a],r=filtered[b];
  for(let i=0;i<out.length;i++){
   const p=mix(x[i],l[i],m),q=mix(y[i],r[i],m),diff=p-q;
   out[i]=A*p+B*q-soft*(sqrt(diff*diff+.018)-.134164)+bias
  }
  return out
 }
 // Sample the evolving contour on a coarser lattice to keep the visual
 // centre fixed while negative spaces open and close, without a GPU readback.
 const prev=new Float32Array(n);
 function centre(a,b,f,xx,xy,yx,yy){
  const A=field(a),B=field(b),L=filtered[a],R=filtered[b];
  const [wa,wb,soft,bias]=morphWeights(a,b,f),smoothness=step(.02,.31,min(f,1-f));
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  function crossing(x,y){
   const X=xx*x+xy*y,Y=yx*x+yy*y;
   minX=min(minX,X);maxX=max(maxX,X);minY=min(minY,Y);maxY=max(maxY,Y)
  }
  const pitch=3;
  for(let j=0;j<n;j+=pitch){
   let last=0;
   for(let i=0;i<n;i+=pitch){
    const idx=j*n+i;
    const left=mix(A[idx],L[idx],smoothness),right=mix(B[idx],R[idx],smoothness),diff=left-right;
    const d=wa*left+wb*right-soft*(sqrt(diff*diff+.018)-.134164)+bias;
    if(i>0&&((last<=0)!==(d<=0)))crossing((i-pitch*d/(d-last))*scale-span,j*scale-span);
    if(j>0&&((prev[i]<=0)!==(d<=0)))crossing(i*scale-span,(j-pitch*d/(d-prev[i]))*scale-span);
    last=d;prev[i]=d
   }
  }
  return [(minX+maxX)*.5,(minY+maxY)*.5]
 }
 return {field,blend,filtered,centre}
}

/* Same camera, SDF, bevels and light rig on WebGL2. No dependencies or network. */
const vertexSource=`#version 300 es
out vec2 q;
void main(){
 vec2 a=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;
 gl_Position=vec4(a,0.,1.);q=a*1.46;
}`;
const fragmentSource=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 q;
uniform vec3 sampleStep;
out vec4 fragColor;
uniform mat3 spin;
uniform vec3 metalTint, edgeTint;
uniform sampler2D formA,formB,studio;
uniform float rounding;
uniform vec4 weights;  // source, destination, local compensation, bias
uniform vec4 optics;   // depth, radius, footprint, travel
uniform vec4 key;      // key x, key y, strip, intensity
float field(vec2 p){
 vec2 uv=.5+p*(400./(401.*2.88));
 if(any(greaterThan(abs(uv-.5),vec2(.5))))return .30;
 vec4 dA=textureLod(formA,uv,0.),dB=textureLod(formB,uv,0.);
 vec2 v=mix(dA.rg,dA.ba,rounding),w=mix(dB.rg,dB.ba,rounding);
 vec2 d=(vec2(dot(v,vec2(256.,1.)),dot(w,vec2(256.,1.)))/257.-.5)*3.5;
 float diff=d.x-d.y;
 return dot(d,weights.xy)-weights.z*(sqrt(diff*diff+.018)-.134164)+weights.w;
}
float grain(vec2 p){
 vec3 v=fract(vec3(floor(p*766.),.34)*vec3(.1031,.1069,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z)-.5;
}
vec4 sampleGlass(vec2 q){
 float D=optics.x,B=optics.y,edge=optics.z,T=optics.w;
 vec2 dir=-vec2(spin[0].z,spin[1].z)/spin[2].z;
 vec2 xy=inverse(mat2(spin))*q-dir*D;
 float sd=field(xy),slope=length(dir),z=D,alpha=1.;
 if(sd>2.*D*slope+edge)return vec4(0.);
 vec3 N=vec3(0.,0.,1.);
 float fac=0.;
 if(sd>-B){
  float gap=1.;
  for(int i=0;i<26;i++){
   gap=length(max(vec2(sd+B,abs(z)-D+B),0.))-B;
   if(gap<edge*.205||z<=-D)break;
   float adv=max(edge*.28,max(sd/(slope+.0001),gap*spin[2].z)*.982);
   if(z-adv<-D-edge)return vec4(0.);
   z-=adv;xy+=dir*adv;sd=field(xy);
  }
  if(gap>edge)return vec4(0.);
  vec2 e=vec2(.0052+.032*T,0.);
  vec2 G=vec2(field(xy+e.xy)-field(xy-e.xy),field(xy+e.yx)-field(xy-e.yx));
  vec2 bevel=normalize(vec2(max(0.,sd+B),max(0.,abs(z)-D+B)*sign(z))+vec2(0.,1.e-7));
  fac=bevel.x;N=vec3(fac*G/max(length(G),1.e-6),bevel.y);
  alpha=clamp(1.58-gap/edge*1.6,0.,1.);
 }
 N.xy+=N.z*vec2(.038*xy.x+.015*xy.y,.04*xy.y+.012*xy.x);
 vec3 n=spin*N;
 float nv=clamp(n.z,0.,1.),fp=pow(1.-nv,3.);
 vec2 r=n.xy*2.*nv+vec2(.13,.16)*q+key.xy;
 vec2 sky=textureLod(studio,clamp(.5+.5*r,0.,1.),0.).rg*512.;
 float h=q.y-.61*q.x+.15*xy.y+key.z;
 vec4 b=vec4(h)+vec4(-.715,.589,.77,-.321);
 float core=3.+dot(vec4(91.,32.,24.,47.),1./(1.+vec4(10.,32.,285.,145.)*b*b));
 float cut=clamp((B+sd+.008)*129.,0.,1.);
 float metal=core*(1.-.81*fac)+sky.x*(.084+cut*.86)+grain(xy)*(10.+cut*3.);
 float sides=1.-min(1.,abs(z)/(D-B+.003));
 float lane=abs(z)-.025,pipeLight=1./(1.+1600.*lane*lane);
 float blurZ=min(.067,edge*1.14/max(.06,nv));
 float seam=(1.-smoothstep(max(0.,.015-blurZ),.015+blurZ,abs(z)))*min(1.,.026/blurZ);
 float line=1./(1.+80000.*(sd+B+.009)*(sd+B+.009));
 float stripe=1.-smoothstep(D-B-.009,D-B+.003,abs(z));
 float neutral=metal*(1.-.54*stripe)+fp*90.*(1.-.64*stripe)+line*57.+seam*61.+pipeLight*stripe*4.5;
 float gold=(sky.y*(.11+.74*fac*(1.-.7*stripe))+stripe*(seam*248.+pipeLight*66.+sides*15.+8.)+pow(max(0.,-q.y+.46*q.x-.13),2.)*46.+cut*19.)*(1.+T*.76);
 vec3 color=neutral*metalTint+gold*edgeTint;
 color+=vec3(1.,.34,.11)*stripe*seam*98.;
 float film=(1.-fac)*(1.-stripe)*(1.-.83*T)*smoothstep(0.,.034,-sd);
 float coverage=alpha*(1.-.515*film);
 return vec4(clamp(color*(key.w/255.),0.,1.)*coverage,coverage);
}
void main(){
 // A rotated grid preserves the fine bevel and the light travelling in the seam.
 vec2 p=q+sampleStep.xy;
 float pm=sampleStep.z;
 vec2 a=vec2(.375,.125)*pm,b=vec2(.125,-.375)*pm;
 fragColor=.25*(sampleGlass(p+a)+sampleGlass(p-a)+sampleGlass(p+b)+sampleGlass(p-b));
}`;
function packField(grid,soft){
 const data=new Uint8Array(grid.length*4);
 for(let i=0;i<grid.length;i++){
  const w=round(clamp(.5+grid[i]/3.5)*65535);
  const m=round(clamp(.5+soft[i]/3.5)*65535);
  data[i*4]=w>>>8;data[i*4+1]=w&255;data[i*4+2]=m>>>8;data[i*4+3]=m&255
 }
 return data
}
// The light-field, title and optical solid share one hardware surface. Upload
// only two curves per frame. Copies at different offsets are instanced on GPU.
const silkVertex=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D curve;
uniform vec2 scale,centre,screen;
uniform vec4 line; // clock, amplitude, weight and size
uniform int threads,count;
uniform float density;
out float across;
out float luminance;
out vec2 pos;
vec2 locationAt(int i,vec3 coeff){
 vec3 p=texelFetch(curve,ivec2(0,i),0).xyz*coeff.x+
        texelFetch(curve,ivec2(1,i),0).xyz*coeff.y+
        texelFetch(curve,ivec2(2,i),0).xyz*coeff.z;
 return scale*p.xy/(1.-.14*p.z);
}
void main(){
 float s=(2.*float(gl_InstanceID)/float(threads-1)-1.)*line.y;
 float lobe=pow(.5+.5*cos(s*5.7+line.x),4.);
 float flash=pow(.5+.5*sin(s*10.67+line.x*.9),8.);
 float energy=(.112+.167*lobe+.164*flash+.078*pow(abs(s),8.))*line.z;
 vec3 coeff=vec3(1.,s,s*s);
 int index=(gl_VertexID/2)%count;
 vec2 before=locationAt((index+count-1)%count,coeff);
 vec2 after=locationAt((index+1)%count,coeff);
 vec2 v=after-before;
 vec2 normal=vec2(-v.y,v.x)/max(.001,length(v));
 pos=locationAt(index,coeff);
 across=float(gl_VertexID%2)*2.-1.;
 float widthPx=(.97+.19*flash)*line.w*density;
 float radius=max(1.11,widthPx*.84);
 luminance=energy*widthPx/radius;
 vec2 xy=pos+centre+normal*(across*radius/density);
 gl_Position=vec4((xy/screen*2.-1.)*vec2(1.,-1.),0.,1.);
}`;
const silkFragment=`#version 300 es
precision highp float;
in float across;
in float luminance;
in vec2 pos;
uniform vec4 beam;
uniform vec3 ink[7];
out vec4 outColor;
void main(){
 float x=clamp(3.+3.*dot(pos-beam.xy,beam.zw)/max(.0001,dot(beam.zw,beam.zw)),0.,6.);
 int j=min(5,int(x));
 vec3 rgb=mix(ink[j],ink[j+1],x-float(j))*luminance*(1.-smoothstep(.0,1.,abs(across)));
 outColor=vec4(rgb,max(rgb.r,max(rgb.g,rgb.b)));
}`;
const wordVertex=`#version 300 es
out vec2 uv;
void main(){
 vec2 a=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 uv=vec2(a.x,1.-a.y);
 gl_Position=vec4(a*2.-1.,0.,1.);
}`;
const wordFragment=`#version 300 es
precision highp float;
uniform sampler2D glyph;
in vec2 uv;
out vec4 outColor;
void main(){outColor=texture(glyph,uv);}`;
function compose(gl,compile,c) {
 const fibre=compile(silkVertex,silkFragment);
 const label=compile(wordVertex,wordFragment);
 const slots={};
 for(const k of ['curve','scale','centre','screen','line','threads','count','density','beam','ink[0]'])
  slots[k]=gl.getUniformLocation(fibre,k);
 function tex(unit,mode){
  const t=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,mode);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 }
 tex(3,gl.NEAREST);tex(4,gl.LINEAR);
 gl.useProgram(label);gl.uniform1i(gl.getUniformLocation(label,'glyph'),4);
 gl.useProgram(fibre);gl.uniform1i(slots.curve,3);
 let pixel=1, trackHeight=0, last='',word,ctx;
 const begin=({w,h,dpr})=>{
  const W=round(w*dpr),H=round(h*dpr);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;last=''}
  pixel=dpr;
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  gl.useProgram(fibre);
  gl.uniform2f(slots.screen,w,h);gl.uniform1f(slots.density,dpr)
 };
 function strands(tray,n,x,y,rx,ry,time,spread,power,thickness,dx,dy,xx,yy,pal){
  const count=tray.length/9;
  gl.activeTexture(gl.TEXTURE3);
  if(trackHeight!==count){
   trackHeight=count;
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB32F,3,count,0,gl.RGB,gl.FLOAT,null)
  }
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,3,count,gl.RGB,gl.FLOAT,tray);
  gl.uniform1i(slots.count,count);gl.uniform1i(slots.threads,n);
  gl.uniform2f(slots.scale,rx,ry);gl.uniform2f(slots.centre,x,y);
  gl.uniform4f(slots.line,time,spread,power,thickness);gl.uniform4f(slots.beam,dx,dy,xx,yy);
  gl.uniform3fv(slots['ink[0]'],pal.flat().map(v=>v/255));
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*(count+1),n)
 }
 function title(frame,draw) {
  const {w,h,ink,a,b,f,en,entry}=frame;
  const W=Math.min(c.width,ceil(ink*pixel)+8),H=Math.min(c.height,ceil((min(h*.424,ink*.263)+ink*.23)*pixel)+8);
  const x=round((c.width-W)*.5),y=round((c.height-H)*.5);
  const key=[W,H,w,h,ink,a,b,f,en,entry].join('/');
  gl.useProgram(label);
  if(key!==last){
   last=key;
   if(!word||word.width!==W||word.height!==H){
    word=surface(W,H);ctx=word.getContext('2d')
   }
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
   ctx.setTransform(c.width/w,0,0,c.height/h,-x,y+H-c.height);
   draw({...frame,g:ctx});
   gl.activeTexture(gl.TEXTURE4);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,word);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  }
  gl.viewport(x,y,W,H);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 return {begin,strands,title}
}

function makeWebGL(fields,n,env,stride,host){
 if(!host||typeof window==='undefined'||!window.WebGL2RenderingContext)return null;
 try{
  const c=surface(2,2);
  const gl=c.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,depth:false,stencil:false,failIfMajorPerformanceCaveat:true});
  if(!gl)return null;
  let lost=false;
  c.addEventListener('webglcontextlost',()=>{lost=true;c.remove();host.dispatchEvent(new Event('seta:contextlost'))});
  function compile(vs,fs){
  const program=gl.createProgram();
  for(let [k,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(k);gl.shaderSource(shader,s);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  return program
  }
  const program=compile(vertexSource,fragmentSource);
  const pipeline=compose(gl,compile,c);
  gl.useProgram(program);
  const u={};
  for(let k of ['spin','rounding','weights','key','optics','formA','formB','studio','metalTint','edgeTint','sampleStep'])u[k]=gl.getUniformLocation(program,k);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  function tex(size,data){
   const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
   gl.texImage2D(gl.TEXTURE_2D,0,size===n?gl.RGBA8:gl.RG8,size,size,0,size===n?gl.RGBA:gl.RG,gl.UNSIGNED_BYTE,data);
   for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
   for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
   return t
  }
  gl.activeTexture(gl.TEXTURE2);tex(stride,Uint8Array.from(env,v=>min(255,round(v*255/512))));
  gl.uniform1i(u.studio,2);gl.uniform1i(u.formA,0);gl.uniform1i(u.formB,1);
  const cache=[];
  const mount=(i,k)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,cache[i]??=tex(n,packField(fields.field(i),fields.filtered[i])))};
  const render=(S,spin,frame,D,B,key)=>{
   if(lost||gl.isContextLost())return null;
   const {a,b,u:f,travel}=frame;
   const size=frame.halfSize;
   const sz=max(1,round(size*2.92*frame.dpr));
   const px=c.width*.5-frame.ox*size*frame.dpr-sz*.5;
   const py=c.height*.5-frame.oy*size*frame.dpr-sz*.5;
   gl.useProgram(program);
   gl.viewport(round(px),round(py),sz,sz);
   gl.uniform3f(u.sampleStep,(round(px)-px)*2.92/sz,(round(py)-py)*2.92/sz,2.92/sz);
   gl.uniform1f(u.rounding,step(.02,.31,min(f,1-f)));
   gl.uniformMatrix3fv(u.spin,false,spin);
   gl.uniform4fv(u.weights,morphWeights(a,b,f));
   gl.uniform4f(u.optics,D,B,2.92*.38/sz,travel);
   gl.uniform4fv(u.key,key);
   gl.uniform3fv(u.metalTint,tint(frame,1));gl.uniform3fv(u.edgeTint,tint(frame,2));
   mount(a,0);mount(f?b:a,1);
   gl.drawArrays(gl.TRIANGLES,0,3);
   return c
  }
  render.pipeline=pipeline;
  c.setAttribute('aria-hidden','true');
  c.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none';
  host.append(c);
  render.dispose=()=>{c.remove();gl.getExtension('WEBGL_lose_context')?.loseContext()};
  return render
 }catch(e){console.warn('Seta · Canvas fallback',e);return null}
}

/* A compact software distance-field renderer. It marches only the silhouette's
   bevel & side rays, so the exact same scene also runs without a WebGL context. */
export function makeSculpture(host){
 const n=401,bounds=1.44,half=(n-1)*.5,unit=half/bounds;
 const fields=makeDistances(n,bounds);
 let grid,cnv,ctx,buf,rgba,soften,side=0;
 function dist(x,y){
  let a=x*unit+half,b=y*unit+half;
  if(a<0||b<0||a>=n-1||b>=n-1)return .30;
  let i=a|0,j=b|0,k=j*n+i;
  a-=i;b-=j;
  return (1-b)*(grid[k]+a*(grid[k+1]-grid[k]))+b*(grid[k+n]+a*(grid[k+n+1]-grid[k+n]))
 }
 // A filtered studio environment, sampled by the reflected eye vector.
 const dim=384,stride=dim+1,shine=new Float32Array(stride*stride*2);
 for(let iy=0;iy<=dim;iy++)for(let ix=0;ix<=dim;ix++){
  const x=ix*2/dim-1,y=iy*2/dim-1;
  const g=(v,w)=>exp(-v*v/(w*w));
  const l=y+.42*x,h=x-.31*y,cr=.36*x-y;
  const sky=13+42*(y*.5+.5)+92*g(l-.64,.3)+115*g(l-.781,.041)+74*g(l-.64,.082);
  const ceiling=139*g(h+.788,.13)+62*g(h+.63,.068)+108*g(h-.83,.036)+65*g(h-.76,.13);
  const flag=1-.78*g(l-.03,.27);
  const softbox=163*g(cr+.15,.125)*g(h+.37,.36)+87*g(h-.51,.20)*g(l-.45,.22);
  const rim=238*g(l+.76,.051)+62*g(l+.56,.147);
  const idx=2*(iy*stride+ix);
  shine[idx]=(sky+ceiling+softbox)*flag+rim;
  shine[idx+1]=160*g(l+.60,.16)*(.5+x*.43)+190*g(x-.85,.13)*g(y+.33,.52)+85*g(h+.803,.09)*g(l+.53,.42)
 }
 let gpu=makeWebGL(fields,n,shine,stride,host);
 const yaw=[-.38,.219,-.38,.36,-.28],pitch=[-.19,.12,-.16,-.18,.27],roll=[-.126,.06,.135,-.175,.114];
 const raster=(frame,requested)=>{
  const {a,b,t,u:basePhase,hover,mx,my,travel,velocity,entry=1}=frame;
  const u=frame.shape??basePhase;
  const interp=v=>mix(v[a],v[b],basePhase);
  const Y=interp(yaw)+mx*.235+.105*sin(t*.71+.31)+velocity*.034+hover*.107+travel*.114;
  const X=interp(pitch)+my*.18+.096*sin(t*.52-.52)+travel*.085;
  const Z=interp(roll)+.08*sin(t*.63)+travel*.103+hover*.035-.225*(1-entry);
  const ca=cos(X),sa=sin(X),cb=cos(Y),sb=sin(Y),cc=cos(Z),sc=sin(Z);
  const xx=cc*cb-sc*sa*sb,xy=-sc*ca,xz=cc*sb+sc*sa*cb;
  const yx=sc*cb+cc*sa*sb,yy=cc*ca,yz=sc*sb-cc*sa*cb;
  const zx=-ca*sb,zy=sa,zz=ca*cb;
  const D=interp(depths)+.024*travel,B=interp(bevels)+.028*travel;
  // Centre on projected bounds, including asymmetric marks and all rotations.
  function axisCenter(i,a,b){
   let lo=Infinity,hi=-Infinity;
   for(const part of forms[i])for(const point of part[0]){
    const v=a*point[0]+b*point[1];
    if(v<lo)lo=v;
    if(v>hi)hi=v
   }
   return .5*(lo+hi)
  }
  frame.ox=mix(axisCenter(a,xx,xy),axisCenter(b,xx,xy),u);
  frame.oy=mix(axisCenter(a,yx,yy),axisCenter(b,yx,yy),u);
  if(u>.0001&&u<.9999){
   const [x,y]=fields.centre(a,b,u,xx,xy,yx,yy);
   const v=step(.003,.084,min(u,1-u));
   if(Number.isFinite(x+y)){frame.ox=mix(frame.ox,x,v);frame.oy=mix(frame.oy,y,v)}
  }
  const S=round(!gpu&&typeof window!=='undefined'?min(504,max(requested,min(376,(frame.ink||0)*.71))):requested);
  const light=sin(t*.72)*.084-.061*velocity+.075*my+.081*hover;
  const envx=.13*cos(t*.64)-.045*velocity,shift=.37*sin(t*.72)-.183*velocity+.073*hover;
  if(gpu){
   const im=gpu(S,[xx,yx,zx,xy,yy,zy,xz,yz,zz],{...frame,u},D,B,[envx,light,shift,.91+.105*hover-.045*travel]);
   if(im)return im;
   gpu=null
  }
  const [mr,mg,mb]=tint(frame,1),[er,eg,eb]=tint(frame,2);
  const blur=.0052+.032*travel;
  if(S!==side){
   side=S;soften=null;cnv=surface(S,S);ctx=cnv.getContext('2d');buf=ctx.createImageData(S,S);rgba=buf.data
  }else rgba.fill(0);
  grid=fields.blend(a,b,u);
  const pixel=2.92/S,offset=1.46-pixel*.5,edge=pixel*.72;
  const xdir=-zx/zz,ydir=-zy/zz;
  const slope=sqrt(xdir*xdir+ydir*ydir),maxD=2*D*slope+edge;
  const idx=yy/zz,idy=-yx/zz,jdx=-xy/zz,jdy=xx/zz;
  for(let row=0;row<S;row++){
   const sy=offset-row*pixel,orgx=-offset*idx+jdx*sy-xdir*D,orgy=-offset*idy+jdy*sy-ydir*D;
   for(let col=0;col<S;col++){
    let x=orgx+col*pixel*idx,y=orgy+col*pixel*idy,sd=dist(x,y);
    if(sd>maxD)continue;
    let z=D,alpha=1,nx=0,ny=0,nz=1,fac=0;
    if(sd>-B){
     let gap=1;
     for(let it=0;it<25;it++){
      const ux=max(sd+B,0),uz=max(0,abs(z)-D+B);
      gap=sqrt(ux*ux+uz*uz)-B;
      if(gap<edge*.205||z<=-D)break;
      const adv=max(edge*.28,(sd>0?max(sd/(slope+.0001),gap*zz):gap*zz)*.982);
      if(z-adv<-D-edge){gap=1;break}
      z-=adv;x+=xdir*adv;y+=ydir*adv;sd=dist(x,y);
     }
     if(gap>edge)continue;
     const qx=dist(x+blur,y)-dist(x-blur,y),qy=dist(x,y+blur)-dist(x,y-blur);
     const rn=1/sqrt(qx*qx+qy*qy+.00000000001);
     const zs=max(abs(z)-D+B,0)*(z<0?-1:1),xs=max(0,sd+B);
     const sn=1/sqrt(xs*xs+zs*zs+.0000000001);
     fac=xs*sn;nx=fac*qx*rn;ny=fac*qy*rn;nz=zs*sn;
     // Analytic silhouette coverage. Project the closest point of the
     // rounded extrusion onto the local distance gradient. This avoids
     // a dotted edge on sloping faces when the software buffer is small.
     const along=rn*(qx*xdir+qy*ydir),sNorm=sqrt(1+along*along);
     const outside=sd+min(-along*(D-z),along*(D+z))+B*(1+abs(along)-sNorm);
     alpha=clamp(.5-outside/(pixel*1.36*sNorm));
    }
    const sx=col*pixel-offset;
    // Very slight crowning and anisotropic brushing on the broad faces.
    nx+=nz*(.038*x+.015*y);ny+=nz*(.04*y+.012*x);
    const nw=xx*nx+xy*ny+xz*nz,nh=yx*nx+yy*ny+yz*nz;
    const nv=clamp(zx*nx+zy*ny+zz*nz);
    const fres=1-nv,fp=fres*fres*fres;
    const rx=clamp(nw*2*nv+.13*sx+envx,-1,1);
    const ry=clamp(nh*2*nv+.16*sy+light,-1,1);
    let at=(((ry+1)*(.5*dim))|0)*stride*2+2*(((rx+1)*(.5*dim))|0);
    const soft=min(.56,pixel*1.31/B)*fac;
    const reflect=shine[at]*(1-soft)+soft*138,warm=shine[at+1]*(1-soft)+soft*34;
    let rnd=(Math.imul(((x*773)|0),1640531527)^Math.imul(((y*767)|0),2654435761));
    rnd=Math.imul(rnd^(rnd>>>16),2246822519);
    const grain=(rnd>>>23)/512-.5;
    const h=sy-.61*sx+.15*y+shift;
    const d1=h-.715,d2=h+.589,d3=h+.77,d4=h-.321;
    let core=3+91/(1+10*d1*d1)+32/(1+32*d2*d2)+24/(1+285*d3*d3)+47/(1+145*d4*d4);
    const satin=1-.81*fac;
    const cut=max(0,min(1,(B+sd+.008)*129));
    const metal=core*satin+reflect*(.084+cut*.86)+grain*(10+cut*3);
    const sides=1-min(1,abs(z)/(D-B+.003));
    const lane=abs(z)-.025;
    const pipe=1/(1+1600*abs(lane)*abs(lane));
    const blurZ=min(.067,edge*1.14/max(.06,nv));
    const seam=(1-step(max(0,.015-blurZ),.015+blurZ,abs(z)))*min(1,.026/blurZ);
    const line=1/(1+80000*(sd+B+.009)*(sd+B+.009));
    const stripe=step(D-B+.003,D-B-.009,abs(z));
    const hot=1+travel*.76;
    let neutral=metal*(1-.54*stripe)+fp*90*(1-.64*stripe)+line*57+seam*61+pipe*stripe*4.5;
    const gold=(warm*(.11+.74*fac*(1-.7*stripe))+stripe*(seam*248+pipe*66+sides*15+8)+max(0,-sy+.46*sx-.13)**2*46+cut*19)*hot;
    const power=.91+.105*hover-.045*travel;
    let k=(row*S+col)*4;
    const amber=stripe*seam*98;
    rgba[k]=(neutral*mr+gold*er+amber)*power;
    rgba[k+1]=(neutral*mg+gold*eg+amber*.34)*power;
    rgba[k+2]=(neutral*mb+gold*eb+amber*.11)*power;
    // Smoked glass over the word. The bevel and the amber core stay opaque.
    const film=(1-fac)*(1-stripe)*(1-.83*travel)*step(0,.034,-sd);
    rgba[k+3]=255*alpha*(1-.515*film)
   }
  }
  // Filter subpixel specular highlights across the four direct neighbours.
  // Leave the transparent field and the type behind it untouched.
  if(S<=540){
   soften??=new Uint8ClampedArray(rgba.length);
   soften.set(rgba);
   const v=S*4;
   for(let j=v+4;j<rgba.length-v-4;j+=4){
    if(soften[j+3]<132)continue;
    const l=soften[j-1],r=soften[j+7],t=soften[j-v+3],b=soften[j+v+3];
    const total=1/(1250+l+r+t+b);
    for(let i=j;i<j+3;i++){
     rgba[i]=(1250*soften[i]+l*soften[i-4]+r*soften[i+4]+t*soften[i-v]+b*soften[i+v])*total
    }
   }
  }
  ctx.putImageData(buf,0,0);
  return cnv
 };
 return {raster,get pipeline(){return gpu?.pipeline},preload:fields.field,dispose:()=>{gpu?.dispose();gpu=null;rgba=ctx=cnv=buf=null}}
}

/* Each filament deposits its light in a two-channel buffer. The two
   moving gradients are sampled once per lit pixel, after accumulation.
   A half-open interval at every join prevents a doubled closing stitch. */
function makeLightBuffer(){
 let tile,ctx,img,maps,W=0,H=0,K=1,ink,U,V,x,y,startX,startY;
 const luts=[new Float32Array(768),new Float32Array(768)];
 const planes=[new Float64Array(3),new Float64Array(3)];
 function prepare(w,h,ratio,density){
  const k=min(1.52,ratio,sqrt((density<.76?305000:density<.95?551000:1020000)/(w*h)));
  const cols=ceil(w*k)+6,rows=ceil(h*k)+6;
  if(cols!==W||rows!==H){
   W=cols;H=rows;
   tile=surface(W,H);ctx=tile.getContext('2d');img=ctx.createImageData(W,H);
   maps=[new Float32Array(W*H),new Float32Array(W*H)]
  }else{maps[0].fill(0);maps[1].fill(0)}
  K=k;U=.5*W-.5;V=.5*H-.5
 }
 function band(j,dx,dy,xx,yy,pal){
  ink=maps[j];
  const d=127.5/(xx*xx+yy*yy+.00001),p=planes[j],lut=luts[j];
  p[0]=xx*d/K;p[1]=yy*d/K;p[2]=127.5-(U+dx*K)*p[0]-(V+dy*K)*p[1];
  for(let i=0;i<256;i++){
   const u=6*i/255,l=min(5,floor(u)),f=u-l;
   for(let c=0;c<3;c++)lut[i*3+c]=mix(pal[l][c],pal[l+1][c],f)
  }
 }
 function segment(x0,y0,x1,y1,v){
  const dx=x1-x0,dy=y1-y0;
  if(abs(dx)>abs(dy)){
   if(dx<0){const tx=x0,ty=y0;x0=x1;y0=y1;x1=tx;y1=ty}
   const slope=dy/dx,f=ceil(x0),gain=v*sqrt(1+slope*slope);
   let q=y0+(f-x0)*slope;
   for(let i=f;i<x1;i++,q+=slope){
    const row=q|0,id=row*W+i,w=q-row;
    ink[id]+=gain*(1-w);ink[id+W]+=gain*w
   }
  }else if(dy){
   if(dy<0){const tx=x0,ty=y0;x0=x1;y0=y1;x1=tx;y1=ty}
   const slope=dx/dy,f=ceil(y0),gain=v*sqrt(1+slope*slope);
   let q=x0+(f-y0)*slope;
   for(let i=f;i<y1;i++,q+=slope){
    const col=q|0,id=i*W+col,w=q-col;
    ink[id]+=gain*(1-w);ink[id+1]+=gain*w
   }
  }
 }
 let intensity=0;
 function move(px,py,energy){
  x=startX=px*K+U;y=startY=py*K+V;
  intensity=energy*K
 }
 function line(px,py){
  const a=px*K+U,b=py*K+V;
  segment(x,y,a,b,intensity);x=a;y=b
 }
 function close(){segment(x,y,startX,startY,intensity)}
 function paint(g,transparent){
  const data=img.data,left=maps[0],right=maps[1],A=luts[0],B=luts[1];
  const [du,dv,u0]=planes[0],[eu,ev,v0]=planes[1];
  data.fill(0);
  for(let i=0,y=0;y<H;y++){
   let ox=u0+dv*y,oy=v0+ev*y;
   for(let x=0;x<W;x++,i++){
    const a=left[i],b=right[i];
    if(a+b<.0019)continue;
    const k=3*min(255,max(0,(ox+x*du+.5)|0)),l=3*min(255,max(0,(oy+x*eu+.5)|0));
    const r=a*A[k]+b*B[l],s=a*A[k+1]+b*B[l+1],t=a*A[k+2]+b*B[l+2];
    const alpha=transparent?min(255,max(1,ceil(max(r,s,t)))):255,m=255/alpha;
    data[4*i]=r*m;data[4*i+1]=s*m;data[4*i+2]=t*m;data[4*i+3]=alpha
   }
  }
  ctx.putImageData(img,0,0);
  g.globalCompositeOperation='lighter';g.globalAlpha=1;
  g.drawImage(tile,-.5*W/K,-.5*H/K,W/K,H/K)
 }
 return {prepare,band,move,line,close,paint}
}

/* Twilled silk. Two closed guide curves per chapter. The array index
   identifies the same material point before, during and after a morph. */
function makeSeta(){
 const steps=330;
 const light=makeLightBuffer();
 // Only the broad diffuse lighting uses the small surface. The silhouettes,
 // metal, glyphs and filament drawing all keep their own native resolution.
 let backdrop,ambient;
 function atmosphere(frame,X,Y){
  const {w,h,transparent,r}=frame,ratio=min(1,370/max(w,h));
  const width=max(1,round(w*ratio)),height=max(1,round(h*ratio));
  if(!backdrop||backdrop.width!==width||backdrop.height!==height){
   backdrop=surface(width,height);ambient=backdrop.getContext('2d')
  }
  ambient.setTransform(width/w,0,0,height/h,0,0);
  ambient.globalAlpha=1;ambient.globalCompositeOperation='source-over';
  if(transparent)ambient.clearRect(0,0,w,h);else base(ambient,w,h);
  const wash=tint(frame,0).map(round).join(',');
  const tintAt=a=>'rgba('+wash+','+a+')';
  vignette(ambient,w*.5,h*.5,1.44*r,[[0,tintAt(.21)],[.49,tintAt(.182)],[1,tintAt(0)]],mix(.83,1.45,step(1.1,.62,w/h)));
  ambient.translate(X,Y);
  return ambient
 }
 const colors=[
  ['#be4d29','#ff7948','#ffdfb8','#d4491e','#ff9d67','#fff4e5','#ff6d36'],
  ['#b2c7d7','#ecf5ff','#969fa6','#5b6b7c','#ffa569','#fff3df','#db6230'],
  ['#dbc4ff','#f4e3e3','#9992ef','#9581bc','#ffc299','#fed0bf','#e39a85'],
  ['#3da3dc','#c0f1ff','#5bb8e2','#def7ff','#75a5ff','#4596cb','#aee7ff'],
  ['#ff4a25','#ff9724','#ffcb7a','#ff4822','#fa2240','#ffa273','#ff6028']
 ].map(a=>a.map(c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]));
 // Each vertex is x, y, corner radius as a fraction of the incoming edge.
 const star=(x,y,r,k)=>Array.from({length:8},(_,i)=>{
  const t=k+TAU*i/8,r1=r*(i%2?.34:1);
  return [x+sin(t)*r1,y-cos(t)*r1,i%2?.49:.082]
 });
 const guides=[
  [ // Monogram. A pair of diagonal folds crosses at the joint of the M.
   [[-1.04,-1.032,.082],[-.035,.051,.157],[1.04,-1.031,.066],[1.165,.98,.088],[-.01,.035,.15],[-1.137,.986,.087]],
   [[-1.08,.966,.05],[1.086,-1.064,.045],[.55,-.15,.46],[-1.055,.946,.05],[-.64,-.03,.45]]
  ],
  [ // Two tools, one profile with a fork and one tapered into a point.
   [[-1.02,.58,.44],[.64,-.97,.24],[1.14,-1.05,.14],[.75,-.716,.22],[.90,-.55,.09],[1.265,-.899,.12],[1.18,-.427,.16],[-.77,.973,.35],[-1.11,.997,.49]],
   [[-1.22,-.685,.23],[-.833,-1.006,.17],[.899,.451,.19],[1.18,.99,.12],[.50,.81,.19]]
  ],
  [ // Portfolio. The raised tab and the page that lifts away from it.
   [[-1.079,-.95,.072],[-.341,-1.067,.095],[.052,-.662,.123],[1.028,-.742,.074],[1.105,.697,.082],[-1.038,.943,.061]],
   [[-.921,-.287,.092],[1.368,-.43,.06],[1.002,.735,.095],[-1.119,1.03,.102]]
  ],
  [ // Levelup. Crown, girdle and lower facets.
   [[-1.21,-.254,.064],[-.804,-.925,.048],[.703,-.931,.048],[1.227,-.254,.064],[.035,1.19,.042]],
   [[-.394,-.336,.06],[.01,-.925,.084],[.458,-.335,.05],[.033,1.132,.044]]
  ],
  [ // Start. Two four-point stars.
   star(-.21,.072,1.165,-.095),star(.667,-.666,.485,.11)
  ]
 ];
 function rail(nodes){
  const n=nodes.length,src=[],lengths=[];
  let len=0;
  function dot(x,y){
   if(src.length){
    const pt=src[src.length-1];
    len+=Math.hypot(pt[0]-x,pt[1]-y)
   }
   src.push([x,y]);lengths.push(len)
  }
  for(let i=0;i<n;i++){
   const [x,y,r]=nodes[i],before=nodes[(i+n-1)%n],after=nodes[(i+1)%n];
   for(let j=0;j<=32;j++){
    const t=j/32,A=r*(1-t)*(1-t),B=r*t*t;
    dot(x+A*(before[0]-x)+B*(after[0]-x),y+A*(before[1]-y)+B*(after[1]-y))
   }
  }
  dot(...src[0]);
  let keep=0,score=1e5;
  for(let i=0;i<src.length-1;i++){
   const d=src[i][0]+src[i][1]*1.3;
   if(d<score){keep=i;score=d}
  }
  const phase=lengths[keep];
  return Array.from({length:steps},(_,i)=>{
   const d=(len*i/steps+phase)%len;
   let lo=0,hi=src.length-1;
   while(hi-lo>1){let k=(lo+hi)>>1;if(lengths[k]>d)hi=k;else lo=k}
   const q=(d-lengths[lo])/(lengths[hi]-lengths[lo]);
   return [mix(src[lo][0],src[hi][0],q),mix(src[lo][1],src[hi][1],q)]
  })
 }
 const tracks=guides.map(set=>set.map(rail));
 const widths=[[.201,.113],[.178,.167],[.153,.184],[.133,.118],[.165,.088]];
 const weights=[[1,.67],[1,.86],[.89,.94],[1,.83],[1,.95]];
 const drape=[[.53,.61],[.51,.45],[.31,.45],[.245,.32],[.26,.33]];
 const tables=[new Float32Array(steps*9),new Float32Array(steps*9)];
 const angles=[-.085,.073,-.114,.061,.041];
 const rng=seeded(71);
 const flecks=Array.from({length:146},()=>[rng(),rng(),rng(),rng()]);
 function animation(id,band,t){
  switch(id){
   case 0:return [.022*sin(t*.71),.084*cos(t*.54+band),.08*sin(t*.51+band)];
   case 1:return [band?.135*sin(.64*t):-.089*sin(.64*t),.081*cos(.52*t),-.023*sin(.41*t)];
   case 2:return [(band?-.124:.063)*sin(.61*t),.095*sin(.63*t),band?.19*cos(t*.62):.035*sin(.53*t)];
   case 3:return [.124*sin(.54*t),.088*cos(.52*t),.03*sin(.41*t)];
   default:return [band?.318*sin(.495*t):.098*sin(.65*t),.084*sin(.53*t),.074*sin(t*.64)]
  }
 }
 function lay(frame,band){
  const {a,b,t,u,hover,mx,my,travel}=frame;
  const L=tracks[a][band],R=tracks[b][band],arr=tables[band];
  const val=V=>mix(V[a][band],V[b][band],u);
  const thread=val(widths),swing=val(drape),k=band?2.16:0;
  const phase=.49*t+k;
  const A=animation(a,band,t),B=animation(b,band,t);
  const lift=mix(A[0],B[0],u);
  // Follow the same roll and touch response as the solid, allowing the two
  // layers some independent phase so the contour breathes at rest.
  const roll=mix([-.126,.06,.135,-.175,.114][a],[-.126,.06,.135,-.175,.114][b],u)+.08*sin(t*.63)+.035*hover;
  const theta=mix(angles[a],angles[b],u)*.67+lift*.78+.064*mx-.56*roll+.132*travel;
  const c=cos(theta),s=sin(theta);
  const parity=band?-1:1;
  const tip=.18*my+parity*.089*sin(.45*t)-.10;
  const turn=-.17*mx+.162*cos(t*.31+1.9*k)+parity*travel*.42;
  for(let i=0;i<steps;i++){
   const q=TAU*i/steps,j=i*9;
   const x=mix(L[i][0],R[i][0],u),y=mix(L[i][1],R[i][1],u);
   const twist=2*q+.73*t+k+.57*sin(q*3-.31*t);
   const wo=sin(q*3+phase),wo2=cos(q*4-.32*t+k),roll=sin(q*2+phase);
   const z=.245*roll+.137*wo2-.138*band;
   const pinch=thread*(1.03+.29*sin(3*q+phase*.93)+.52*travel+hover*.089);
   const move=swing*(.117+.085*travel);
   const X=x*(1+mix(A[1],B[1],u))+move*wo+z*turn,Y=y*(1+mix(A[2],B[2],u))+move*wo2+z*tip;
   const dx=pinch*(cos(twist)+.419*x),dy=pinch*(sin(twist)+.447*y);
   const curve=pinch*.50;
   const nx=curve*sin(twist*2-.5),ny=curve*cos(twist*2+.2);
   arr[j]=X*c-Y*s;arr[j+1]=X*s+Y*c;arr[j+2]=z;
   arr[j+3]=dx*c-dy*s;arr[j+4]=dx*s+dy*c;arr[j+5]=.22*cos(q*3+t+k);
   arr[j+6]=nx;arr[j+7]=ny;arr[j+8]=.06*wo
  }
 }
 return frame=>{
  const {g,w,h,t,u,a,b,mx,my,hover,travel,entry}=frame;
  lay(frame,0);lay(frame,1);
  const mobile=step(1.05,.62,w/h),sf=min(w,h,frame.ink*1.08);
  const halfW=min(w*.468,frame.ink*.752,h*.876);
  const halfH=min(w*mix(.68,.598,mobile),h*.398,max(h*.272,h*.5-81));
  const X=w*.5+mx*.017*sf,Y=h*.5+my*.014*sf;
  let maxX=0,maxY=0;
  for(const arr of tables){
   for(let j=0;j<arr.length;j+=9)for(let s=-1;s<=1;s+=.5){
    const z=1-.14*(arr[j+2]+s*arr[j+5]+s*s*arr[j+8]);
    maxX=max(maxX,abs(arr[j]+s*arr[j+3]+s*s*arr[j+6])/z);
    maxY=max(maxY,abs(arr[j+1]+s*arr[j+4]+s*s*arr[j+7])/z)
   }
  }
  const entrance=.76+.24*entry;
  const fit=(x,y)=>.5*(x+y+sqrt((x-y)**2+.012));
  const rx=halfW/fit(maxX,mix(1.64,1.38,mobile)-.122*travel)*entrance;
  const ry=halfH/fit(maxY,1.293-.113*travel)*entrance;
  const pal=colors[a].map((c,i)=>c.map((v,j)=>round(mix(v,colors[b][i][j],u))));
  const detail=frame.detail??1;
  const full=frame.compact?44:62,n=round(full*(.55+.45*detail));
  if(!frame.pipe)light.prepare(2.04*halfW+6,2.04*halfH+6,min(g.canvas.width/w,1.42),detail);
  const sampling=detail<.77?18:9;
  if(frame.transparent)g.clearRect(0,0,w,h);
  const halo=atmosphere(frame,X,Y);
  g.save();g.translate(X,Y);
  for(let j=1;j>=0;j--){
   const tray=tables[j],time=t*.533+j*2.61;
   const power=mix(weights[a][j],weights[b][j],u)*(.42+.58*entry);
   const rot=.76*sin(time*.692)+.22+1.6*j;
   const xx=rx*cos(rot)*1.46,yy=ry*sin(rot)*1.25,dx=.14*rx*cos(time),dy=.223*ry*sin(time);
   if(!frame.pipe)light.band(j,dx,dy,xx,yy,pal);
   // Wide, diffuse spill is projected onto the dark ground first.
   halo.globalCompositeOperation='screen';
   for(let k=0;k<8;k++){
    const q=fract(k/8+time*.024)*steps,l=9*floor(q),next=(l+9)%tray.length;
    const x=rx*mix(tray[l],tray[next],fract(q)),y=ry*mix(tray[l+1],tray[next+1],fract(q));
    const c=pal[round(k/8*6)],color='rgba('+c.join(',')+',';
    halo.globalAlpha=power*(.64+.26*sin(k+time));
    vignette(halo,x,y,sf*(.218+.035*cos(time+k)),[[0,color+'.124)'],[.46,color+'.052)'],[1,color+'0)']])
   }

   if(frame.pipe){
    frame.pipe.strands(tray,full,X,Y,rx,ry,time,.27+.73*entry,power*(1.08-.03*travel)*(frame.compact?1.10:1),clamp(sf/840,.76,1.72),dx,dy,xx,yy,pal);
    continue
   }
   for(let line=0;line<n;line++){
    const f=line/(n-1),s=(2*f-1)*(.27+.73*entry),r=s*s;
    const h1=pow(.5+.5*cos(s*5.7+time),4),h2=pow(.5+.5*sin(s*10.67+time*.9),8);
    const strength=(.112+.167*h1+.164*h2+.078*pow(abs(s),8))*power;
    const thickness=(.97+.19*h2)*clamp(sf/840,.76,1.72);
    const energy=thickness*strength*(full/n)*(1.08-.03*travel)*(frame.compact?1.10:1);
    for(let k=0;k<tray.length;k+=sampling){
     const lens=1/(1-.14*(tray[k+2]+s*tray[k+5]+r*tray[k+8]));
     const x=(tray[k]+s*tray[k+3]+r*tray[k+6])*rx*lens;
     const y=(tray[k+1]+s*tray[k+4]+r*tray[k+7])*ry*lens;
     if(!k)light.move(x,y,energy);
     else light.line(x,y)
    }
    light.close()
   }
  }
  g.drawImage(backdrop,-X,-Y,w,h);
  if(!frame.pipe)light.paint(g,frame.transparent);
  // Dust drifts along the fibres. Each point has a continuous lifetime
  // so its edges stay dim on both sides of the wrap.
  g.globalCompositeOperation='lighter';
  for(let i=0;i<flecks.length;i++){
   const [q,z,v,d]=flecks[i],arr=tables[i%2];
   const p=fract(q+t*(.005+.014*v)+.035*sin(TAU*frame.p/5)),index=p*steps,idx=floor(index),f=fract(index),j=idx*9,k=((idx+1)%steps)*9;
   const side=sin(TAU*z)*1.44,ext=1+.22*d;
   const x=(mix(arr[j],arr[k],f)+side*mix(arr[j+3],arr[k+3],f))*rx*ext;
   const y=(mix(arr[j+1],arr[k+1],f)+side*mix(arr[j+4],arr[k+4],f))*ry*ext;
   const mask=step(.49,.39,abs(x/w))*step(.49,.386,abs(y/h));
   if(!mask)continue;
   const blink=.5+.5*cos(t*(.7+v)+z*91),r=(.71+v)*clamp(sf/610,.69,1.72);
   g.globalAlpha=clamp(mask*(.13+.48*blink**4)*entry*(.58+travel*.87));
   g.fillStyle='rgb('+pal[v>.42?1:5].join(',')+')';g.fillRect(x,y,r*.76,r*(.83+2.35*travel))
  }
  g.restore()
 }
}

// Inter Display 620. Closed faces, cap height 1490, centred on the horizontal axis.
const glyphs={"A":[1404,[294,745,413,396,987,396,1103,745,1404,745,875,-745,530,-745,0,745],[847,-26,913,172,489,172,557,-26,578,-91,657,-345,703,-499,733,-396,764,-296]],"C":[1348,[658,768,703,769,745,768,786,765,826,760,865,752,903,743,940,732,975,718,1010,703,1043,686,1075,667,1105,646,1134,624,1162,599,1187,573,1212,546,1234,517,1255,487,1274,454,1292,421,1307,386,1321,350,1332,312,1341,273,1348,233,1071,233,1062,267,1052,299,1039,329,1024,357,1006,383,987,407,966,429,944,449,919,467,893,482,866,495,836,506,806,514,774,520,741,524,706,525,668,524,632,520,597,513,564,504,533,492,503,477,474,460,448,440,423,419,400,395,379,368,360,340,342,310,326,277,313,242,301,206,292,169,284,129,279,88,276,45,275,1,276,-44,279,-87,285,-128,292,-167,302,-205,313,-242,327,-276,343,-309,360,-340,380,-368,401,-394,424,-418,448,-440,475,-460,503,-477,533,-492,564,-504,597,-513,632,-520,668,-524,706,-525,741,-524,774,-520,806,-514,837,-506,866,-495,894,-482,920,-466,944,-448,967,-429,988,-407,1007,-382,1024,-356,1039,-328,1052,-297,1062,-265,1071,-231,1348,-231,1341,-271,1331,-310,1320,-348,1307,-384,1291,-419,1274,-453,1255,-485,1234,-516,1212,-545,1187,-572,1162,-598,1134,-622,1105,-645,1075,-666,1043,-685,1010,-702,975,-717,940,-731,903,-743,865,-752,826,-760,786,-765,745,-768,703,-769,658,-768,614,-764,571,-758,530,-750,489,-740,450,-727,412,-712,375,-694,339,-674,305,-653,272,-629,241,-603,211,-575,184,-545,158,-514,133,-480,111,-444,90,-407,71,-368,54,-327,40,-285,28,-241,18,-196,10,-149,4,-100,1,-50,0,1,1,52,4,102,10,150,18,196,28,241,40,285,55,327,72,368,90,407,111,444,134,480,158,514,184,545,212,575,241,603,272,629,305,653,340,674,375,694,412,712,450,727,490,740,530,750,572,758,614,764]],"D":[1238,[0,745,508,745,558,744,607,741,653,735,699,727,742,717,784,705,824,690,863,673,900,654,935,633,969,610,1000,585,1030,558,1058,529,1084,499,1108,466,1130,432,1150,396,1169,358,1185,319,1199,278,1211,235,1221,191,1228,145,1234,98,1237,49,1238,-1,1237,-51,1234,-100,1228,-147,1221,-193,1211,-237,1199,-280,1185,-321,1169,-360,1150,-398,1130,-434,1108,-468,1084,-501,1058,-531,1030,-560,1001,-586,970,-611,936,-634,902,-655,865,-674,827,-691,787,-705,746,-717,703,-727,659,-735,614,-741,567,-744,518,-745,0,-745],[493,512,274,512,274,-512,501,-512,539,-511,575,-508,610,-504,643,-497,674,-489,704,-479,732,-466,759,-452,787,-434,814,-414,838,-391,860,-367,879,-339,897,-310,912,-278,926,-245,937,-209,947,-171,954,-132,959,-90,962,-47,963,-1,962,45,959,88,954,130,946,170,937,207,926,243,912,277,896,309,879,338,859,365,836,390,812,413,786,434,757,452,730,466,702,478,671,489,639,497,605,504,570,508,532,511]],"E":[1042,[0,-745,0,745,1042,745,1042,509,274,509,274,105,985,105,985,-126,274,-126,274,-509,1042,-509,1042,-745]],"F":[1009,[0,-745,0,745,274,745,274,120,957,120,957,-110,274,-110,274,-509,1009,-509,1009,-745]],"I":[274,[274,745,274,-745,0,-745,0,745]],"L":[961,[0,-745,0,745,961,745,961,509,274,509,274,-745]],"O":[1391,[652,768,696,769,740,768,783,764,825,758,865,750,905,740,944,727,981,712,1018,694,1053,674,1087,652,1119,628,1150,602,1179,574,1207,545,1233,513,1257,479,1280,444,1300,406,1319,367,1336,327,1351,285,1363,241,1373,196,1381,150,1387,102,1390,52,1391,1,1390,-50,1387,-100,1381,-149,1373,-196,1363,-241,1351,-285,1336,-327,1319,-367,1300,-406,1280,-444,1257,-479,1233,-513,1207,-545,1179,-574,1150,-602,1119,-628,1087,-652,1053,-674,1018,-694,981,-712,944,-727,905,-740,865,-750,825,-758,783,-764,740,-768,696,-769,652,-768,609,-764,567,-758,527,-750,487,-740,448,-727,411,-712,374,-694,338,-674,304,-652,272,-628,241,-602,212,-574,184,-545,158,-513,134,-479,111,-444,90,-406,72,-367,55,-327,40,-285,28,-241,18,-196,10,-149,4,-100,1,-50,0,1,1,52,4,102,10,150,18,196,28,241,40,285,55,327,72,367,90,406,111,444,134,479,158,513,184,545,212,574,241,602,272,628,304,652,338,674,374,694,411,712,448,727,487,740,527,750,567,758,609,764],[730,524,696,525,662,524,629,520,598,514,567,505,537,494,508,480,480,464,454,445,429,425,406,401,385,376,365,348,347,318,330,286,315,251,303,214,293,176,285,135,279,92,276,48,275,1,276,-46,279,-91,285,-134,293,-175,303,-213,315,-250,330,-285,347,-318,365,-348,385,-376,406,-401,429,-424,454,-445,480,-464,508,-480,537,-494,567,-505,598,-514,629,-520,662,-524,696,-525,730,-524,763,-520,794,-514,825,-505,855,-494,884,-480,912,-464,938,-445,963,-424,986,-401,1007,-376,1027,-348,1045,-318,1062,-285,1076,-250,1088,-213,1098,-175,1106,-134,1112,-91,1115,-46,1116,1,1115,48,1112,92,1106,135,1098,176,1088,214,1076,251,1062,286,1045,318,1027,348,1007,376,986,401,963,425,938,445,912,464,884,480,855,494,825,505,794,514,763,520]],"P":[1108,[0,-745,0,745,274,745,274,213,568,213,614,212,659,208,701,202,742,194,782,183,819,170,854,154,888,137,919,117,948,95,975,72,1000,46,1022,18,1042,-12,1060,-43,1074,-76,1086,-111,1096,-147,1103,-185,1107,-225,1108,-266,1107,-307,1103,-347,1096,-385,1087,-421,1075,-456,1060,-489,1043,-520,1023,-550,1001,-578,977,-604,951,-627,922,-649,891,-669,858,-686,823,-702,786,-715,747,-726,706,-734,664,-740,619,-744,573,-745],[557,-19,274,-19,274,-513,557,-513,591,-512,623,-508,654,-502,682,-494,708,-483,732,-470,754,-455,773,-438,791,-419,806,-398,816,-379,825,-359,831,-338,836,-315,839,-291,840,-266,839,-241,836,-218,831,-195,825,-174,816,-154,806,-134,791,-113,773,-94,754,-77,732,-62,708,-49,682,-38,654,-30,623,-24,591,-20]],"R":[1149,[574,207,850,745,1149,745,840,157,858,150,892,132,924,113,954,91,982,68,1007,42,1030,15,1051,-14,1067,-42,1081,-70,1093,-100,1103,-131,1110,-163,1116,-196,1119,-230,1120,-266,1119,-307,1115,-347,1108,-385,1099,-421,1087,-456,1072,-489,1055,-520,1035,-550,1013,-578,989,-604,963,-627,934,-649,903,-669,870,-686,834,-702,797,-715,758,-726,718,-734,675,-740,631,-744,585,-745,0,-745,0,745,274,745,274,207],[604,-18,570,-17,274,-17,274,-515,569,-515,598,-514,625,-512,651,-507,675,-501,698,-493,720,-484,744,-471,766,-455,785,-438,802,-419,817,-398,827,-379,836,-359,842,-338,847,-315,850,-291,851,-266,850,-236,846,-208,839,-182,829,-157,817,-134,802,-113,785,-93,766,-76,744,-61,720,-48,694,-37,666,-28,636,-22]],"S":[1171,[548,768,593,769,643,768,691,764,737,759,781,751,823,741,863,728,900,714,936,697,970,678,1001,657,1029,635,1055,610,1079,584,1100,556,1117,529,1131,502,1143,473,1153,444,1161,413,1167,381,1170,347,1171,313,1170,280,1167,249,1161,220,1154,191,1144,164,1132,138,1118,114,1102,90,1083,68,1062,47,1039,27,1013,8,985,-9,955,-26,922,-42,887,-56,849,-70,809,-82,766,-94,721,-105,571,-139,534,-148,500,-157,469,-167,441,-178,416,-188,394,-200,374,-212,357,-224,342,-238,330,-252,320,-266,313,-282,307,-299,304,-318,303,-337,304,-360,309,-382,316,-403,326,-423,338,-442,354,-460,371,-476,391,-490,413,-502,437,-514,463,-523,490,-530,519,-535,549,-538,581,-539,612,-538,642,-535,670,-530,697,-523,722,-513,745,-502,767,-489,788,-474,807,-456,823,-438,837,-417,849,-395,859,-372,867,-347,872,-320,875,-292,1133,-292,1131,-333,1125,-373,1118,-411,1108,-448,1095,-483,1079,-516,1061,-547,1040,-577,1018,-604,993,-630,966,-653,936,-675,905,-694,871,-712,835,-727,798,-740,758,-750,717,-758,673,-764,628,-768,581,-769,535,-768,490,-764,447,-759,406,-751,366,-740,328,-728,292,-713,257,-696,225,-677,195,-657,167,-635,142,-611,119,-585,98,-557,80,-528,65,-497,52,-465,43,-432,36,-397,31,-361,30,-323,31,-289,35,-256,42,-225,51,-195,63,-166,77,-139,94,-113,114,-88,136,-65,161,-43,189,-23,220,-3,253,15,290,31,329,47,372,61,417,74,465,86,625,122,663,131,697,141,729,151,758,161,784,172,806,184,827,197,844,210,859,224,872,240,881,255,889,272,895,291,898,310,899,330,898,351,895,371,890,390,882,408,873,425,861,441,845,459,826,475,805,490,781,503,755,514,727,523,697,531,665,536,631,539,595,540,562,539,531,536,501,532,473,525,446,517,420,506,397,494,375,481,356,466,338,448,322,430,308,410,295,388,285,365,278,340,272,314,268,287,267,259,0,259,1,298,4,336,10,372,18,407,28,440,40,472,54,503,71,532,90,560,110,586,133,611,158,634,184,655,212,674,243,692,275,708,309,722,345,735,382,745,421,754,462,760,504,765]],"T":[1195,[0,-745,0,-509,461,-509,461,745,735,745,735,-509,1195,-509,1195,-745]],"U":[1209,[560,768,605,769,650,768,694,765,736,759,776,752,815,742,853,730,889,717,924,700,957,683,988,663,1017,642,1045,619,1070,594,1093,568,1115,540,1134,510,1152,479,1167,447,1180,413,1190,379,1199,343,1204,306,1208,268,1209,229,1209,-745,941,-745,941,208,940,238,936,268,931,296,923,323,912,349,900,374,885,397,868,418,850,438,829,456,807,473,783,488,757,500,730,511,701,519,671,524,639,528,605,529,571,528,539,524,509,519,480,511,452,500,426,488,402,473,380,456,360,438,341,418,325,397,310,374,297,349,287,323,279,296,274,268,270,238,269,208,269,-745,0,-745,0,229,1,268,5,306,11,343,19,379,29,413,42,446,57,479,75,510,95,539,116,567,140,593,165,618,193,641,222,662,253,682,286,700,321,716,357,730,395,742,434,752,474,759,516,765]],"V":[1392,[0,-745,530,745,872,745,1392,-745,1100,-745,845,26,781,235,704,497,607,179,559,26,296,-745]],"Z":[1178,[0,530,0,745,1178,745,1178,509,334,509,375,461,434,390,493,319,1171,-530,1171,-745,25,-745,25,-509,842,-509,804,-466,747,-399,691,-331]]};

/* Each word is a composition of filled contours. Morph pairs share the arc
   coordinates of both original glyphs, including corners, counters and stems. */
function makeTitles(){
 // One Inter Display run. Spacing is determined only by the two neighbouring
 // letters. No slot is reserved for the object in front of this plane.
 const space={ST:61,TU:94,UD:105,DI:98,IO:84,SE:74,ER:104,RV:24,VI:79,IZ:91,ZI:94,PO:61,OR:75,RT:24,TF:81,FO:29,OL:86,LI:87,LE:86,EV:55,VE:56,EL:104,LU:17,UP:111,TA:-181,AR:33,IC:76,CE:67,ES:63};
 const normal=new Map(),route=new Map(),runs=new Map();
 function build(word){
  if(runs.has(word))return runs.get(word);
  let length=0,top=Infinity,bottom=-Infinity;
  const letters=Array.from(word,(c,i)=>{
   if(i)length+=space[word[i-1]+c]??74;
   const [w,border]=glyphs[c],x=length;
   length+=w;
   for(let j=1;j<border.length;j+=2){
    top=min(top,border[j]);bottom=max(bottom,border[j])
   }
   return {c,x,w}
  });
  const result={letters,length,centre:.5*(top+bottom)};
  runs.set(word,result);return result
 }
 function path(c,key){
  const id=c+key;
  if(normal.has(id))return normal.get(id);
  const pts=glyphs[c][key];
  if(!pts)return null;
  let n=pts.length/2,d=0;
  const s=[0],x=[],y=[];
  for(let i=0;i<n;i++){
   const j=i*2,next=(j+2)%pts.length;
   x.push(pts[j]);y.push(pts[j+1]);
   d+=Math.hypot(pts[j]-pts[next],pts[j+1]-pts[next+1]);s.push(d);
  }
  x.push(x[0]);y.push(y[0]);
  for(let i=0;i<=n;i++)s[i]/=d;
  function point(u){
   u=fract(u+2);
   let a=0,b=n;
   while(b-a>1){let k=(a+b)>>1;if(s[k]>u)b=k;else a=k}
   let q=(u-s[a])/(s[b]-s[a]||1);
   return [mix(x[a],x[b],q),mix(y[a],y[b],q)]
  }
  const p={s,point,d};normal.set(id,p);return p
 }
 function match(c,d,key){
  let A=c&&path(c,key),B=d&&path(d,key);
  if(!A&&!B)return null;
  const anchor=k=>{
   const [x,y]=key===2?({T:[.5,-620],U:[.5,602],S:[.5,0],E:[.14,0],F:[.14,0],L:[.14,0],V:[.5,545]})[k[0]]||[.5,0]:[.5,0];
   return [glyphs[k][0]*x,y]
  };
  let shift=0;
  if(A&&B&&c!==d){
   // Find the cyclic phase with least vertex travel in glyph-local space.
   let N=56,best=Infinity;
   const sample=p=>Array.from({length:N},(_,i)=>p.point(i/N));
   const a=sample(A),b=sample(B);
   for(let j=0;j<N;j++){
    let cost=0;
    for(let k=0;k<N;k++){
     const [ax,ay]=a[k],[bx,by]=b[(j+k)%N];
     cost+=(ax-bx)**2+(ay-by)**2
    }
    if(cost<best){best=cost;shift=j/N}
   }
  }
  const cuts=[...(A?A.s:[]),...(B?B.s.map(s=>fract(s-shift+1)):[])];
  const cnt=ceil(max(A?.d||0,B?.d||0)/73);
  for(let i=0;i<cnt;i++)cuts.push(i/cnt);
  cuts.sort((a,b)=>a-b);
  const array=[];let last=-1;
  for(let t of cuts)if(t-last>.000001&&t<.9999999){
   const f=A?A.point(t):anchor(c||d),g=B?B.point(t+shift):anchor(d||c);
   array.push(f[0],f[1],g[0],g[1]);last=t
  }
  return new Float32Array(array)
 }
 function getPair(a,b){
  const k=a+'/'+b;
  if(route.has(k))return route.get(k);
  const A=build(a),B=build(b),n=max(A.letters.length,B.letters.length);
  const fit=(row,i)=>{
   const l=row.letters.length;
   const index=round(i*(l-1)/(n-1));
   if(i===round(index*(n-1)/(l-1)))return row.letters[index];
   const j=ceil(i*(l-1)/(n-1)),before=row.letters[j-1],after=row.letters[j];
   return {c:null,x:(before.x+before.w+after.x)*.5,w:0}
  };
  const pairs=[];
  for(let i=0;i<n;i++){
   const ca=fit(A,i),cb=fit(B,i);
   pairs.push({ca,cb,rings:[match(ca.c,cb.c,1),match(ca.c,cb.c,2)].filter(Boolean)})
  }
  const pair={pairs,rows:[A,B]};route.set(k,pair);return pair
 }
 function geometry(row,word,frame){
  const {w,h}=frame;
  const width=frame.ink;
  const xs=width/row.length;
  const ys=min(xs,h*.421/1490);
  return {x:-width*.5,ratio:xs,ys,center:row.centre*ys}
 }
 function title(frame){
  const {g,w,h,en,a,b,f,travel,entry}=frame;
  const A=labels[en][a],B=labels[en][b];
  const {rows,pairs}=getPair(A,B);
  const L=geometry(rows[0],A,frame),R=geometry(rows[1],B,frame);
  g.save();g.translate(w*.5,h*.5);
  const main=frame.ink,wave=sin(PI*f)**2;
  const appear=entry===1?1:step(.025,.99,entry);
  const span=step(.17,.83,f);
  const origin=mix(L.center,R.center,span);
  const mid=x=>main*.018*wave*sin(PI*(2.84*sqrt((x/main)**2+.004)-1.81*f))-origin;
  // The text rolls onto a single axis of light, from the inside out.
  // This strip is painted before the filled faces, never as a glyph stroke.
  if(f>.18&&f<.82){
   const shine=pow(sin(PI*clamp((f-.18)/.64)),5);
   const length=main*.465;
   const copper=g.createLinearGradient(-length,0,length,0);
   for(const [at,c] of [[0,'#ff592500'],[.076,'#ff602e'],[.27,'#ffe0b9'],[.4,'#ff7839'],[.5,'#ff502411'],[.6,'#ff992f'],[.73,'#ffd9ae'],[.924,'#ff713e'],[1,'#ff6d3100']])copper.addColorStop(at,c);
   g.save();g.fillStyle=copper;g.globalCompositeOperation='lighter';
   for(let j=0;j<13;j++){
    const v=j/6-1;
    g.globalAlpha=clamp(shine*(.82-.68*abs(v))*(.5+.5*cos(v*5+.82)));
    g.beginPath();
    for(let i=0;i<2;i++){
     for(let l=0;l<=96;l++){
      const n=(l/48-1)*(i?-1:1),x=length*n;
      const t=cos(abs(n)*PI*2+f*6.2),bend=(.064+.936*t*t);
      const y=mid(x)+main*v*.015*bend+(.5-i)*(.54+main*.00095)*(.69+.3*t);
      if(!l&&!i)g.moveTo(x,y);else g.lineTo(x,y)
     }
    }
    g.closePath();g.fill()
   }
   g.restore()
  }
  const opacity=clamp(appear*2);
  function pigment(warmth){
   const chalk=g.createLinearGradient(-main*.24,0,main*.24,0);
   const grey=(r,g,b)=>'rgb('+round(mix(r,255,warmth))+','+round(mix(g,128,warmth))+','+round(mix(b,66,warmth))+')';
   const white=grey(246,245,242),shade=grey(244,243,240);
   chalk.addColorStop(0,white);chalk.addColorStop(.22,shade);
   chalk.addColorStop(.5,grey(220,218,216));
   chalk.addColorStop(.78,shade);chalk.addColorStop(1,white);
   return chalk
  }
  const ivory=pigment(0);
  for(const {ca,cb,rings} of pairs){
   const x0=L.x+ca.x*L.ratio,x1=R.x+cb.x*R.ratio;
   const q=abs((x0+ca.w*L.ratio*.5)+(x1+cb.w*R.ratio*.5))/main;
   const pulse=clamp((f-.046-.209*q)/.699);
   const u=step(.315,.685,pulse);
   if(u===0&&!ca.c||u===1&&!cb.c)continue;
   const flow=sin(PI*pulse)**2;
   const adv=1-step(.002+q*.17,.802+q*.17,appear);
   const stroke=mix(ca.c?1:0,cb.c?1:0,u);
   const height=mix(L.ys,R.ys,span)*stroke;
   const wide=mix(ca.w*L.ratio,cb.w*R.ratio,span);
   const left=mix(x0,x1,span);

   const warmth=flow**2;
   g.globalAlpha=opacity;
   g.fillStyle=flow<.001?ivory:pigment(warmth);
   g.beginPath();
   for(const ring of rings){
    for(let j=0;j<ring.length;j+=4){
     const x=left+wide*mix(ca.c?ring[j]/ca.w:.5,cb.c?ring[j+2]/cb.w:.5,u);
     const y=height*mix(ring[j+1],ring[j+3],u);
     const qx=abs(2*x/main);
     const roll=sin(PI*clamp((f-.046-.209*qx)/.699));
     const sy=(1-.975*roll*roll*roll)*(1-.24*adv);
     const xx=x;
     const yy=y*sy+mid(x)+main*adv*.082;
     if(j===0)g.moveTo(xx,yy);else g.lineTo(xx,yy)
    }
    g.closePath()
   }
   g.fill('evenodd')
  }
  g.restore()
 }
 title.preload=(id,en)=>getPair(labels[en][id],labels[en][cycle(id+1)]);
 return title
}

export function makeArt(host){
 const sculpt=makeSculpture(host),silk=makeSeta(),title=makeTitles();
 function paint(frame){
  const {g,w,h,u,a,b,travel,hover,entry}=frame;
  const X=w*.5,Y=h*.5;
  const ratio=[.177,.172,.176,.179,.172];
  const portrait=step(1.09,.6,w/h);
  const lens=min(frame.ink*(1+portrait*.18),max(h*.78, (h-152)*1.62),h*1.62);
  const size=lens*mix(ratio[a],ratio[b],u)*(1+.078*travel+.018*hover)*(.85+.15*entry);
  frame.r=min(frame.ink*.52,h*.366);
  frame.halfSize=size;
  frame.pipe=sculpt.pipeline;
  frame.pipe?.begin(frame);
  silk(frame);
  vignette(g,X,Y,size*1.41,[[0,'#000000ce'],[.6,'#0603027c'],[.84,'#09060530'],[1,'#09090900']]);
  if(frame.pipe)frame.pipe.title(frame,title);
  else title(frame);
  const art=sculpt.raster(frame,frame.quality||544);
  if(sculpt.pipeline||frame.pipe)return;
  const wh=size*2.92;
  g.imageSmoothingQuality='high';
  g.drawImage(art,X-wh/2-frame.ox*size,Y-wh/2+frame.oy*size,wh,wh)
 }
 paint.preload=(id,en)=>{sculpt.preload(id);title.preload(id,en)};
 paint.dispose=sculpt.dispose;
 paint.hardware=()=>!!sculpt.pipeline;
 return paint
}

/**
 * Mount the decorative scene. The host retains its normal input,
 * navigation, language, accessible links, URL and styles.
 * setPosition takes a continuous slide index. Example: 4.5 blends START and STUDIO.
 */
export function mountSeta(host,options={}){
 if(!host||host.nodeType!==1)throw new TypeError('An element is required.');
 const canvas=surface(2,2);
 canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none';
 host.append(canvas);
 const g=canvas.getContext('2d',{alpha:!!options.transparent}),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const art=makeArt(host);
 let w,h,dpr,ink,ready=false,alive=true,visible=true,dirty=true,raf=0,stamp=0,age=0,time=.38,paused=!!options.paused;
 let en=language(options.lang||host.closest('[lang]')?.lang||document.documentElement.lang);
 let p=pageNumber(options.initial??0),lastP=p,velocity=0,transition=null,pending=null;
 let mx=0,my=0,tx=0,ty=0,want=0,hover=0,preloadId=0;
 let quality=1,frames=0,elapsed=0;
 let follow=null,rate=0;
 function request(){
  if(!raf&&ready&&visible&&alive&&!document.hidden&&w>0&&h>0)raf=requestAnimationFrame(loop)
 }
 function repaint(){dirty=true;request()}
 function fit(){
  const width=host.clientWidth,height=host.clientHeight;
  const scale=min((window.devicePixelRatio||1)*(art.hardware()?1.25:1),2.52,
    sqrt((art.hardware()?5550000:2630000)/max(1,width*height)));
  const guides=options.guide?.getBoundingClientRect().width || width*.80;
  if(width===w&&height===h&&scale===dpr&&guides===ink)return;
  ink=guides;
  w=width;h=height;dpr=scale;
  if(!w||!h)return;
  // Reserve native pixels for the letters, volume and filaments. Ambient
  // glow is deposited behind the optical layers on a less costly surface.
  const density=art.hardware()?min(1,dpr,910/max(w,h)):dpr;
  canvas.width=max(1,round(w*density));canvas.height=max(1,round(h*density));
  g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  repaint()
 }
 function settled(){
  if(typeof options.onSettle==='function')options.onSettle(cycle(round(p)))
 }
 function setPosition(value){
  if(!Number.isFinite(value)||!alive)return;
  transition=pending=follow=null;rate=0;
  if(value!==p){p=value;repaint()}
 }
 // A short critically damped response suppresses the steps in raw touch events.
 // setPosition remains sample-accurate for a host driving its own slider.
 function scrub(value){
  if(!alive||!Number.isFinite(value)||transition?.jump)return;
  if(reduced.matches||paused){setPosition(value);return}
  transition=pending=null;follow=value;repaint()
 }
 function travelTo(end,duration=1090){
  if(!alive||!Number.isFinite(end))return;
  pending=follow=null;
  if(reduced.matches||paused||!duration||abs(end-p)<.00001){
   transition=null;p=lastP=end;velocity=rate=0;repaint();settled();return
  }
  const dir=Math.sign(end-p),length=abs(end-p);
  const initial=clamp(dir*rate*.001*duration,-min(.56,length*1.05),length*2.15);
  transition={from:p,to:end,clock:0,last:performance.now(),duration:max(1,duration),jump:false,initial:dir*initial};
  repaint()
 }
 function goTo(section,duration=1090){
  const i=pageNumber(section);
  if(transition){
   pending=cycle(transition.to)===i?null:[i,duration];
   return
  }
  const base=round(p),dest=base+cycle(i-cycle(base)+2)-2;
  travelTo(dest,duration);
  if(transition&&Number.isInteger(p)&&abs(dest-p)>1)transition.jump=true
 }
 function stepScene(dir){
  if(transition){
   if(transition.jump||Math.sign(transition.to-p)===dir)return;
   const dest=transition.to+dir;
   travelTo(dest,max(270,970*abs(dest-p)));
   return
  }
  travelTo(round(p)+dir)
 }
 function reducedChanged(){
  if(reduced.matches){
   mx=my=tx=ty=hover=want=velocity=rate=0;follow=null;
   if(transition)travelTo(transition.to,0)
  }
  repaint()
 }
 function loop(ms){
  raf=0;if(!alive||!visible||document.hidden||!ready||!w||!h)return;
  const delta=stamp?max(0,ms-stamp):16.67,running=!!transition||follow!==null||lastP!==p;
  const still=reduced.matches||paused;
  if(!dirty&&!running&&delta<(age<1.2||abs(velocity)>.015||abs(tx-mx)+abs(ty-my)+abs(hover-want)>.01?12:29)){
   request();return
  }
  const dt=clamp(delta*.001,.001,.080);
  // Calibrate on the entrance. Keep the fibre count and render size fixed
  // throughout motion so that a slow frame cannot change the drawing.
  if(!art.hardware()&&!running&&!still&&age>.13&&delta>0&&frames<10){
   elapsed+=delta;
   if(++frames===10)quality=elapsed/frames>58?.64:elapsed/frames>36?.75:elapsed/frames>24?.89:1
  }
  stamp=ms;dirty=false;
  if(!still){time+=dt;age+=delta*.001}
  let pairs=null,done=false;
  if(follow!==null){
   const k=52,decay=exp(-k*dt),rest=p-follow,j=rate+k*rest;
   p=follow+(rest+j*dt)*decay;rate=(rate-k*j*dt)*decay;
   if(abs(p-follow)<.00002&&abs(rate)<.002){p=follow;rate=0;follow=null}
  }else if(transition){
   const {from,to,duration,jump,initial}=transition;
   // The transition follows elapsed visible time. Even if the platform
   // throttles RAF, the gesture never stretches over a fixed frame count.
   transition.clock+=max(0,ms-transition.last);transition.last=max(ms,transition.last);
   const f=clamp(transition.clock/duration),q=ease(f);
   const before=p;
   p=mix(from,to,q)+initial*f*(1-f)**4;
   rate=(p-before)/dt;
   if(jump&&f<1){
    const forward=to>from;
    pairs=forward?between(from,to,q):between(to,from,1-q)
   }
   if(f>=1){p=to;rate=0;transition=null;done=true}
  }
  velocity=still?0:mix(velocity,clamp((p-lastP)/dt,-2,2),1-exp(-dt*8));
  lastP=p;
  mx=mix(mx,tx,1-exp(-dt*5));my=mix(my,ty,1-exp(-dt*5));hover=mix(hover,want,1-exp(-dt*4));
  const position=reduced.matches?round(p):p;
  const frame={w,h,ink,g,dpr,t:time,p:position,...(pairs||phase(position)),velocity,mx,my,hover,en,
   entry:still||options.intro===false?1:step(0,.79,age),compact:w<650||h<520,transparent:!!options.transparent,
   detail:quality,quality:round(clamp(min(h*.77,ink*.57)*dpr,205,784)*quality)};
  const fast=art.hardware();
  g.save();art(frame);g.restore();
  if(fast&&!art.hardware()){dpr=0;fit()}
  if(!canvas.hasAttribute('data-ready')){canvas.setAttribute('data-ready','');host.setAttribute('data-drawn','')}
  if(done){
   const next=pending;pending=null;settled();
   if(next&&!transition)goTo(...next)
  }
  if(options.onDraw)options.onDraw(frame);
  if(!still||transition||dirty)request()
 }
 function setPointer(x,y){
  if(reduced.matches||paused||!Number.isFinite(x)||!Number.isFinite(y))return;
  tx=clamp(x,-1,1);ty=clamp(y,-1,1);want=1-step(.18,.58,sqrt(x*x+y*y));repaint()
 }
 function clearPointer(){tx=ty=want=0;repaint()}
 function setPaused(v){
  paused=!!v;
  if(paused&&transition)travelTo(transition.to,0);
  if(paused){age=max(age,1);follow=null;rate=0}
  repaint()
 }
 function setLanguage(v){en=language(v);repaint()}
 function onShow(){if(!document.hidden){stamp=performance.now();if(transition)transition.last=stamp;repaint()}}
 const resize=new ResizeObserver(fit);resize.observe(host);
 if(options.guide)resize.observe(options.guide);
 const visibility=new IntersectionObserver(events=>{visible=events[events.length-1].isIntersecting;if(visible)onShow()});
 visibility.observe(host);
 host.addEventListener('seta:contextlost',repaint);
 document.addEventListener('visibilitychange',onShow);
 reduced.addEventListener?.('change',reducedChanged);
 window.addEventListener('resize',fit,{passive:true});
 fit();
 let warmed=0;
 const schedule=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:350}):setTimeout(fn,92);
 function warmup(){
  if(!alive||warmed>=5)return;
  if(transition||follow!==null){preloadId=schedule(warmup);return}
  art.preload(cycle(round(p)+[0,1,-1,2,-2][warmed++]),en);
  if(warmed<5)preloadId=schedule(warmup)
 }
 const loaded=Promise.resolve().then(()=>{
  if(!alive)return;
  ready=true;repaint();preloadId=schedule(warmup)
 });
 function destroy(){
  alive=false;transition=pending=follow=null;cancelAnimationFrame(raf);
  if(window.cancelIdleCallback)cancelIdleCallback(preloadId);else clearTimeout(preloadId);
  resize.disconnect();visibility.disconnect();
  host.removeEventListener('seta:contextlost',repaint);
  document.removeEventListener('visibilitychange',onShow);
  window.removeEventListener('resize',fit);
  reduced.removeEventListener?.('change',reducedChanged);
  canvas.remove();art.dispose()
 }
 return {get position(){return p},get active(){return cycle(round(p))},get moving(){return !!transition||follow!==null},get jumping(){return !!transition?.jump},
  ready:loaded,setPosition,scrub,goTo,next:()=>stepScene(1),previous:()=>stepScene(-1),setPointer,clearPointer,setPaused,setLanguage,destroy,
  settle:(value,duration)=>travelTo(round(value),duration)}
}

