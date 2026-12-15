import {vertices, indices, ranges} from "./bloom-masks.mjs";

// Tag true visible emitter fragments using the existing multisampled scene depth.
// The original colour stays untouched. The copied tag gates the optical filter.
const maskVertex = `#version 300 es
layout(location=0) in vec4 metric;
uniform vec3 eye, rightAxis, upAxis, backAxis;
uniform vec3 lens;
flat out float tag;
void main(){
    vec3 delta = metric.xyz * .001 - eye;
    float depth = -dot(delta, backAxis);
    float w = lens.y + lens.z * depth;
    float nearW = lens.y + lens.z * .035;
    float farW = lens.y + lens.z * 145.;
    float dz = (nearW + farW) / (145. - .035);
    gl_Position = vec4(dot(delta,rightAxis)/lens.x,dot(delta,upAxis),
        dz * (depth - .035 - .009) - nearW,w);
    tag = vec4(.54,.62,.69,.83)[int(metric.w)];
}`;
const maskFragment = `#version 300 es
precision highp float;
flat in float tag; uniform bool restore; out vec4 colour;
void main(){colour=vec4(0.,0.,0.,restore?1.:tag);}`;
const fullVertex = `#version 300 es
out vec2 uv;
void main(){
    vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
    uv=p; gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const seedFragment = `#version 300 es
