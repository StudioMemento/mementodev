// Metres, display-referred light, 88 s closed advection orbit. Both renderers
// integrate the same continuously warped medium. No intersection with a fog mesh.
const size = 256;
let packedNoise;

export function noiseTile() {
    if (packedNoise) return packedNoise;
    let state = 0x612d6a75;
    function random() {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        return (state >>> 0) / 4294967296;
    }
    const field = new Float32Array(size * size);
    for (const [period, gain] of [[4,.425],[8,.257],[16,.155],[32,.085],[64,.048],[128,.030]]) {
        const grid = Float32Array.from({ length: period * period }, random);
        const indices = new Uint16Array(size), fractions = new Float32Array(size);
        for (let i=0; i<size; i++) {
            const v=i*period/size, k=Math.floor(v), t=v-k;
            indices[i]=k;
            fractions[i]=t*t*(3-2*t);
        }
        for (let y=0; y<size; y++) {
            const a=indices[y]*period, b=((indices[y]+1)%period)*period, fy=fractions[y];
            for (let x=0; x<size; x++) {
                const u=indices[x], v=(u+1)%period, fx=fractions[x];
                const upper=grid[a+u]+fx*(grid[a+v]-grid[a+u]);
                const lower=grid[b+u]+fx*(grid[b+v]-grid[b+u]);
                field[y*size+x]+=gain*(upper+fy*(lower-upper));
            }
        }
    }
    packedNoise=Uint8Array.from(field, v=>Math.round(v*255));
    return packedNoise;
}

export function windAt(seconds) {
    // Translation and crosswind are periodic together. There is no jump at wrap.
    const phase=2*Math.PI*((seconds%88)/88);
    return [.022*Math.sin(phase), .014*(Math.cos(phase)-1),
        .017*Math.sin(phase*2+.6), .011*Math.cos(phase*2-.25)];
}

function lookup(field,x,y) {
    const u=x*size-.5, v=y*size-.5, ix=Math.floor(u), iy=Math.floor(v);
    const fx=u-ix, fy=v-iy, x0=ix&255, x1=(ix+1)&255, y0=(iy&255)<<8, y1=((iy+1)&255)<<8;
    const a=field[y0+x0]+fx*(field[y0+x1]-field[y0+x0]);
    const b=field[y1+x0]+fx*(field[y1+x1]-field[y1+x0]);
    return (a+fy*(b-a))/255-.5;
}
const sq = x => x*x;
const smooth = (lo,hi,x) => {
    const v=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
    return v*v*(3-2*v);
};

// Colour is kept in the viewer's display space, like the baked diffuse atlases.
export const tint=[1,.496,.219];
export const tintLift=[.019,.044,.063];

