import * as T from 'three'

// Impulso V3. Model coordinates are reconstructed from the baked glass bounds,
// including the per-primitive quantization transform of the web export.
const vertex=`
 varying vec3 vLocal,vP,vN,vObject;
 uniform vec3 lo,invSize;
 void main(){
   vLocal=(position-lo)*invSize;
   vec4 p=modelViewMatrix*vec4(position,1.);
   vP=p.xyz;
   vN=normalMatrix*normal;
   vObject=normal;
   gl_Position=projectionMatrix*p;
 }`
const common=`
 uniform mat4 modelViewMatrix;
 varying vec3 vLocal,vP,vN,vObject;
 uniform vec3 hue,foil;
 float g(float x){return exp(-x*x);}
 float edge(float x,float w,float fall){return 1.-smoothstep(w,w+fall,abs(x));}
 vec3 panels(vec3 q){
  float a=q.x+.12*q.y;
  float hi=edge(q.y-.81,.038,.087)+edge(a-.94,.041,.045)+.57*edge(a+.78,.04,.06);
  return vec3(1.,.945,.84)*hi+foil*(.19+.45*g(2.4*a)+.22*g(4.*(q.y-.2)));
 }
 void main(){
  vec3 n=normalize(vN), e=normalize(-vP), q=reflect(-e,n), N=normalize(vObject);
  vec3 white=vec3(1.,.966,.88);
  float fres=pow(max(0.,1.-dot(e,n)),2.);
  vec3 col;
`
// The nested liquid chamber uses the studio model's dimensions. Refract one
// analytical ray instead of copying the entire screen to a transmission map.
const glass=common+`
  vec3 p=vLocal*vec3(2.,2.289,1.2)-vec3(1.,1.16,.60);
  vec3 d=normalize(refract(-e,n,.6601)*mat3(modelViewMatrix));
  vec3 dim=vec3(.886,.965,.487);
  vec3 u=1./(d+vec3(.00001));
  vec3 t0=(-dim-p)*u,t1=(dim-p)*u,tmin=min(t0,t1),tmax=max(t0,t1);
  float a=max(tmin.x,max(tmin.y,tmin.z)),b=min(tmax.x,min(tmax.y,tmax.z));
  vec3 lp=p+d*(a+.092);
  vec3 delta=abs(lp)-dim+.154;
  float sd=length(max(delta,0.))+min(0.,max(delta.x,max(delta.y,delta.z)))-.154;
  float volume=smoothstep(.001,.022,b-a)*(1.-smoothstep(-.018,.021,sd));
  float fill=volume*(1.-smoothstep(.936,.949,p.y));
  float side=abs(N.x),face=abs(N.z);
  float along=mix(lp.x,lp.z*1.72,side);
  float hot=.48*g((along+.17)*1.44)*g((lp.y-.12)*1.25)+.38*g((along+.65)*3.9)*g((lp.y+.05)*1.8);
  vec3 inside=(.068+hot)*hue+foil*.037;
  inside*=.47+.58*smoothstep(-.98,.2,lp.y);
  inside+=hue*(.85*g((abs(along)-.842)*34.)+.52*g((lp.y+.89)*47.)+.57*g((lp.y-.892)*20.));
  inside+=foil*.58*g((lp.y-.94)*61.);
  float wall=min(abs(abs(p.x)-.927),abs(abs(p.z)-.523));
  float bevel=g((wall-.014)*124.)+.56*g((wall-.059)*139.)+g((abs(p.y)-1.027)*62.);
  float foot=1.-smoothstep(-1.04,-.87,p.y);
  vec3 pane=vec3(.032,.015,.011)+panels(q)*(.087+.39*fres)+hue*(.047+bevel*.53);
  pane+=foil*(bevel*(.26+.26*cos(6.*p.y+3.*p.x))+.79*g((p.y+1.106)*81.));
  pane+=foot*(hue*.12+foil*(.14+.68*g((p.x+.54)*4.8))*g((p.y+1.015)*12.));
  col=mix(pane,inside,fill);
  col+=foil*.84*g((p.y-.94)*171.)*volume;
  col+=panels(q)*(.023+.18*fres+.089*(1.-fill));
  col+=white*(.09+.72*pow(fres,2.))*edge(q.x+.34,.016,.018);
  col+=white*min(.91,2.1*fres*fres)*(.5+.41*cos(q.y*8.+q.x*5.));
  col*=1.-.24*side;
  col+=side*foil*.83*g((abs(p.z)-.474)*48.);
  col+=white*.135*g((abs(p.x)-.976)*57.)*face;
`
const cap=common+`
  float a=atan(n.x,n.z);
  float L=sin(a+.09*vLocal.y);
  float spot=1.28*g((L+.64)*6.)+.89*g((L-.69)*5.3)+.36*g((L+.25)*5.8);
  float shine=edge(L+.64,.043,.095)+.6*edge(L-.74,.034,.054)+.43*edge(L-.914,.012,.02);
  vec3 brushed=foil*(.145+spot)*(.84+.25*vLocal.y)+white*shine*.94;
  float th=atan(N.x+.001,N.z+.001)+atan(vLocal.x-.5,vLocal.z-.5);
  vec3 top=foil*(.54+.15*cos(2.*th)+.13*cos(4.*th+1.))+.16*white;
  col=mix(brushed,top,smoothstep(.79,.99,abs(N.y)));
  col+=panels(q)*(.11+.58*smoothstep(.07,.55,abs(N.y))*(1.-smoothstep(.83,1.,abs(N.y))));
  col+=white*.57*pow(fres,3.)+foil*.8*(g((vLocal.y-.968)*122.)+g((vLocal.y-.026)*109.));
`
const fragEnd=`
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
function optical(o,kind){
 const geo=o.geometry
 geo.computeBoundingBox()
 const lo=geo.boundingBox.min.clone(), size=geo.boundingBox.getSize(new T.Vector3())
 const invSize=new T.Vector3(1,1,1).divide(size)
 const fresh=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:(kind==='Cristallo'?glass:cap)+fragEnd,
  uniforms:{lo:{value:lo},invSize:{value:invSize},hue:{value:new T.Color()},foil:{value:new T.Color()}}})
 fresh.name=kind
 o.material.dispose();o.material=fresh
 return fresh
}
export function finishAuren(root,index=0){
 const tint=['#ff8413','#bb77ff','#cfda49'][index],gold=['#ffb55c','#dfc4ff','#f4e591'][index]
 root.traverse(o=>{
  if(!o.isMesh)return
  let m=o.material
  const tag=m.name
  if(tag==='Cristallo'||tag==='Metallo satinato'||tag==='Ottone'){
   if(!m.isShaderMaterial)m=optical(o,tag)
   m.uniforms.hue.value.set(tint);m.uniforms.foil.value.set(gold)
  }else if(tag==='Logo'||tag==='Firma'){
   if(!m.isMeshBasicMaterial){
    const ink=new T.MeshBasicMaterial({map:m.map,alphaTest:.02,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
    ink.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n diffuseColor.a=min(1.,diffuseColor.a*1.72);")};ink.map.anisotropy=4;ink.name=tag
    m.dispose();o.material=m=ink
   }
   m.color.set(['#fff4d8','#fff3ff','#ffffdd'][index])
  }else if(['Ambra','Tubo','Pompa'].includes(tag)){
   // In the assembled pose the pump is covered. The liquid is shaded in the glass pass.
   o.visible=false
  }else if(!m.isMeshBasicMaterial){
   const basic=new T.MeshBasicMaterial({color:tag==='Collo'?'#774428':'#372119'})
   basic.name=tag;m.dispose();o.material=basic
  }
 })
}
