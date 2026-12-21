import * as T from 'three'
import measurements from './measurements.json'

import {sine,cosine,setGate} from './framing.js'

// Mirror the lens position AND its target through the ground. The texture
// is a narrow, vertically reversed strip from that reflected perspective.
export function makeFloor(model,scene,shadow,renderer){
 const {center,distance,offset}=measurements[model.profile]
 function eye(side){
  const c=new T.PerspectiveCamera(20,1,.2,65)
  c.position.set(0,side*(center+distance*sine),distance*cosine)
  c.lookAt(0,side*center,0);c.updateMatrixWorld()
  return c
 }
 const camera=eye(1),mirror=eye(-1)
 shadow.traverse(o=>{if(o.isMesh)o.renderOrder=-4})
 const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
 const uniforms={reflection:{value:target.texture},texel:{value:new T.Vector2()},band:{value:1}}
 const material=new T.ShaderMaterial({
  uniforms,toneMapped:false,transparent:true,depthWrite:false,
  vertexShader:`
    varying vec2 vUv;
    uniform float band;
    void main(){
      vUv=uv;
      gl_Position=vec4(uv.x*2.-1.,uv.y*band-1.,.9999,1.);
    }`,
  fragmentShader:`
    varying vec2 vUv;
    uniform sampler2D reflection;
    uniform vec2 texel;
    vec4 readLight(vec2 uv){return texture2D(reflection,uv);}
    void main(){
      // Preserve coverage in the mirror buffer, including the blurred
      // silhouette. Nothing at all is drawn over an empty stretch of floor.
      vec2 at=vec2(vUv.x,1.-vUv.y);
      vec2 stepSize=texel*vec2(.84,1.38)*(.82+smoothstep(.41,.95,at.y)*2.);
      vec2 x=vec2(stepSize.x,0.),y=vec2(0.,stepSize.y);
      vec4 b=readLight(at)*.24;
      b+=.12*(readLight(at+x)+readLight(at-x)+readLight(at+y)+readLight(at-y));
      b+=.07*(readLight(at-x-y)+readLight(at+x-y)+readLight(at+x+y)+readLight(at-x+y));
      float fade=1.-smoothstep(.42,.985,at.y);
      float alpha=.31*b.a*fade;
      if(alpha<.0005)discard;
      vec3 image=sqrt(max(b.rgb/max(b.a,.0001),vec3(0.)));
      // Straight alpha. Three premultiplies during blending. Keep the last
      // few quantisation steps stationary during a drag.
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
      gl_FragColor=vec4(image,max(0.,alpha+noise*min(alpha,1./255.)));
    }`
 })
 const plate=new T.Mesh(new T.PlaneGeometry(2,2),material)
 plate.frustumCulled=false
 plate.name='Reflection only';plate.renderOrder=-5
 scene.add(plate)
 function resize(width,{rim,depth,scale,upper}){
  const top=upper/scale,height=top+depth
  setGate(camera,distance,rim*2,height,0,(top-depth)/2-offset)
  setGate(mirror,distance,rim*2,2*depth,0,offset)
  uniforms.band.value=4*depth/height
  const w=Math.min(512,Math.max(112,Math.round(width*.48))),h=Math.max(14,Math.ceil(w*depth/rim))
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
