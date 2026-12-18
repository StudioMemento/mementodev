function i(o,t){let r=o.material,e=r.name.split("_")[0];return["UPPER","SOLE","LOGOSX"].includes(e)?(e==="SOLE"&&(r.onBeforeCompile=a=>{a.uniforms.uRubber=t,a.fragmentShader=`uniform float uRubber;
`+a.fragmentShader.replace("#include <map_fragment>",`
       #include <map_fragment>
       vec3 albedo=diffuseColor.rgb;
       float gum=smoothstep(.04,.23,(albedo.r-albedo.b)/max(.028,albedo.r));
       float grain=dot(albedo,vec3(.3,.56,.14));
       vec3 finish=uRubber>0.0?vec3(.69,.69,.685)*clamp(.65+grain,.57,1.27):
                                 vec3(.022,.022,.024)*clamp(.53+grain*1.6,.36,1.7);
       diffuseColor.rgb=mix(albedo,finish,gum*abs(uRubber));
      `)}),r.roughness=e==="SOLE"?.77:e.startsWith("LOGO")?.39:.67,r.metalness=e.startsWith("LOGO")?.15:.02,!0):!1}export{i as a};
