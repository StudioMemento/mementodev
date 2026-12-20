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
      vec2 p=2.*vUv-1.;
      float r=length(p);
      if (r>=1.) discard;
      // The ground has a soft graphite finish. The reflected surface grows
      // rougher as it approaches the viewer, fading softly into the page.
      vec2 at=vec2(vUv.x,1.-vUv.y);
      vec2 stepSize=texel*vec2(.84,1.38)*(.82+smoothstep(.41,.95,at.y)*2.);
      vec2 x=vec2(stepSize.x,0.),y=vec2(0.,stepSize.y);
      vec4 b=readLight(at)*.24;
      b+=.12*(readLight(at+x)+readLight(at-x)+readLight(at+y)+readLight(at-y));
      b+=.07*(readLight(at-x-y)+readLight(at+x-y)+readLight(at+x+y)+readLight(at-x+y));
      float sheen=.084+.046*vUv.y+.05*exp(-5.*dot(p-vec2(-.45,.33),p-vec2(-.45,.33)));
      vec3 graphite=vec3(.961,.964,1.)*sheen*(.53+.47*smoothstep(.02,.58,r));
      vec3 image=sqrt(max(b.rgb,vec3(0.)))*b.a;
      float weight=.36*(1.-smoothstep(.43,.88,at.y))*(1.-smoothstep(.72,1.,r));
      vec3 surface=graphite*(1.-.55*weight*b.a)+weight*image;
      // Smooth value AND slope at the perimeter, with a long shoulder.
      float fade=1.-smoothstep(.32,1.,r);
      // Dither after evaluating the fade, including the last few levels
      // against the #090909 page. Screen-space noise stays fixed on a turn.
      float alpha=fade*fade*(1.55-.55*fade);
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
      float gain=smoothstep(0.,.11,alpha)/max(alpha,.06);
      gl_FragColor=vec4(surface+vec3(noise*(3.25/255.)*gain),alpha);
    }`
 })
 const plate=new T.Mesh(new T.PlaneGeometry(2,2),material)
 plate.frustumCulled=false
 plate.name='Satin glass';plate.renderOrder=-5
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
