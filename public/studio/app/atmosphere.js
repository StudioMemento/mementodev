// Amber volume and the studio's two coffee cups. The volume is independent of
// model size in pixels and uses no depth readbacks or floating-point extensions.
import { fieldGLSL, noiseTile, windAt } from './fog-banks.mjs';
const projectWorld = `
vec4 projectWorld(vec3 p) {
  vec3 delta = p - eye;
  float depth = -dot(delta, back);
  float w = lens.y + lens.z * depth;
  float nearW = lens.y + lens.z * 0.035;
  float farW = lens.y + lens.z * 145.0;
  float z = (farW + nearW) / (145.0 - 0.035) * (depth - 0.035) - nearW;
  return vec4(dot(delta, right) / lens.x, dot(delta, up), z, w);
}`;
const cameraUniforms = `uniform vec3 eye, right, up, back, lens;`;
const fogVS = `#version 300 es
precision highp float;
out vec2 uv;
void main() {
    uv=vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
    gl_Position=vec4(uv*2.-1.,1.,1.);
}`;
const fogFS = `#version 300 es
precision highp float;
${cameraUniforms}
uniform highp sampler2D cloud;
uniform vec4 wind;
in vec2 uv;
out vec4 outputColour;
${fieldGLSL}
void main() {
    vec2 p=uv*2.-1.;
    vec3 screen=right*(p.x*lens.x)+up*p.y;
    vec4 integral=integrateFog(eye+lens.y*screen,lens.z*screen-back);
    // Square-root encoding preserves the dark end of the fade in RGBA8.
    outputColour=sqrt(integral);
}`;
const composeFS = `#version 300 es
precision highp float;
uniform highp sampler2D integralMap;
uniform bool sky;
in vec2 uv;
out vec4 outputColour;
void main(){
    vec4 data=texture(integralMap,uv);
    vec2 optics=sky ? data.ba : data.rg;
    optics*=optics;
    float a=optics.y;
    // Static sub-code dither at final resolution, no temporal sparkle.
    float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    vec3 light=vec3(1.,.496,.219)*optics.x+vec3(.019,.044,.063)*a;
    float warmth=smoothstep(.03,.46,optics.x);
    vec3 mist=vec3(.067,.098,.119)*a+vec3(.71,.63,.54)*optics.x;
    light=mix(mist,light,.12+.77*warmth);
    a*=.998;
    outputColour=vec4(clamp(light+n*min(1.,a*128.)/255.,0.,a),a);
}`;
const steamVS = `#version 300 es
precision highp float;
${cameraUniforms}
uniform vec3 cups[2];
${projectWorld}
out vec2 uv;
flat out float seed;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  uv = corner; seed = float(gl_InstanceID);
  vec3 origin = cups[gl_InstanceID];
  float h = mix(0.165, 0.178, seed);
  vec3 p = origin + right * ((corner.x - 0.5) * 0.121) + vec3(0.0, 0.001 + corner.y * h, 0.0);
  gl_Position = projectWorld(p);
}`;
const steamFS = `#version 300 es
precision highp float;
uniform float phase;
float square(float x) { return x*x; }
in vec2 uv;
flat in float seed;
out vec4 outputColour;
void main() {
  float h = uv.y;
  float t = phase + 1.87 * seed;
  float x = 2.0 * uv.x - 1.0;
  // Two twisting, widening strands. Every temporal frequency is an integer harmonic.
  float flow = 10.1 * h - t + seed;
  float sway = (0.035 + 0.36 * h) * sin(flow + 1.58 * sin(3.4 * h - t));
  sway += (0.015 + 0.105 * h) * sin(18.9 * h + 2.0 * t) + 0.11 * h;
  float twist = cos(13.7 * h - 2.0 * t + 0.5);
  float width = 0.032 + 0.090 * h + 0.015 * (1.0 - h) * (0.5 + 0.5 * twist);
  // Keep the near-contact filament antialiased as it falls below one output pixel.
  float footprint = max(0.008, fwidth(x) * 0.52);
  float filterWidth = sqrt(width * width + footprint * footprint);
  float primary = exp(-0.75 * square((x - sway - 0.072 * twist) / filterWidth));
  float secondary = exp(-1.32 * square((x - sway + (0.11 + 0.064 * h) * twist) / filterWidth));
  float taper = smoothstep(0.005, 0.115, h) * (1.0 - smoothstep(0.52, 1.0, h));
  float pulse = 0.79 + 0.21 * sin(13.7 * h - 2.0 * t + 0.55 * sin(flow));
  float alpha = (primary * 0.275 + secondary * 0.165) * taper * pulse * width / filterWidth;
  if (alpha < 0.003) discard;
  outputColour = vec4(0.80, 0.78, 0.735, alpha);
}`;
function program(gl, vertexSource, fragmentSource, names) {
    const object = gl.createProgram();
    const shaders = [];
    try {
        for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
            const shader = gl.createShader(type);
            shaders.push(shader);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
                throw Error(gl.getShaderInfoLog(shader));
            gl.attachShader(object, shader);
        }
        gl.linkProgram(object);
        if (!gl.getProgramParameter(object, gl.LINK_STATUS))
            throw Error(gl.getProgramInfoLog(object));
        const uniforms = Object.fromEntries([...['eye', 'right', 'up', 'back', 'lens'], ...names]
            .map(name => [name, gl.getUniformLocation(object, name)]));
        return { object, uniforms };
    }
    catch (error) {
        gl.deleteProgram(object);
        throw error;
    }
    finally {
        for (const shader of shaders)
            gl.deleteShader(shader);
    }
}
function setCamera(gl, material, camera) {
    gl.useProgram(material.object);
    const u = material.uniforms;
    gl.uniform3fv(u.eye, camera.eye);
    gl.uniform3fv(u.right, camera.right);
    gl.uniform3fv(u.up, camera.up);
    gl.uniform3fv(u.back, camera.forward);
    gl.uniform3f(u.lens, camera.width / camera.height, camera.opticalBase, camera.opticalSlope);
}
export function createAtmosphere(gl, cups = [], ownedProgram = null) {
    const mist = program(gl, fogVS, fogFS, ['cloud', 'wind']);
    const compose = program(gl, fogVS, composeFS, ['integralMap', 'sky']);
    const steam = program(gl, steamVS, steamFS, ['cups[0]', 'phase']);
    const vao=gl.createVertexArray();
    const density=gl.createTexture(), previousTexture=gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.bindTexture(gl.TEXTURE_2D,density);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,noiseTile());
    const integrals=gl.createTexture(), buffer=gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D,integrals);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    let targetW=0, targetH=0, lastKey='';
    gl.bindTexture(gl.TEXTURE_2D,previousTexture);
    const cupPositions = new Float32Array(6);
    const count = Math.min(2, cups.length);
    for (let i = 0; i < count; i++)
        cupPositions.set(cups[i], i * 3);
    let disposed = false;
    return {
        draw(camera, seconds = 0, reduced = false, width = camera.width, height = camera.height) {
            if (disposed || (!count && camera.mode === 'inside'))
                return;
            const outside = camera.mode !== 'inside';
            const t = reduced ? 1.35 : seconds;
            // The studio owns this context. Its opaque pass leaves depth enabled
            // and texture unit zero active. Avoid synchronous GPU state reads while orbiting.
            const state = ownedProgram ? null : {
              program:gl.getParameter(gl.CURRENT_PROGRAM), vao:gl.getParameter(gl.VERTEX_ARRAY_BINDING),
              framebuffer:gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), viewport:gl.getParameter(gl.VIEWPORT),
              depthFunc:gl.getParameter(gl.DEPTH_FUNC), depthMask:gl.getParameter(gl.DEPTH_WRITEMASK), depthTest:gl.isEnabled(gl.DEPTH_TEST),
              cull:gl.isEnabled(gl.CULL_FACE), blending:gl.isEnabled(gl.BLEND),
              srcRGB:gl.getParameter(gl.BLEND_SRC_RGB), dstRGB:gl.getParameter(gl.BLEND_DST_RGB),
              srcAlpha:gl.getParameter(gl.BLEND_SRC_ALPHA), dstAlpha:gl.getParameter(gl.BLEND_DST_ALPHA),
              eqRGB:gl.getParameter(gl.BLEND_EQUATION_RGB), eqAlpha:gl.getParameter(gl.BLEND_EQUATION_ALPHA)
            };
            gl.depthMask(false);
            gl.disable(gl.CULL_FACE);
            gl.blendEquation(gl.FUNC_ADD);
            gl.bindVertexArray(vao);
            if (outside) {
                const active=ownedProgram ? gl.TEXTURE0 : gl.getParameter(gl.ACTIVE_TEXTURE);
                gl.activeTexture(gl.TEXTURE2);
                const oldTexture=ownedProgram ? null : gl.getParameter(gl.TEXTURE_BINDING_2D);
                // Refresh on every camera change. In idle this very slow flow is
                // sampled at 20 Hz. A fixed pose in reduced motion reuses one map.
                const ratio=camera.width/camera.height;
                const scale=Math.min(.36,432/width,252/height);
                const w=Math.max(2,Math.round(width*scale)), h=Math.max(2,Math.round(height*scale));
                const key=[w,h,ratio,...camera.eye,...camera.right,...camera.forward,
                    camera.opticalBase,camera.opticalSlope,Math.floor(t*20),reduced].join('/');
                if (lastKey!==key) {
                    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,buffer);
                    if (targetW!==w || targetH!==h) {
                        gl.bindTexture(gl.TEXTURE_2D,integrals);
                        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
                        gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,integrals,0);
                        targetW=w; targetH=h;
                    }
                    gl.viewport(0,0,w,h);
                    gl.disable(gl.BLEND);
                    gl.disable(gl.DEPTH_TEST);
                    gl.bindTexture(gl.TEXTURE_2D,density);
                    setCamera(gl,mist,camera);
                    gl.uniform1i(mist.uniforms.cloud,2);
                    gl.uniform4fv(mist.uniforms.wind,windAt(t));
                    gl.drawArrays(gl.TRIANGLES,0,3);
                    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,state?.framebuffer || null);
                    if (state) gl.viewport(...state.viewport); else gl.viewport(0,0,width,height);
                    lastKey=key;
                }
                // The depth buffer was untouched. EQUAL at far depth selects
                // clear samples only. GREATER selects the complementary samples.
                gl.enable(gl.DEPTH_TEST);
                gl.enable(gl.BLEND);
                gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
                gl.bindTexture(gl.TEXTURE_2D,integrals);
                gl.useProgram(compose.object);
                gl.uniform1i(compose.uniforms.integralMap,2);
                gl.depthFunc(gl.EQUAL);
                gl.uniform1i(compose.uniforms.sky,1);
                gl.drawArrays(gl.TRIANGLES,0,3);
                gl.depthFunc(gl.GREATER);
                gl.uniform1i(compose.uniforms.sky,0);
                gl.drawArrays(gl.TRIANGLES,0,3);
                gl.depthFunc(state ? state.depthFunc : gl.LEQUAL);
                gl.bindTexture(gl.TEXTURE_2D,oldTexture);
                gl.activeTexture(active);
            }
            gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
            if (count) {
                gl.enable(gl.DEPTH_TEST);
                gl.enable(gl.BLEND);
                setCamera(gl, steam, camera);
                gl.uniform3fv(steam.uniforms['cups[0]'], cupPositions);
                gl.uniform1f(steam.uniforms.phase, 2 * Math.PI * (t % 5.0) / 5.0);
                gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
            }
            gl.useProgram(ownedProgram || state.program);
            gl.bindVertexArray(state?.vao || null);
            if (state) {
              gl.blendEquationSeparate(state.eqRGB,state.eqAlpha);
              gl.blendFuncSeparate(state.srcRGB,state.dstRGB,state.srcAlpha,state.dstAlpha);
              if (state.cull) gl.enable(gl.CULL_FACE);
              if (!state.depthTest) gl.disable(gl.DEPTH_TEST);
            }
            if (!state?.blending) gl.disable(gl.BLEND);
            gl.depthMask(state ? state.depthMask : true);
        },
        dispose() {
            if (disposed)
                return;
            disposed = true;
            gl.deleteFramebuffer(buffer);
            gl.deleteTexture(integrals);
            gl.deleteTexture(density);
            gl.deleteProgram(compose.object);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(mist.object);
            gl.deleteProgram(steam.object);
        },
    };
}
