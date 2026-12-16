// Halftone Flow, adapted from the supplied shader. A single GL surface feeds all
// three headings. Avoid three embedded pages, GSAP listeners and remote imports.
import {useEffect} from 'react'
const fragment=`
                precision highp float;
                uniform vec2 u_resolution;
                uniform float u_time;

                mat2 rot(float a) {
                    float s = sin(a), c = cos(a);
                    return mat2(c, -s, s, c);
                }

                void main() {
                    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
                    vec2 p = uv * 2.0 - 1.0;
                    p.x *= u_resolution.x / u_resolution.y;

                    vec2 flow_uv = p;
                    float time = u_time * 0.4;

                    for(float i = 1.0; i < 4.0; i++) {
                        flow_uv *= rot(time * 0.1);
                        flow_uv.x += sin(flow_uv.y * 2.0 * i + time) * 0.5;
                        flow_uv.y += cos(flow_uv.x * 1.5 * i - time * 0.8) * 0.5;
                    }

                    float intensity = sin(flow_uv.x * 2.0 + flow_uv.y * 3.0) * 0.5 + 0.5;

                    vec3 col_dark = vec3(0.02, 0.0, 0.0);
                    vec3 col_red = vec3(0.8, 0.1, 0.05);
                    vec3 col_bright = vec3(1.0, 0.6, 0.2);

                    vec3 fluid_color = mix(col_dark, col_red, smoothstep(0.2, 0.6, intensity));
                    fluid_color = mix(fluid_color, col_bright, smoothstep(0.7, 1.0, intensity));

                    float gridSize = 5.0;
                    vec2 grid_uv = gl_FragCoord.xy / gridSize;
                    vec2 cell_uv = fract(grid_uv) - 0.5;

                    float dist = length(cell_uv);
                    float radius = intensity * 0.45;
                    float dot_mask = 1.0 - smoothstep(radius - 0.1, radius, dist);

                    vec3 final_color = mix(vec3(0.0), fluid_color, dot_mask);
                    final_color += fluid_color * 0.15;

                    gl_FragColor = vec4(final_color, 1.0);
                }
            `
export default function HalftoneFlow(){
 useEffect(()=>{
  const slots=[...document.querySelectorAll<HTMLElement>('.lead-ink')]
  if(!slots.length)return
  const screen=document.createElement('canvas'),visible=new Set<Element>()
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const outputs=slots.map(el=>{
    const c=el.appendChild(document.createElement('canvas'))
    c.width=510;c.height=238
    return c.getContext('2d',{alpha:false})!
  })
  let gl:WebGLRenderingContext|null=null,prog:WebGLProgram|null=null,raf=0,next=0
  let time:WebGLUniformLocation|null=null
  function init(){
    screen.width=510;screen.height=238
    const g=screen.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'})
    if(!g)return false
    gl=g;prog=g.createProgram()!
    for(const [kind,src] of [[g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,fragment]] as const){
     const sh=g.createShader(kind)!
     g.shaderSource(sh,src);g.compileShader(sh);g.attachShader(prog,sh);g.deleteShader(sh)
    }
    g.linkProgram(prog)
    if(!g.getProgramParameter(prog,g.LINK_STATUS))return false
    g.useProgram(prog);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer())
    g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW)
    const p=g.getAttribLocation(prog,'p')
    g.enableVertexAttribArray(p);g.vertexAttribPointer(p,2,g.FLOAT,false,0,0)
    g.uniform2f(g.getUniformLocation(prog,'u_resolution'),screen.width,screen.height)
    time=g.getUniformLocation(prog,'u_time')
    return true
  }
  function frame(now:number){
   raf=0
   if(!visible.size||document.hidden)return
   if(!gl&&!init())return
   if(now>=next||motion.matches){
    next=now+1000/18
    slots.forEach((s,i)=>{
     if(!visible.has(s))return
     gl!.uniform1f(time,(motion.matches?0:now*.00053)+i*4.68+2)
     gl!.drawArrays(gl!.TRIANGLES,0,3)
     outputs[i].drawImage(screen,0,0)
    })
   }
   if(!motion.matches)raf=requestAnimationFrame(frame)
  }
  function restart(){cancelAnimationFrame(raf);next=0;raf=requestAnimationFrame(frame)}
  const observer=new IntersectionObserver(rows=>{
   for(const e of rows)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)
   restart()
  })
  slots.forEach(s=>observer.observe(s))
  motion.addEventListener('change',restart);document.addEventListener('visibilitychange',restart)
  return ()=>{observer.disconnect();cancelAnimationFrame(raf);motion.removeEventListener('change',restart)
   document.removeEventListener('visibilitychange',restart);outputs.forEach(o=>o.canvas.remove())
   gl?.deleteProgram(prog);gl?.getExtension('WEBGL_lose_context')?.loseContext()}
 },[])
 return null
}
