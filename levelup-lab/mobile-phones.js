// Front-facing instanced iPhone shell. Only the polished frame is exposed
// around the native screen. The product viewer keeps the complete phone GLB.
export function makePhones(canvas,count){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)throw Error('WebGL2')
 const program=gl.createProgram()
 function attach(type,body){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,'#version 300 es\n'+body);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 attach(gl.VERTEX_SHADER,`precision highp float;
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
 }`)
 attach(gl.FRAGMENT_SHADER,`precision mediump float;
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
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const aspect=gl.getUniformLocation(program,'invAspect')
 const vao=gl.createVertexArray();gl.bindVertexArray(vao)
 const vertices=[],indices=[]
 // Quarter-circle corners swept along the chamfer around the glass.
 const rings=[[-.032,.004,-.82],[-.027,0.,-.43],[.025,0.,.04],[.032,.003,.6],[.035,.007,.94],[.035,.020,1.]]
 const countRing=4*13
 rings.forEach(([z,d,nz],r)=>{
  for(let corner=0;corner<4;corner++){
   const cx=(corner===0||corner===3?1:-1)*.164,cy=(corner<2?1:-1)*.424
   for(let j=0;j<=12;j++){
    const t=(corner+j/12)*Math.PI*.5,c=Math.cos(t),s=Math.sin(t),a=Math.sqrt(1-nz*nz)
    vertices.push(cx+c*(.076-d),cy+s*(.076-d),z,c*a,s*a,nz)
    if(r){
     const u=(r-1)*countRing+corner*13+j,v=(r-1)*countRing+(corner*13+j+1)%countRing
     indices.push(u,v,u+countRing,u+countRing,v,v+countRing)
    }
   }
  }
 })
 const buffers=[]
 function buffer(target,data,usage=gl.STATIC_DRAW){
  const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,data,usage)
 }
 buffer(gl.ARRAY_BUFFER,new Float32Array(vertices))
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,12*i)}
 buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices))
 const list=new Float32Array(count*4)
 buffer(gl.ARRAY_BUFFER,list.byteLength,gl.DYNAMIC_DRAW)
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(2,1)
 let ratio=1
 return {
  size(w,h){
   if(!w||!h)return
   const dpr=Math.min(devicePixelRatio,1.6,940/Math.max(w,h))
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ratio=h/w
   gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(aspect,ratio)
  },
  paint(items){
   let i=0
   for(const {x,angle,s,fade} of items){
    if(!fade||Math.abs(x)>1/ratio/2+s*.3)continue
    list[i++]=x;list[i++]=angle;list[i++]=s;list[i++]=fade
   }
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.bufferSubData(gl.ARRAY_BUFFER,0,list,0,i)
   gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,i/4)
  },
  dispose(){
   for(const b of buffers)gl.deleteBuffer(b)
   gl.deleteVertexArray(vao);gl.deleteProgram(program)
  }
 }
}
