import * as T from 'three'
import measurements from './measurements.json'
import {frame} from './framing'

// A second camera just below the floor covers only the strip visible in
// the mirror. No recursive scene, new GL context or full-size colour copy.
export function makeFloor(model,scene,shadow,renderer){
 const row=measurements[model.profile]
 const {rim,depth}=frame(model,row,1,1)
 const tilt=T.MathUtils.degToRad(model.tilt)
 function eye(front,top,bottom){
  const c=new T.OrthographicCamera(-rim,rim,top,bottom,2.2,24)
  c.position.set(0,front*10*Math.sin(tilt),10*Math.cos(tilt))
  c.lookAt(0,0,0);c.updateMatrixWorld()
  return c
 }
 const camera=eye(1,row.top,-depth),mirror=eye(-1,depth,-depth)
 const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
 const uniforms={reflection:{value:target.texture},texel:{value:new T.Vector2()}}
 const material=new T.ShaderMaterial({
  uniforms,toneMapped:false,transparent:true,depthWrite:false,
  vertexShader:`
    varying vec2 vUv;
    void main(){
      vUv=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 vUv;
    uniform sampler2D reflection;
    uniform vec2 texel;
    vec4 readLight(vec2 uv){return texture2D(reflection,uv);}
    void main(){
      vec2 p=2.*vUv-1.;
      float r=length(p);
      float aa=max(fwidth(r),.001);
      if (r>1.+aa) discard;
      // The ground has a soft graphite finish. The reflected surface grows
      // rougher as it approaches the viewer, fading into the front bevel.
      vec2 at=vec2(vUv.x,1.-vUv.y);
      vec2 stepSize=texel*vec2(.72,1.18)*(.72+smoothstep(.42,.98,at.y)*1.7);
      vec2 x=vec2(stepSize.x,0.),y=vec2(0.,stepSize.y);
      vec4 b=readLight(at)*.24;
      b+=.12*(readLight(at+x)+readLight(at-x)+readLight(at+y)+readLight(at-y));
      b+=.07*(readLight(at-x-y)+readLight(at+x-y)+readLight(at+x+y)+readLight(at-x+y));
      float sheen=.085+.060*vUv.y+.073*exp(-5.*dot(p-vec2(-.45,.63),p-vec2(-.45,.63)));
      vec3 graphite=vec3(.961,.964,1.)*sheen*(.51+.49*smoothstep(.04,.91,r));
      vec3 image=sqrt(max(b.rgb,vec3(0.)))*b.a;
      float weight=.42*(1.-smoothstep(.57,1.04,at.y))*(1.-smoothstep(.84,1.,r));
      vec3 surface=graphite*(1.-.55*weight*b.a)+weight*image;
      float edge=(1.-smoothstep(.0,aa*1.1,abs(1.-r)));
      surface+=edge*(.16+.14*abs(p.x)+.05*p.y);
      gl_FragColor=vec4(surface,1.-smoothstep(1.-aa*.55,1.+aa*.55,r));
    }`
 })
 const plate=new T.Mesh(new T.PlaneGeometry(2*rim,2*rim),material)
 plate.rotation.x=-Math.PI/2;plate.position.y=-.0006
 plate.name='Satin glass';plate.renderOrder=-5
 scene.add(plate)
 function resize(width){
  const w=Math.min(512,Math.max(112,Math.round(width*.48))),h=Math.ceil(w*depth/rim)
  target.setSize(w,h)
  uniforms.texel.value.set(1/w,1/h)
 }
 function show(){
  plate.visible=shadow.visible=false
  const old=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,mirror)
  }finally{
   renderer.setRenderTarget(old)
   plate.visible=shadow.visible=true
  }
  renderer.render(scene,camera)
 }
 return {show,resize,plate,camera,dispose(){target.dispose()}}
}