// A single ray is parameterised by signed horizontal distance from the studio.
// This also works for the orthographic opening, where rays have different origins.
// Light is shaped relative to the viewer like a moving key and a softer bounce.
// Every turbulent octave is sampled in the room coordinate system. The illuminated
// eddies have parallax through all 200 degrees, even at grazing incidence.
const bulb = x => Math.max(0, 1-x*x) ** 2;
const transmission = tau => 1 / (1 + tau*(1 + tau*(.5 + tau*.2)));
export function integrateFog(ox,oy,oz,dx,dy,dz,end,wind,field,out) {
    out[0]=out[1]=0;
    if (Math.min(oy,oy+end*dy)>=-.10) return;
    const speed=Math.max(.001,Math.sqrt(dx*dx+dz*dz));
    const nx=-dx/speed, nz=-dz/speed;
    const start=nx*ox+nz*oz, side=nz*ox-nx*oz, last=start-speed*end;
    const slope=dy/speed, intercept=oy+start*slope;
    if (Math.min(intercept+10*slope,intercept-8.5*slope)>=-.10) return;
    const key=Math.exp(-.145*sq(side-3.13)), bounce=Math.exp(-.099*sq(side+5.25));
    const lift=smooth(2.6,6.7,side), offset=.24*Math.sin(.96*side+.54);
    const rim=.18*Math.sin(.80*side+1.12)+.60*bounce-.35*key-.48*Math.exp(-.15*sq(side-.6))+.28*lift;
    const core=.16*Math.sin(.74*side-1.6)+.64*lift+.74*bounce-.30*Math.exp(-.31*sq(side-1.8));
    const rear=offset+.48*Math.exp(-.20*sq(side-5.80))-.18*bounce;
    const horizon=.38*Math.sin(side*.54+.78);
    
    const skyline=2.36+1.04*smooth(3.2,6.6,Math.abs(side));
    const ds=.84, path=ds*Math.sqrt(1+slope*slope);
    let trans=1, lum=0;
    for (let i=0;i<23;i++) {
        const s=7.98-ds*i;
        if (s<=Math.max(last,skyline)-.5*ds || trans<.001) break;
        if (s>=start+.5*ds-.035*speed) continue;
        const y=intercept-s*slope;
        if (y>=-.23) continue;
        const x=nx*s+nz*side, z=nz*s-nx*side;
        const xw=.786984*x-.616973*z, zw=.616973*x+.786984*z;
        const u=.04*xw+.034*zw+.670, v=.083*y-.021*zw-.26;
        const broad=lookup(field,u+wind[0],v+wind[1]);
        const fold=lookup(field,2.7*u+.23*broad+.19+wind[2]-.121*(zw-3.78),2.35*v+.32*broad+.73+wind[3]+.041*(zw-3.78));
        const detail=lookup(field,6.4*u+.22*fold+.43-.154*(zw-3.78),5.2*v+.22*broad+.19*fold+wind[1]+.183*(zw-3.78));
        const curls=lookup(field,14*u+.13*fold+.22*detail+.54-.36*zw+wind[2],11*v+.11*broad+.48*detail+.37*zw+wind[0]);
        const eddy=1.55*broad+.98*fold+.77*detail+.58*curls;
        const lace=Math.max(0,Math.min(1,.50+1.14*fold+1.08*detail+1.05*curls));
        const cover=1-smooth(-.95,-.23,y);
        const q=s+.35*fold+.16*broad, h=y-eddy;
        let density=.012*(1-smooth(-3.2,-1.7,h))*bulb(s/9.), energy=density*.15;
        if (q>4.44) {
            const d=h+2.84-rim, w=2.48*bulb((q-6.02)/1.58)*(1-smooth(-.27,.28,d));
            density+=w;
            energy+=w*(.043+.102*lace+Math.exp(-1.5*sq(d+.24))*(.10+.18*key+.043*bounce)+.035*key);
        }
        if (q>2.33 && q<5.25) {
            const d=h+3.10-core, w=1.66*bulb((q-3.79)/1.46)*(1-smooth(-.32,.82,d));
            density+=w;
            energy+=w*(.11+.12*(1-smooth(-.98,.93,d))+Math.exp(-2.36*sq(d+.40))*(.08+.978*key+.493*bounce+.27*lace)*(.64+.54*lace));
        }
        if (q>-4.05 && q<1.35) {
            const d=h+2.99-rear-.27*Math.sin(.63*side+2.6*fold), w=.80*bulb((q+1.35)/2.70)*(1-smooth(-.68,.83,d));
            density+=w;
            energy+=w*(.127+.105*(1-smooth(-1.2,.9,d))+Math.exp(-2.20*sq(d+.43))*(.155+.119*bounce+.20*key+.16*lace));
        }
        if (q< -4.55) {
            const d=h+2.97-horizon, w=.74*bulb((q+6.85)/2.30)*(1-smooth(-1.25,1.53,d));
            density+=w;
            energy+=w*(.105+.155*(1-smooth(-2.0,.90,d))+.046*lace+.045*(key+bounce));
        }
        if(density<.00001) continue;
        const span=Math.min(1,.5+(s-Math.max(last,skyline))/ds,.5+(start-.035*speed-s)/ds);
        const next=trans*transmission(density*path*cover*span);
        lum+=(trans-next)*(energy/density);
        trans=next;
    }
    out[0]=1-trans;
    out[1]=Math.min(1-trans,lum);
}

