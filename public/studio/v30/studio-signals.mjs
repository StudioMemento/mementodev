// One instanced draw for lamps, beam volumes and emitters. Positions are
// shared with the fleet transforms, so occlusion is resolved in city depth.
import {clipOffset} from './studio-camera.mjs';
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec4 bulb;
layout(location=1) in vec4 hue;
uniform vec3 eye,axisX,axisY,axisZ;
uniform vec2 windowSize;
out vec2 uv;out vec3 power;flat out int kind;
void main(){
  vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
  vec3 r=bulb.xyz-eye;
  float depth=-dot(r,axisZ)-.028;
  vec2 projected=vec2(dot(r,axisX),dot(r,axisY));
  kind=int(hue.w+.5);
  uv=p;
  vec2 halfSize=vec2(bulb.w);
  if(kind==1){ halfSize*=vec2(1.0,.515); }
  if(kind==2||kind==3){
    float along=.5-.5*p.y;
    halfSize=vec2(.45,1.)*bulb.w;
    projected.y-=halfSize.y;
    projected.x+=(kind==2?.29:0.)*along*bulb.w;
    depth+=along*.41*bulb.w;
  }
  power=hue.rgb*(1.-smoothstep(19.,48.,depth-${(clipOffset-8).toFixed(1)}))*(.36+.64*smoothstep(-3.2,-1.,bulb.y));
  gl_Position=vec4((projected+p*halfSize)/windowSize,2.*(depth-.035)/144.965-1.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec2 uv;in vec3 power;flat in int kind;
uniform float time;
out vec4 colour;
void main(){
  float r=dot(uv,uv);
  float g=.44*exp(-5.3*r)+.9*exp(-49.*r);
  if(kind==1)g+=.28*exp(-190.*uv.y*uv.y-3.1*uv.x*uv.x);
  if(kind==2||kind==3){
    float t=.5-.5*uv.y;
    float x=uv.x/(.12+t);
    float core=exp(-3.4*x*x);
    g=core*(1.-smoothstep(.0,1.,t))*.285;
    if(kind==3)g*=.8+.2*sin(t*156.-time*6.28);
  }
  if(kind==4){
    // Wide, low-intensity scattering without a hard point in the core.
    g=(.46*exp(-5.2*r)+.27*exp(-13.0*r))*(.96+.04*cos(time*3.1));
  }
  colour=vec4(power*g,0.);
}`;
export function makeSignals(gl){
  const prog=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(prog,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){gl.deleteProgram(prog);return null;}
  const loc={};
  for(const id of ['eye','axisX','axisY','axisZ','windowSize','time'])loc[id]=gl.getUniformLocation(prog,id);
  const buffer=gl.createBuffer(),vao=gl.createVertexArray();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,512*32,gl.DYNAMIC_DRAW);
  for(let i=0;i<2;i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1);
  }
  gl.bindVertexArray(null);
  return {
    draw(view,mesh,time) {
      const lamps=mesh.lamps;
      if(!lamps?.count||view.mode!=='outside')return;
      gl.useProgram(prog);gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,lamps.data,0,lamps.count*8);
      gl.uniform3fv(loc.eye,view.eye);gl.uniform3fv(loc.axisX,view.right);
      gl.uniform3fv(loc.axisY,view.up);gl.uniform3fv(loc.axisZ,view.forward);
      gl.uniform1f(loc.time,time);
      gl.uniform2f(loc.windowSize,view.opticalBase*view.width/view.height,view.opticalBase);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,lamps.count);
      gl.bindVertexArray(null);
    },
    dispose(){gl.deleteVertexArray(vao);gl.deleteBuffer(buffer);gl.deleteProgram(prog);}
  };
}
