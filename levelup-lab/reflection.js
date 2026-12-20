import * as T from 'three'
import measurements from './measurements.json'

import {floorRatio} from './framing.js'

// The model and its reflection share a parallel, level viewing direction.
// Only the soft base has a visible depth in screen space.
export function makeFloor(model,scene,shadow,renderer){
 const row=measurements[model.profile]
 const rim=1,depth=floorRatio
 function eye(top,bottom){
  const c=new T.OrthographicCamera(-rim,rim,top,bottom,2.2,24)
  c.position.z=10;c.updateMatrixWorld()
  return c
 }
 const camera=eye(row.top,-depth),mirror=eye(depth,0)
 shadow.traverse(o=>{
  if(!o.isMesh)return
  o.renderOrder=-4
  o.material.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    gl_Position.y += projectionMatrix[1][1] * (mvPosition.z+10.) * .026;
    gl_Position.z = .9 * gl_Position.w;`)
  }
 })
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
      if (r>=1.) discard;
      // The ground has a soft graphite finish. The reflected surface grows
      // rougher as it approaches the viewer, fading softly into the page.
      vec2 at=vec2(vUv.x,max(0.,1.-2.*vUv.y));
      vec2 stepSize=texel*vec2(.72,1.18)*(.72+smoothstep(.42,.98,at.y)*1.7);
      vec2 x=vec2(stepSize.x,0.),y=vec2(0.,stepSize.y);
      vec4 b=readLight(at)*.24;
      b+=.12*(readLight(at+x)+readLight(at-x)+readLight(at+y)+readLight(at-y));
      b+=.07*(readLight(at-x-y)+readLight(at+x-y)+readLight(at+x+y)+readLight(at-x+y));
      float sheen=.126+.068*vUv.y+.081*exp(-5.*dot(p-vec2(-.45,.63),p-vec2(-.45,.63)));
      vec3 graphite=vec3(.961,.964,1.)*sheen*(.53+.47*smoothstep(.02,.58,r));
      vec3 image=sqrt(max(b.rgb,vec3(0.)))*b.a;
      float weight=.4*(1.-smoothstep(.497,.503,vUv.y))*(1.-smoothstep(.57,1.04,at.y))*(1.-smoothstep(.84,1.,r));
      vec3 surface=graphite*(1.-.55*weight*b.a)+weight*image;
      // Smooth value AND slope at the perimeter, with a long shoulder.
      float fade=1.-smoothstep(.32,1.,r);
      gl_FragColor=vec4(surface,fade*fade*(1.55-.55*fade));
    }`
 })
 const plate=new T.Mesh(new T.PlaneGeometry(2*rim,2*rim),material)
 plate.position.z=-8
 plate.name='Satin glass';plate.renderOrder=-5
 scene.add(plate)
 function resize(width,{rim,depth,scale,upper}){
  // Use one physical pixel scale for both axes. With the new common floor
  // its radius in *rig units* must change when a different model is fitted.
  plate.scale.set(rim,depth,1)
  for(const cam of [camera,mirror]){
   Object.assign(cam,{left:-rim,right:rim,top:cam===camera?upper/scale:depth,bottom:cam===camera?-depth:0})
   cam.updateProjectionMatrix()
  }
  const w=Math.min(512,Math.max(112,Math.round(width*.48))),h=Math.max(14,Math.ceil(w*depth/(2*rim)))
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
