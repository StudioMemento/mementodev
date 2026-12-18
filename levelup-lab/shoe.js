// UVs and batches are baked into the GLB and shared with packaging.
export function trimShoe(o,rubber){
    const m=o.material,k=m.name.split('_')[0]
    if(!['UPPER','SOLE','LOGOSX'].includes(k))return false
    // Replace just the gum rubber on the sole. The stitched edge, grain,
    // normal map, coloured uppers and the metallic emblems keep their detail.
    if(k==='SOLE'){
     m.onBeforeCompile=shader=>{
      shader.uniforms.uRubber=rubber
      shader.fragmentShader='uniform float uRubber;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec3 albedo=diffuseColor.rgb;
       float gum=smoothstep(.04,.23,(albedo.r-albedo.b)/max(.028,albedo.r));
       float grain=dot(albedo,vec3(.3,.56,.14));
       vec3 finish=uRubber>0.0?vec3(.69,.69,.685)*clamp(.65+grain,.57,1.27):
                                 vec3(.022,.022,.024)*clamp(.53+grain*1.6,.36,1.7);
       diffuseColor.rgb=mix(albedo,finish,gum*abs(uRubber));
      `)
     }
    }
    m.roughness=k==='SOLE'?.77:k.startsWith('LOGO')?.39:.67
    m.metalness=k.startsWith('LOGO')?.15:.02
    return true
}