// The studio is opaque. Integrate once per ray and retain two cumulative results:
// open sky and the portion up to the monolith. Soft integration over the two
// truncated end cells avoids popping when zooming. The actual depth test chooses
// the result at output resolution, preserving silhouettes including MSAA samples.
export const fieldGLSL=`
float sq(float x) { return x*x; }
float bulb(float x) { return sq(max(0.,1.-x*x)); }
float transmission(float tau) { return 1./(1.+tau*(1.+tau*(.5+tau*.2))); }
float lookup(vec2 uv) { return textureLod(cloud,uv,0.).r-.5; }
// Conservative enclosing prism, including the lip and the inset display.
// A ray which grazes the bevel is clipped slightly early, never behind it.
float entrance(vec2 origin, vec2 dir) {
    vec2 d = mix(vec2(-.00001),vec2(.00001),greaterThanEqual(dir,vec2(0.)));
    d = mix(d,dir,greaterThan(abs(dir),vec2(.00001)));
    vec2 a=(vec2(-3.35,-3.12)-origin)/d, b=(vec2(3.23,2.06)-origin)/d;
    vec2 nearT=min(a,b);
    return clamp(max(nearT.x,nearT.y),.035,145.);
}
vec4 integrateFog(vec3 origin,vec3 dir) {
    float speed=max(.001,length(dir.xz));
    vec2 front=-dir.xz/speed, rightXZ=vec2(front.y,-front.x);
    float start=dot(front,origin.xz), side=dot(rightXZ,origin.xz);
    float slope=dir.y/speed, intercept=origin.y+start*slope;
    if(min(intercept+10.*slope,intercept-8.5*slope)>=-.10) return vec4(0.);
    float last=start-speed*entrance(origin.xz,dir.xz);
    float key=exp(-.145*sq(side-3.13)), bounce=exp(-.099*sq(side+5.25));
    float lift=smoothstep(2.6,6.7,side), offset=.24*sin(.96*side+.54);
    float rim=.18*sin(.80*side+1.12)+.60*bounce-.35*key-.48*exp(-.15*sq(side-.6))+.28*lift;
    float core=.16*sin(.74*side-1.6)+.64*lift+.74*bounce-.30*exp(-.31*sq(side-1.8));
    float rear=offset+.48*exp(-.20*sq(side-5.80))-.18*bounce;
    float horizon=.38*sin(side*.54+.78);
    float skyline=2.36+1.04*smoothstep(3.2,6.6,abs(side));
    last=max(last,skyline);
    const float ds=.84;
    float path=ds*sqrt(1.+slope*slope);
    vec2 trans=vec2(1.), lum=vec2(0.);
    for(int i=0;i<23;i++) {
        float s=7.98-ds*float(i);
        if(s<min(skyline,last)-ds*.5 || max(trans.x,trans.y)<.001) break;
        if(s>=start+.5*ds-.035*speed) continue;
        float y=intercept-s*slope;
        if(y>=-.23) continue;
        vec2 xz=front*s+rightXZ*side;
        float xw=dot(xz,vec2(.786984,-.616973)), zw=dot(xz,vec2(.616973,.786984));
        vec2 uv=vec2(.04*xw+.034*zw+.670,.083*y-.021*zw-.26);
        float broad=lookup(uv+wind.xy);
        float fold=lookup(uv*vec2(2.7,2.35)+broad*vec2(.23,.32)+vec2(.19,.73)+wind.zw+vec2(-.121,.041)*(zw-3.78));
        float detail=lookup(uv*vec2(6.4,5.2)+vec2(.22*fold+.43,.22*broad+.19*fold+wind.y)+vec2(-.154,.183)*(zw-3.78));
        float curls=lookup(vec2(14.*uv.x+.13*fold+.22*detail+.54-.36*zw+wind.z,11.*uv.y+.11*broad+.48*detail+.37*zw+wind.x));
        float eddy=1.55*broad+.98*fold+.77*detail+.58*curls;
        float lace=clamp(.50+1.14*fold+1.08*detail+1.05*curls,0.,1.);
        float cover=1.-smoothstep(-.95,-.23,y);
        float q=s+.35*fold+.16*broad, h=y-eddy;
        float density=.012*(1.-smoothstep(-3.2,-1.7,h))*bulb(s/9.), energy=density*.15;
        if(q>4.44) {
            float d=h+2.84-rim, w=2.48*bulb((q-6.02)/1.58)*(1.-smoothstep(-.27,.28,d));
            density+=w;
            energy+=w*(.043+.102*lace+exp(-1.5*sq(d+.24))*(.10+.18*key+.043*bounce)+.035*key);
        }
        if(q>2.33 && q<5.25) {
            float d=h+3.10-core, w=1.66*bulb((q-3.79)/1.46)*(1.-smoothstep(-.32,.82,d));
            density+=w;
            energy+=w*(.11+.12*(1.-smoothstep(-.98,.93,d))+exp(-2.36*sq(d+.40))*(.08+.978*key+.493*bounce+.27*lace)*(.64+.54*lace));
        }
        if(q>-4.05 && q<1.35) {
            float d=h+2.99-rear-.27*sin(.63*side+2.6*fold), w=.80*bulb((q+1.35)/2.70)*(1.-smoothstep(-.68,.83,d));
            density+=w;
            energy+=w*(.127+.105*(1.-smoothstep(-1.2,.9,d))+exp(-2.20*sq(d+.43))*(.155+.119*bounce+.20*key+.16*lace));
        }
        if(q< -4.55) {
            float d=h+2.97-horizon, w=.74*bulb((q+6.85)/2.30)*(1.-smoothstep(-1.25,1.53,d));
            density+=w;
            energy+=w*(.105+.155*(1.-smoothstep(-2.,.90,d))+.046*lace+.045*(key+bounce));
        }
        if(density<.00001) continue;
        float farSpan=min(1.,.5+(start-.035*speed-s)/ds);
        float nearSpan=clamp(.5+(s-last)/ds,0.,farSpan);
        farSpan=clamp(.5+(s-skyline)/ds,0.,farSpan);
        float optical=density*path*cover;
        vec2 nextT=trans*vec2(transmission(optical*nearSpan),transmission(optical*farSpan));
        lum+=(trans-nextT)*(energy/density);
        trans=nextT;
    }
    vec2 alpha=1.-trans;
    lum=min(lum,alpha);
    return vec4(lum.x,alpha.x,lum.y,alpha.y);
}`;
