import * as T from 'three'
import {lines} from './media'

// Edge pigment, colour travel, aluminium flakes, metal, roughness, varnish,
// varnish roughness and reflection gain. The lacquer sits over the base coat.
const recipes=[
 ['#cedbea',.37,.025,.97,.185,.31,.16,1.14],
 ['#fe5434',.40,.23,.49,.32,.82,.22,.74],
 ['#9932d7',.96,.28,.61,.31,.66,.23,.83],
 ['#ffc68b',.62,.21,.24,.385,.55,.31,.82],
 ['#bbb55a',.67,.42,.67,.34,.69,.245,.88]
]

// Repeatable pigment grain. Mip filtering keeps flakes still at a distance.
// Project from the original mesh positions, continuous across panel seams.
function mica(){
 const side=128,pixels=new Uint8Array(side*side*4)
 let seed=918
 for(let k=0;k<pixels.length;k+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  pixels[k]=seed>>>24
  pixels[k+1]=pixels[k]>224?255:0
  pixels[k+2]=seed>>>16&255;pixels[k+3]=255
 }
 const tex=new T.DataTexture(pixels,side,side)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

export function carPaint(m){
 const edge={value:new T.Color()},coat={value:new T.Vector2()}
 m.flakes=mica()
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{edgeInk:edge,paintMix:coat,micaGrain:{value:m.flakes}})
  shader.vertexShader='varying vec3 paintPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   paintPos=position * .00028356;
  `)
  shader.fragmentShader='varying vec3 paintPos; uniform sampler2D micaGrain; uniform vec3 edgeInk; uniform vec2 paintMix;\n'+
   shader.fragmentShader.replace('#include <lights_physical_fragment>',`
    float facing=clamp(isOrthographic?abs(normal.z):abs(dot(normal,normalize(vViewPosition))),0.,1.);
    float edgeFactor=1.-smoothstep(.07,.82,facing);
    vec2 uvGrain=vec2(paintPos.z+.57*paintPos.y,paintPos.x-.74*paintPos.y)*2.65;
    vec3 grain=texture2D(micaGrain,uvGrain).rgb;
    float sparkle=paintMix.y*(grain.g-.12);
    diffuseColor.rgb=mix(diffuseColor.rgb,edgeInk,edgeFactor*paintMix.x);
    diffuseColor.rgb*=1.+.41*sparkle;
    roughnessFactor=clamp(roughnessFactor+.145*paintMix.y*(grain.r-.5)-.14*sparkle,.11,.52);
    #include <lights_physical_fragment>
   `)
 }
 return i=>{
  const [ink,travel,flakes,metal,base,gloss,blur,gain]=recipes[i]
  m.color.set(lines[2][i].light)
  m.metalness=metal;m.roughness=base
  m.clearcoat=gloss;m.clearcoatRoughness=blur
  m.envMapIntensity=gain
  edge.value.set(ink);coat.value.set(travel,flakes)
 }
}
