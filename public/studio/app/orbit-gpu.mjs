import {createCrown, createDistrict, districtLens, horizonURL, metalURL} from './orbit.mjs';

export const skyVert=`#version 300 es
out vec2 uv;
void main(){
    uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
    gl_Position=vec4(uv*2.-1.,1.,1.);
}`;
export const skyFrag=`#version 300 es
precision highp float;
uniform vec4 sky;
uniform vec4 camera;
uniform sampler2D horizonMap;
in vec2 uv;
out vec4 colour;
void main(){
  vec2 p=vec2((uv.x-.5)*camera.x,.5-uv.y);
  vec2 coord=vec2(sky.x,.655)+vec2(p.x,p.y+.5-sky.y)/sky.zw;
  vec3 c=texture(horizonMap,coord).rgb;
  float fade=1.-smoothstep(.93,1.28,coord.y);
  c=mix(vec3(.064,.102,.127),c,fade);
  c=mix(c,vec3(.040,.080,.110)+.025*clamp(coord.y,-.32,.2),1.-smoothstep(.0,.24,coord.y));
  float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  colour=vec4(c*(.97+.03*smoothstep(.15,.64,coord.y))+d/255.,1.);
}`;
export const districtVert=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec2 st;
uniform vec4 camera;
uniform vec4 basis;
out vec3 local;
out vec2 uv;
out float metres;
void main(){
    float across=dot(position.xz,basis.xy);
    float z=camera.w-dot(position.xz,vec2(-basis.y,basis.x));
    float h=position.y-basis.z;
    // Off-axis city lens, with a large near clip plane for depth precision.
    gl_Position=vec4(across*2.*camera.y/camera.x,h*2.*camera.y+z*(1.-2.*camera.z),
        1.040816327*z-8.1632653,z);
    local=position; metres=z; uv=st;
}`;
export const districtFrag=`#version 300 es
precision highp float;
uniform sampler2D metal;
uniform sampler2D horizonMap;
uniform vec4 sky;
uniform vec4 camera;
uniform vec3 drift;
in vec3 local;
in vec2 uv;
in float metres;
out vec4 colour;
void main(){
    vec3 n=normalize(cross(dFdx(local),dFdy(local)));
    vec3 rgb=texture(metal,uv).rgb;
    float mat=floor(uv.y*16.);
    float face=dot(n,normalize(vec3(-.2,.35,.92)));
    float glint=pow(abs(dot(n,normalize(vec3(.14,.28,.96)))),16.);
    float flash=step(14.5,mat)*(.925+.075*sin(drift.x*2.15+local.z));
    float diffuse=.65+.23*face+.43*max(0.,n.y)+.14*glint;
    // The thin emittance line wraps underneath the louvers.
    if(mat>9.5&&mat<12.5) {
        float s=fract(uv.x*32.);
        rgb*=.86+.096*cos(uv.x*118.7);
        rgb*=.54+.46*smoothstep(.019,.065,min(s,1.-s));
        rgb*=1.-.52*(1.-smoothstep(.017,.041,abs(fract(uv.y*16.)-.42)));
    }
    if(mat>12.5&&mat<13.5){
        float lane=fract(uv.y*16.);
        
        float speed=lane<.5?1.:-1.;
        float flow=fract(uv.x*2.-speed*drift.x*.28+floor(lane*4.)*.245);
        float tail=pow(abs(flow*2.-1.),3.);
        float stripe=min(min(abs(lane-.297),abs(lane-.374)), min(abs(lane-.676),abs(lane-.745)));
        float aa=fwidth(lane)*.54;
        float core=1.-smoothstep(max(.001,.017-aa),.021+aa,stripe);
        rgb=rgb*vec3(.78,.535,.312)+vec3(1.,.48,.21)*(.27+tail*.25)*exp(-stripe*12.);
        rgb+=vec3(.95,.83,.68)*core*(.31+.31*tail);
    }else if(mat>14.5)rgb=vec3(1.,.71,.42)*flash;
    else {
        rgb*=mix(diffuse,1.11,smoothstep(.21,.69,rgb.r));
        rgb+=vec3(.050,.069,.083)*(.24*face+glint+max(0.,n.y)*.71);
    }
    vec2 p=vec2((gl_FragCoord.x*drift.y-.5)*camera.x,.5-gl_FragCoord.y*drift.z);
    vec2 coord=vec2(sky.x,.655)+vec2(p.x,p.y+.5-sky.y)/sky.zw;
    vec3 farColour=texture(horizonMap,coord).rgb;
    // Step down into the marine layer. Mask by actual height, with a separate
    // distance term; tall masts can stand clear of haze surrounding a terrace.
    float h=local.y+1.6*sin(.27*local.z+.41*local.x)+1.2*sin(local.x*.52-.06*local.z);
    float fog=smoothstep(53.,189.,metres)*.69;
    float cover=1.-smoothstep(-26.,-14.,h);
    fog+=cover*(1.-fog);
    vec3 mist=mix(vec3(.205,.277,.31),farColour,.42+.58*cover);
    if(mat>12.5&&mat<13.5)fog*=.51;
    if(mat>1.5&&mat<2.5)rgb+=vec3(.38,.178,.050)*exp(-6.*abs(fract(uv.y*16.)-.63));
    if(n.y>.89)rgb+=vec3(.035,.049,.054)*(sin(local.x*.4)*.5+.5);
    rgb=mix(rgb,mist,fog);
    float f=smoothstep(12.,32.,metres);
    colour=vec4(mix(farColour,rgb,f),1.);
}`;
export const lightsVert=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
uniform vec4 camera;
uniform vec4 basis;
uniform vec3 drift;
out float power;
void main(){
    float across=dot(position.xz,basis.xy);
    float z=camera.w-dot(position.xz,vec2(-basis.y,basis.x));
    float h=position.y-basis.z;
    gl_Position=vec4(across*2.*camera.y/camera.x,h*2.*camera.y+z*(1.-2.*camera.z),
        1.040816327*z-8.254,z);
    gl_PointSize=clamp(2.4*camera.y/(drift.z*max(z,4.)),4.,70.);
    power=smoothstep(12.,32.,z)*(1.-smoothstep(70.,174.,z))*(.87+.13*sin(drift.x*2.15+position.z));
}`;
export const lightsFrag=`#version 300 es
precision highp float;
in float power;
out vec4 colour;
void main(){
    float r=length(gl_PointCoord-.5)*2.;
    float glow=pow(max(0.,1.-r),3.)*.45+exp(-90.*r*r)*.82;
    colour=vec4(vec3(1.,.423,.105)*power*glow,0.);
}`;
function make(gl,vs,fs) {
  const p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return {p,...Object.fromEntries(['sky','camera','horizonMap','basis','drift','metal'].map(k=>[k,gl.getUniformLocation(p,k)]))};
}
export function createOrbit(gl,base,signal,bitmap,texture,upload) {
  let world,sky,mesh,trim,horizon,lamps,bulbs,vbo,count,closed=false;
  async function load(url){
    const r=await fetch(url,{signal});
    if(!r.ok)throw Error('Orbit '+r.status);
    return bitmap(await r.blob());
  }
  async function init(){
    const assets=Promise.allSettled([load(metalURL),load(horizonURL)]);
    lamps=make(gl,lightsVert,lightsFrag);
    world=make(gl,districtVert,districtFrag);sky=make(gl,skyVert,skyFrag);
    const [a,b]=await assets;
    try {
      if(closed)return;
      if(a.status==='fulfilled'){
        const map=texture(a.value);
        trim=upload(createCrown(),map);
        gl.bindVertexArray(null);
        await new Promise(resolve=>setTimeout(resolve,0));
        if(closed)return;
        const district=createDistrict();
        mesh=upload(district,map);
        bulbs=gl.createVertexArray();gl.bindVertexArray(bulbs);
        vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
        gl.bufferData(gl.ARRAY_BUFFER,district.beacons,gl.STATIC_DRAW);
        count=district.beacons.length/3;
        gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
        gl.bindVertexArray(null);
      }
      if(b.status==='fulfilled'){
        horizon=texture(b.value);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);
      }
    } finally {a.value?.close?.();b.value?.close?.()}
    return trim;
  }
  function draw(cam,time,w,h) {
    if(!horizon || !sky || cam.mode==='inside')return;
    const lens=districtLens(cam);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,horizon);
    gl.activeTexture(gl.TEXTURE0);
    const uniforms=(obj)=>{
      gl.useProgram(obj.p);
      gl.uniform4fv(obj.sky,lens.sky);
      gl.uniform4f(obj.camera,lens.aspect,lens.f,lens.horizon,lens.setback);
      gl.uniform1i(obj.horizonMap,1);
    };
    uniforms(sky);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.DEPTH_TEST);
    if(mesh){
      uniforms(world);
      gl.uniform4f(world.basis,lens.side[0],lens.side[2],lens.high,0);
      gl.uniform3f(world.drift,time,1/w,1/h);
      gl.uniform1i(world.metal,0);
      gl.bindTexture(gl.TEXTURE_2D,mesh.texture);
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES,mesh.count,mesh.type,0);
      uniforms(lamps);
      gl.uniform4f(lamps.basis,lens.side[0],lens.side[2],lens.high,0);
      gl.uniform3f(lamps.drift,time,1/w,1/h);
      gl.bindVertexArray(bulbs);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
      gl.drawArrays(gl.POINTS,0,count);
      gl.depthMask(true);gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,null);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(base);
  }
  function dispose(){
    closed=true;
    if(lamps)gl.deleteProgram(lamps.p);
    if(bulbs)gl.deleteVertexArray(bulbs);
    if(vbo)gl.deleteBuffer(vbo);
    if(sky)gl.deleteProgram(sky.p);
    if(world)gl.deleteProgram(world.p);
    // Geometry and textures follow the main renderer's resource lifecycle.
  }
  return {init,draw,dispose};
}
