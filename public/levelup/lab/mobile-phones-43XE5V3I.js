import"./chunk-5BEVYMCJ.js";function w(l,T){let e=l.getContext("webgl2",{alpha:!0,antialias:!0,powerPreference:"low-power"});if(!e)throw Error("WebGL2");let n=e.createProgram();function d(t,r){let o=e.createShader(t);if(e.shaderSource(o,`#version 300 es
`+r),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(o));e.attachShader(n,o),e.deleteShader(o)}if(d(e.VERTEX_SHADER,`precision highp float;
 layout(location=0) in vec3 p;
 layout(location=1) in vec3 n;
 layout(location=2) in vec4 item;
 uniform float invAspect;
 out vec3 N;
 out vec3 pos;
 out float gain;
 void main(){
   float c=cos(item.y),s=sin(item.y);
   mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
   pos=R*p;
   N=R*n;
   gain=item.w;
   vec3 q=pos*item.z;
   gl_Position=vec4((item.x+q.x)*2.*invAspect,q.y*2.,-q.z,1.);
 }`),d(e.FRAGMENT_SHADER,`precision mediump float;
 in vec3 N;
 in vec3 pos;
 in float gain;
 out vec4 pixel;
 void main(){
   vec3 normal=normalize(N);
   vec3 r=reflect(vec3(0.,0.,-1.),normal);
   float key=.5+.5*dot(normal,normalize(vec3(-.6,.6,.35)));
   float band=1.-smoothstep(.028,.22,abs(r.x+.19*r.y-.5));
   float rim=1.-smoothstep(.025,.16,abs(r.y-.67));
   float stripe=sin(pos.y*14.+pos.x*7.);
   vec3 warm=vec3(1.,.393,.136);
   vec3 metal=warm*(.34+.63*key+.21*stripe)+(.53*band+.56*rim)*vec3(1.,.93,.74);
   metal+=vec3(.22,.15,.13)*pow(abs(normal.y),4.);
   pixel=vec4(metal*gain,gain);
 }`),e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw Error(e.getProgramInfoLog(n));e.useProgram(n),e.enable(e.DEPTH_TEST);let P=e.getUniformLocation(n,"invAspect"),g=e.createVertexArray();e.bindVertexArray(g);let R=[],h=[],_=[[-.032,.004,-.82],[-.027,0,-.43],[.025,0,.04],[.032,.003,.6],[.035,.007,.94],[.035,.02,1]],c=52;_.forEach(([t,r,o],i)=>{for(let a=0;a<4;a++){let m=(a===0||a===3?1:-1)*.164,F=(a<2?1:-1)*.424;for(let f=0;f<=12;f++){let E=(a+f/12)*Math.PI*.5,y=Math.cos(E),x=Math.sin(E),S=Math.sqrt(1-o*o);if(R.push(m+y*(.076-r),F+x*(.076-r),t,y*S,x*S,o),i){let u=(i-1)*c+a*13+f,v=(i-1)*c+(a*13+f+1)%c;h.push(u,v,u+c,u+c,v,v+c)}}}});let b=[];function p(t,r,o=e.STATIC_DRAW){let i=e.createBuffer();b.push(i),e.bindBuffer(t,i),e.bufferData(t,r,o)}p(e.ARRAY_BUFFER,new Float32Array(R));for(let t=0;t<2;t++)e.enableVertexAttribArray(t),e.vertexAttribPointer(t,3,e.FLOAT,!1,24,12*t);p(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(h));let s=new Float32Array(T*4);p(e.ARRAY_BUFFER,s.byteLength,e.DYNAMIC_DRAW),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.FLOAT,!1,16,0),e.vertexAttribDivisor(2,1);let A=1;return{size(t,r){if(!t||!r)return;let o=Math.min(devicePixelRatio,1.6,940/Math.max(t,r));l.width=Math.round(t*o),l.height=Math.round(r*o),A=r/t,e.viewport(0,0,l.width,l.height),e.uniform1f(P,A)},paint(t){let r=0;for(let{x:o,angle:i,s:a,fade:m}of t)!m||Math.abs(o)>1/A/2+a*.3||(s[r++]=o,s[r++]=i,s[r++]=a,s[r++]=m);e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.bufferSubData(e.ARRAY_BUFFER,0,s,0,r),e.drawElementsInstanced(e.TRIANGLES,h.length,e.UNSIGNED_SHORT,0,r/4)},dispose(){for(let t of b)e.deleteBuffer(t);e.deleteVertexArray(g),e.deleteProgram(n)}}}export{w as makePhones};