precision highp float;
uniform sampler2D image; uniform vec2 size; in vec2 uv; out vec4 colour;
vec3 seed(vec4 s){
    // Discard ordinary silhouette coverage from 1, 2, 4, 8 and 16 sample AA.
    if(s.a>.954 || s.a<.42 || abs(16.*s.a-round(16.*s.a))<.035) return vec3(0.);
    int group=s.a<.58?0:(s.a<.655?1:(s.a<.76?2:3));
    vec4 thresholds=vec4(.34,.48,.58,.77), strengths=vec4(.70,.40,.19,.075);
    float threshold=thresholds[group];
    float amount=clamp((max(max(s.r,s.g),s.b)-threshold)/(1.-threshold),0.,1.);
    return s.rgb * amount * strengths[group];
}
void main(){
    vec3 light=vec3(0.);
    for(int y=0;y<4;y++) for(int x=0;x<4;x++){
        vec2 tap=(vec2(x,y)+.5)/4.-.5;
        light+=seed(texture(image,uv+tap/size));
    }
    colour=vec4(light/16.,1.);
}`;
const blurFragment = `#version 300 es
precision highp float;
uniform sampler2D image; uniform vec2 stepUV; in vec2 uv; out vec4 colour;
void main(){
    vec3 s=texture(image,uv).rgb*.227028;
    s+=(texture(image,uv+stepUV*1.384615).rgb+texture(image,uv-stepUV*1.384615).rgb)*.316216;
    s+=(texture(image,uv+stepUV*3.230769).rgb+texture(image,uv-stepUV*3.230769).rgb)*.070270;
    colour=vec4(s,1.);
}`;
const addFragment = `#version 300 es
precision highp float;
uniform sampler2D image; in vec2 uv; out vec4 colour;
void main(){
    vec3 s=texture(image,uv).rgb;
    colour=vec4(s,max(max(s.r,s.g),s.b));
}`;
function program(gl,vert,frag,names){
    const p=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
        const s=gl.createShader(type);
        gl.shaderSource(s,src);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(p,s);gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    return {p,...Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(p,n)]))};
}
export function createOpticalBloom(gl,main){
    const mask=program(gl,maskVertex,maskFragment,["eye","rightAxis","upAxis","backAxis","lens","restore"]);
    const seed=program(gl,fullVertex,seedFragment,["image","size"]);
    const blur=program(gl,fullVertex,blurFragment,["image","stepUV"]);
    const add=program(gl,fullVertex,addFragment,["image"]);
    const vao=gl.createVertexArray(), vb=gl.createBuffer(), ib=gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.SHORT,false,8,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const textures=Array.from({length:4},()=>gl.createTexture());
    const targets=textures.slice(1).map(()=>gl.createFramebuffer());
    let lastW=0,lastH=0,w=0,h=0,previousCamera="",lastSample=-Infinity;
    const insideStart=ranges.find(r=>r[4]===1)[2], exteriorStart=ranges.find(r=>r[4]===2)[2];
    function size(fullW,fullH){
        if(fullW===lastW && fullH===lastH)return;
        lastW=fullW;lastH=fullH;
        const scale=Math.max(2,Math.ceil(fullH/260),Math.ceil(fullW/670));
        w=Math.ceil(fullW/scale);h=Math.ceil(fullH/scale);
        for(let i=0;i<textures.length;i++){
            gl.bindTexture(gl.TEXTURE_2D,textures[i]);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i?gl.LINEAR:gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,i?gl.LINEAR:gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,i?w:fullW,i?h:fullH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
            if(i){
                gl.bindFramebuffer(gl.FRAMEBUFFER,targets[i-1]);
                gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,textures[i],0);
            }
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    function geometry(inside){
        gl.drawElements(gl.TRIANGLES,inside?exteriorStart:insideStart,gl.UNSIGNED_SHORT,0);
        if(!inside)gl.drawElements(gl.TRIANGLES,indices.length-exteriorStart,gl.UNSIGNED_SHORT,exteriorStart*2);
    }
    function fullscreen(p,index,target){
        gl.useProgram(p.p); gl.uniform1i(p.image,0);
        gl.bindTexture(gl.TEXTURE_2D,textures[index]);
        gl.bindFramebuffer(gl.FRAMEBUFFER,target);
        gl.drawArrays(gl.TRIANGLES,0,3);
    }
    function updateMask(cam,fullW,fullH){
        gl.useProgram(mask.p);gl.bindVertexArray(vao);
        gl.uniform3fv(mask.eye,cam.eye);gl.uniform3fv(mask.rightAxis,cam.right);
        gl.uniform3fv(mask.upAxis,cam.up);gl.uniform3fv(mask.backAxis,cam.forward);
        gl.uniform3f(mask.lens,cam.width/cam.height,cam.opticalBase,cam.opticalSlope);
        gl.uniform1i(mask.restore,0);
        gl.depthMask(false);gl.enable(gl.BLEND);
        gl.colorMask(false,false,false,true);
        gl.blendEquationSeparate(gl.FUNC_ADD,gl.MIN);
        geometry(cam.mode==="inside");
        gl.bindTexture(gl.TEXTURE_2D,textures[0]);
        gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,fullW,fullH);
        // Every originally covered sample is opaque again. Empty samples stay empty.
        gl.uniform1i(mask.restore,1);gl.blendEquation(gl.FUNC_ADD);
        gl.blendFuncSeparate(gl.ZERO,gl.ONE,gl.DST_ALPHA,gl.ONE);
        geometry(cam.mode==="inside");
        gl.bindVertexArray(null);gl.colorMask(true,true,true,true);
        gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
        gl.viewport(0,0,w,h);
        gl.useProgram(seed.p);gl.uniform2f(seed.size,w,h);fullscreen(seed,0,targets[0]);
        gl.useProgram(blur.p);gl.uniform2f(blur.stepUV,1/w,0);fullscreen(blur,1,targets[1]);
        gl.uniform2f(blur.stepUV,0,1/h);fullscreen(blur,2,targets[2]);
    }
    function draw(cam,fullW,fullH){
        gl.activeTexture(gl.TEXTURE0);size(fullW,fullH);
        const key=[fullW,fullH,cam.mode,cam.width/cam.height,...cam.eye,...cam.right,...cam.up,cam.opticalBase,cam.opticalSlope].join(",");
        const now=performance.now();
        if(key!==previousCamera||now-lastSample>125){
            updateMask(cam,fullW,fullH);previousCamera=key;lastSample=now;
        }
        // Camera motion samples on the same frame; only an idle luminous screen
        // reuses its preceding optical image for up to an eighth of a second.
        gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
        gl.viewport(0,0,fullW,fullH);gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        fullscreen(add,3,null);
        gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
        gl.useProgram(main);
    }
    function dispose(){
        textures.forEach(t=>gl.deleteTexture(t));targets.forEach(f=>gl.deleteFramebuffer(f));
        gl.deleteBuffer(vb);gl.deleteBuffer(ib);gl.deleteVertexArray(vao);
        for(const shader of [mask,seed,blur,add])gl.deleteProgram(shader.p);
    }
    return {draw,dispose};
}
