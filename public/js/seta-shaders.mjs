// SETA XXII · Passes for silk, type, glass, reflection and cinematic grading.
export const shaders = {
    common: `precision highp float;
precision highp int;
uniform vec2 res, pointer;
uniform vec3 tint1, tint2, tint3;
uniform vec4 flow;
uniform float collapse;
uniform float lens;        // focale: quanto la camera è vicina alla seta
uniform float torque, progress, time, travel, enter, unit, span, portrait, drift, amplitude;
uniform sampler2D background;
const float PI=3.14159265359;
float sat(float v){return clamp(v,0.,1.);}
float sq(float a){return a*a;}
float bell(float x){return 1./(1.+x*x);}
float spark(float x){return bell(x)*bell(x);}
float random(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
vec2 rotate(vec2 p,float a){return vec2(cos(a)*p.x-sin(a)*p.y,sin(a)*p.x+cos(a)*p.y);}

 // Two fronts travel from the edges to the optical centre. x is signed,
 // in screen widths. A slight phase offset lets one fold cross the other.
float closingCrest(float x){
 float radius=sqrt(x*x+.00045);
 return (collapse-.648+1.08*radius-.072*x)/.216;
}
 // Fronte di luce: lo stesso istante per seta, glifi e lettere.
float crest(float x){
 return (progress-.30-.40*x)/.25;
}
// Campione di spettro, 0 rosso .. 1 viola. La somma su tutto l'arco è bianca.
vec3 spectral(float s){
 vec3 c=clamp(1.-abs(vec3(4.2*s-.55,4.2*s-1.75,4.2*s-3.05))*vec3(.72,.70,.62),0.,1.);
 c=c*c*(3.-2.*c);
 c.r+=.42*smoothstep(.80,1.,s);
 return c;
}
float mist(vec2 p){
 vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
 return mix(mix(random(i),random(i+vec2(1.,0.)),f.x),mix(random(i+vec2(0.,1.)),random(i+1.),f.x),f.y);
}
vec3 ramp(float x){
 return mix(mix(tint1,tint2,smoothstep(0.,.52,x)),tint3,smoothstep(.48,1.,x));
}
`,
    air: `in vec2 uv;
out vec4 color;
void main(){
 vec2 q=(uv-.5)*res/unit;
 vec2 p=q-pointer*vec2(.01,-.01);
 vec2 a=rotate(p,-.37);
 float r=length(p);
 float center=exp(-r*r*9.);
 float warm=exp(-dot(a*vec2(1.7,4.2),a*vec2(1.7,4.2)));
 vec3 dye=ramp(.5+p.x*1.25);
 // Fasci volumetrici: escono da dietro il cubo e girano piano nella foschia.
 vec2 d=rotate(p/max(r,1e-4),time*.021+.35*torque+.5*travel);
 float beam=mist(d*3.1+7.)*.62+mist(d*7.3-time*.05)*.38;
 beam=pow(smoothstep(.40,.88,beam),1.6)*exp(-r*2.5)*smoothstep(.03,.24,r);
 float fog=.55*mist(q*2.7+vec2(time*.035,-time*.02))+.45*mist(q*6.1-vec2(time*.05,time*.03));
 vec3 glow=(.050*center*mix(tint1,tint3,.5)+.070*warm*tint2)*(1.+.5*travel)*.36;
 glow+=dye*beam*(.15+.15*travel)*(.45+.95*fog);
 glow+=dye*.011*fog*fog*exp(-r*1.3);
 float alpha=clamp(.7*center+.15*warm+beam*.4,0.,1.);
 color=vec4(vec3(.022)*alpha+glow*enter,alpha)*(1.-smoothstep(.0,.72,collapse));
}
`,
    curves: `// Silk filaments use independent curves. The glyph field has its own phase.
float threadZ;              // profondità dell'ultimo punto calcolato
vec2 thread(float t,float v,float group,float t0){
 t0*=.42;
 t0+=torque*1.47;
 float q=crest(.5+t*.62);
 float pulse=travel*exp(-q*q*2.35);

 float signY=1.-2.*group;
 float k=t*PI;
 float a=group*2.7+t0*.34;
 float c=.59*sin(k*(1.16+.15*flow.z)-.12+group*.3+flow.x+.108*sin(a));
 float d=.18*sin(k*2.06+group*1.52-t0*.38+flow.y);
 float z=.48*sin(k*1.46+a+flow.z)+.31*cos(k*2.4-t0*.4);
 threadZ=z;
 float twist=torque*.87+pulse*2.44+k*(1.43+.4*flow.w)-a-.63+flow.w+.76*sin(2.5*k+t0*.14);
 float pinch=.55+.45*cos(k*2.3-.34*t0+flow.y);
 float radius=(.15+.16*pinch)*(.88+travel*.09)*(.85+.15*enter);
 vec2 bend=vec2(.095*sin(k*1.39+flow.z+.34*t0+1.9*group),.084*cos(k*1.4+t0*.48+flow.x));
 vec2 axis=vec2(t+flow.z*.026+signY*travel*.035*sin(k*1.5+a),signY*(c+d+flow.w*.12));
 vec2 sheet=radius*v*vec2(.87*cos(twist),1.27*sin(twist+.45))+.095*v*v*vec2(sin(twist*2.),cos(twist*2.1));
 vec2 parallax=(.025+.032*z)*vec2(pointer.x,-pointer.y);
 axis.y+=.36*torque*cos(1.39*k-.55*torque+group)+1.85*q*pulse;
 axis.x+=.121*torque+.09*pulse*signY;
 vec2 p=(axis+bend+sheet+parallax)*vec2(.595,amplitude)*(.93+.07*enter)*(1.+.071*z)*lens;
 if(collapse<=0.)return p;

 // Carry the current curves into two counter-rotating folds. The parametric
 // coordinate stays monotone even where an idle ribbon turns back on itself.
 float x=.5*t;
 float phase=closingCrest(x)+.10*(group-.5)+.055*v;
 float draw=smoothstep(.0,.24,collapse);
 float roll=draw*smoothstep(-1.32,.44,phase);
 float close=smoothstep(.59,1.02,collapse);
 float peak=exp(-sq(phase)*1.24);
 float angle=twist+signY*(2.45*peak+2.35*close);
 float waist=.22+.78*peak;
 float curl=sin(phase*3.13+.58+group*.31+1.8*x);
 float ribs=v*(.20+.13*cos(3.2*k-a))*sin(angle)+.061*v*v*cos(angle*2.1);
 float fall=exp(-sq(max(0.,phase-.38))*1.04);
 float lift=min(.94*amplitude,.31*res.y/unit);
 float crestY=signY*(.63*curl+.11*cos(k*2.+group))+.25*sin(2.1*k+2.5*collapse-.8);
 vec2 fold=vec2(x+.047*v*cos(angle)*waist+.024*signY*peak,
                (crestY*peak+ribs*waist+.13*fall*sin(3.6*k+a+3.1*close))*lift*unit/res.y);
 fold*=res/unit;
 p=mix(p,fold,roll);
 p.x*=1.-.95*close;
 p.y*=1.-.94*close;
 return p;
}
vec3 silkColor(float t,float v,float g){
 float x=t+.065*v;
 vec3 hue=mix(tint1,tint2,smoothstep(-.76,.18,x));
 hue=mix(hue,tint3,smoothstep(.04,.77,x));
 float lit=sin(x*5.72+flow.z+time*.21+g*1.95+v*.78);
 return mix(hue,vec3(1.,.876,.714),.46*pow(max(lit,0.),6.)+.16*step(.94,abs(v)));
}
`,
    filament: `uniform float group, count, steps, front;
out vec3 ink;
out float across;
void main(){
 float fi=float(gl_InstanceID);
 float s=fi/(count-1.);
 float v=(s*2.-1.);
 float t=2.7*float(gl_VertexID/2)/steps-1.35;
 float jitter=random(vec2(fi,group))-.5;
 float sheet=v+.0035*jitter;
 vec2 pos=thread(t,sheet,group,time);
 vec2 dp=thread(t+.002,sheet,group,time)-pos;
 if(front>0.){pos=pos*2.25+vec2(-.16,.05)+vec2(pointer.x,-pointer.y)*.055;dp*=2.25;}
 float surge=0.;
 vec2 perp=normalize(vec2(-dp.y,dp.x)+.00000001);
 float lit=pow(.5+.5*sin(v*4.4-t*3.2+time*.134+group),4.);
 float glow=pow(.5+.5*cos(v*12.7+t*4.+time*.22),8.);
 float light=(.042+.121*lit+.108*glow+.078*pow(abs(v),11.))*(1.+jitter*.72);
 if(gl_InstanceID==0 || fi==count-1.)light+=.31;
 float bend=1.-smoothstep(.26,1.,abs(t));
 float fade=(1.-smoothstep(.34,.534,abs(pos.x*unit/res.x)))*(1.-smoothstep(.322,.431,abs(pos.y*unit/res.y)));
 float fiber=mix(1.15,1.45,smoothstep(660.,2048.,unit));
 float gain=mix(.99,.52,group)*smoothstep(0.,.40,abs(t)+.09);
 float strength=gain*light*(.63+.37*bend)*fade*(1.+.14*travel)*enter*sqrt(unit/1250.)*94./count*.78;
 float pulse=travel*exp(-sq(crest(.50+t*.62))*3.25);
 strength*=1.+pulse*1.97+.19*abs(torque);
 strength*=mix(1.55,.72,smoothstep(.04,.46,length(pos)));
 if(front>0.){strength=.020*front*(.45+.55*lit)*(.6+.4*sin(t*3.+time*.2))*enter*(1.-smoothstep(.62,1.02,abs(pos.x*unit/res.x)*2.));fiber=unit*(.018+.016*jitter+.010*sin(t*2.));}
 if(collapse>0.){
   float phase=closingCrest(.5*t);
   float fold=smoothstep(0.,.24,collapse);
   float join=smoothstep(.59,1.02,collapse);
   surge=fold*exp(-sq(phase)*2.1);
   float trail=smoothstep(.0,1.56,phase);
   float knot=exp(-sq((collapse-.70)/.122)-sq(t/.28));
   // Carry colour through the centre, then let the outer strands die first.
   float ember=1.-smoothstep(.74,.999,collapse+.147*abs(t));
   float highlight=1.+1.78*surge+.88*knot;
   strength*=mix(1.,.07,trail*fold)*highlight*ember*(1.-.84*join);
   if(front>0.){strength*=1.-fold;fiber*=1.-fold;}
   else{
     strength+=light*(.67*surge+.32*knot)*fade*ember*(1.-.79*join)*sqrt(unit/1250.)*94./count;
     fiber*=1.+.18*surge;
   }
 }
 across=float(gl_VertexID&1)*2.-1.;
 ink=mix(silkColor(t,v,group),vec3(.97,.90,1.),.43*pulse+.13*surge)*strength*mix(1.,1.62,portrait);
 gl_Position=vec4((pos*unit+perp*across*fiber)*2./res,0.,1.);
}
`,
    thread: `in vec3 ink;
in float across;
uniform float front;
out vec4 color;
void main(){
 float w=1.-abs(across);
 color=vec4(ink*(front>0.?w*w*(3.-2.*w):w),0.);
}
`,
    specks: `// Pulviscolo in sospensione.
uniform vec3 place;   // centro e unità della parola, in px
out vec2 coord;
out vec3 ink;
void main(){
 float id=float(gl_InstanceID)+136.;
 float a=random(vec2(id,.3)),b=random(vec2(id,3.8));
 float x=a-.5,row=b-.5;
 float phase=11.*x-time*.43+1.94*row-torque*1.96;
 float pulse=sin(phase)*.72+.28*sin(phase*1.53-.42+row*3.1);
 float lift=.053*pulse+.021*cos(x*5.2+row*5.8+.24*time);
 vec2 p=vec2(x+.0038*cos(phase),row*.87+lift);
 p+=vec2(pointer.x,-pointer.y)*(.003+.007*b);
 float energyWave=travel*exp(-sq(crest(x+.5))*1.77);
 if(collapse>0.){
   float q=closingCrest(x);
   float trail=smoothstep(-1.,1.,q)*smoothstep(0.,.26,collapse);
   energyWave+=.66*exp(-sq(q)*2.)*smoothstep(.0,.17,collapse);
   p*=vec2(1.-.78*trail,1.-.92*trail);
 }
 p+=vec2(torque*(.032+.06*b),.065*torque*sin(5.5*x+row*4.)+.086*energyWave*cos(phase));
 float size=(1.15+1.94*b*b)*clamp(unit/1200.,.62,1.52);
 coord=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
 float edge=(1.-smoothstep(.37,.5,abs(p.x)))*(1.-smoothstep(.30,.46,abs(p.y)));
 float mask=smoothstep(.082,.20,length(p*res/unit))*edge;
 // La parola resta libera, anche nei vuoti e negli spazi fra le lettere.
 mask*=smoothstep(.115,.205,-F((p*res+.5*res-place.xy)/place.z));
 float energy=(1.-collapse)*(.13+.21*a)*mask*enter*(1.+.83*energyWave+.27*abs(torque));
 vec3 tint=mix(mix(tint1,tint2,smoothstep(-.39,.10,x)),tint3,smoothstep(.04,.40,x));
 ink=mix(tint,vec3(1.,.88,.8),.44)*energy;
 gl_Position=vec4((p*res+coord*size*.5)*2./res,0.,1.);
}
`,
    dust: `in vec2 coord;
in vec3 ink;
out vec4 color;
void main(){color=vec4(ink*(1.-smoothstep(.08,1.,length(coord))),0.);}
`,
    glow: `in vec2 uv;
uniform vec2 offset;
uniform float first;
out vec4 color;
void main(){
 vec2 d=offset;
 vec3 sum=texture(background,uv).rgb*.25;
 sum+=texture(background,uv+d).rgb*.125;
 sum+=texture(background,uv-d).rgb*.125;
 sum+=texture(background,uv+vec2(-d.x,d.y)).rgb*.125;
 sum+=texture(background,uv+vec2(d.x,-d.y)).rgb*.125;
 sum+=texture(background,uv+vec2(d.x*1.67,0.)).rgb*.0625;
 sum+=texture(background,uv-vec2(d.x*1.67,0.)).rgb*.0625;
 sum+=texture(background,uv+vec2(0.,d.y*1.67)).rgb*.0625;
 sum+=texture(background,uv-vec2(0.,d.y*1.67)).rgb*.0625;
 color=vec4(max(sum-vec3(.011*first),vec3(0.)),0.);
}
`,
    bokeh: `uniform float ratio;
out vec2 coord;
out vec4 ink;
void main(){
 float id=float(gl_InstanceID);
 float a=random(vec2(id,1.7)),b=random(vec2(id,5.1)),c=random(vec2(id,9.3));
 float drift=time*(.006+.010*a);
 vec2 p=vec2(fract(a+drift+.10*pointer.x*c),fract(b+.05*sin(time*.11+id)+.35*drift))*1.3-.65;
 p+=vec2(-pointer.x,pointer.y)*.03*c+vec2(-.20,.05)*travel*(c-.4);
 float r=mix(7.,34.,c*c)*ratio*(1.+.5*travel);
 coord=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
 float away=smoothstep(.12,.42,length(p*vec2(1.,.8)));
 ink=vec4(mix(ramp(p.x+.5),vec3(1.),.22)*(.16-.10*c)*(.55+.45*sin(time*.5+id*2.1))*away*enter,c);
 gl_Position=vec4(p*2.+coord*r*2./res,0.,1.);
}
`,
    disc: `in vec2 coord;
in vec4 ink;
out vec4 color;
void main(){
 float r=length(coord),e=mix(.42,.10,ink.a);
 color=vec4(ink.rgb*(1.-smoothstep(1.-e,1.,r))*(.70+.42*smoothstep(.55,.94,r)),0.);
}
`,
    streak: `// Riflesso anamorfico: solo le luci più forti, stirate in orizzontale.
in vec2 uv;
uniform float reach,cut;
out vec4 color;
void main(){
 vec3 s=vec3(0.);float n=0.;
 for(int i=-8;i<=8;i++){
  float k=float(i)/8.,w=exp(-k*k*2.6);
  vec3 c=texture(background,uv+vec2(k*reach,0.)).rgb;
  if(cut>0.)c=max(c-cut,0.)/(1.-cut);
  s+=c*w;n+=w;
 }
 color=vec4(s/n,1.);
}
`,
    grade: `// Finitura: obiettivo, pavimento lucido, bagliori, vignettatura, grana.
in vec2 uv;
out vec4 color;
uniform sampler2D soft1,soft2,soft3,streaks;
uniform vec4 shot;          // esposizione, mosso, fuoco, seme della grana
uniform vec4 stagefloor;    // quota, forza, altezza della sfumatura, passo della grana
uniform vec2 eye;           // centro ottico

vec3 still(vec2 p){return texture(background,p).rgb;}
vec3 mirrorSample(vec2 p){
 vec4 hit=texture(background,p);
 return hit.rgb*hit.a;
}
void main(){
 vec2 c=uv-eye;
 vec2 round=c*vec2(res.x/res.y,1.);
 float r2=dot(round,round);
 vec2 fringe=c*(.0004+.0013*r2);
 vec3 img;
 float span=shot.y*smoothstep(.015,.42,r2)*.105;
 if(span*length(c*res)>1.2){
  // Mosso di camera: ogni lunghezza d'onda si allunga un po' di più.
  vec3 sum=vec3(0.),norm=vec3(0.);
  float j=random(gl_FragCoord.xy+shot.w);
  for(int i=0;i<7;i++){
   float k=(float(i)+j)/7.;
   vec3 w=.30+spectral(k);
   sum+=w*still(eye+c*(1.-k*span)-fringe*(k-.5)*2.);norm+=w;
  }
  img=sum/norm;
 }else img=vec3(still(uv+fringe).r,still(uv).g,still(uv-fringe).b);
 vec3 s1=texture(soft1,uv).rgb,s2=texture(soft2,uv).rgb,s3=texture(soft3,uv).rgb;
 img=mix(img,mix(s1,s2,.55),shot.z);

 // The alpha plane contains only the glass. The sky, silk and dust write no coverage.
 // One screen pixel below the baseline samples one pixel above it.
 float distanceY=stagefloor.x-uv.y;
 float below=distanceY/stagefloor.z;
 if(below>0.&&below<1.&&stagefloor.y>0.){
  vec2 m=vec2(uv.x,stagefloor.x+distanceY);
  vec2 d=(.25+3.4*below*below)/res;
  vec3 r=mirrorSample(m)*.38;
  r+=.155*(mirrorSample(m+d)+mirrorSample(m-d)+mirrorSample(m+vec2(-d.x,d.y))+mirrorSample(m+vec2(d.x,-d.y)));
  img+=r*stagefloor.y*(1.-smoothstep(.0,1.,below))*(1.-.49*below)*(1.-texture(background,uv).a);
 }
 // Bagliore, alone caldo della pellicola, riflesso anamorfico.
 img+=s1*s1*.045+s2*s2*.135+s3*s3*.36;
 img+=vec3(.060,.018,.008)*dot(s2,vec3(.5,.3,.2))*smoothstep(.10,.7,dot(s2,vec3(.33)));
 img+=texture(streaks,uv).rgb*mix(vec3(.62,.80,1.),vec3(1.),.35)*(.085+.30*travel);

 img*=shot.x;
 vec2 v=(uv-.5)*vec2(1.05,1.18);
 img*=mix(1.,.52,smoothstep(.26,.90,length(v)));
 img*=mix(.80,1.,smoothstep(0.,.13,uv.y)*smoothstep(0.,.11,1.-uv.y));
 float lum=dot(img,vec3(.2126,.7152,.0722));
 // Curva: neri pieni, ombre appena fredde, luci che si chiudono morbide.
 img=mix(vec3(lum),img,.99);
 img=img/(1.+max(img-.62,0.)*.55);
 vec3 k=clamp(img,0.,1.);
 img=mix(img,k*k*(3.-2.*k),.16);
 img+=vec3(-.0015,.0005,.0032)*(1.-smoothstep(0.,.25,lum));
 float g=random(floor(gl_FragCoord.xy/stagefloor.w)+shot.w)+random(floor(gl_FragCoord.xy/stagefloor.w)+shot.w+31.7)-1.;
 img+=g*(.013+.026*sqrt(clamp(lum,0.,1.))*(1.-.65*lum));

 // Premultiplied glass and light over the original monochrome glyph wall.
 float alpha=max(texture(background,uv).a,smoothstep(.03,.16,max(img.r,max(img.g,img.b))));

 color=vec4(max(img,vec3(9./255.))*alpha,alpha);
}
`,
    haze: `in vec2 uv;
uniform sampler2D bloom, halo;
out vec4 color;
void main(){
 vec3 light=texture(bloom,uv).rgb*.42+texture(halo,uv).rgb*.64;
 // Treat the envelope of the filaments as a shallow transparent wave.
 float height=dot(light,vec3(.295,.59,.115));
 vec3 n=normalize(vec3(-3.2*dFdx(height),-3.2*dFdy(height),1.));
 vec3 ray=refract(vec3(0.,0.,-1.),n,1./1.33);
 vec4 fog=texture(background,uv+ray.xy*.006*unit/res);
 color=vec4(fog.rgb+light,max(fog.a,light.r));
}
`,
    quad: `uniform vec4 rect;
out vec2 uv;
void main(){
 vec2 s=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1));
 uv=(rect.xy+s*rect.zw)/res;
 gl_Position=vec4(uv*2.-1.,0.,1.);
}
`,
    patch: `uniform vec4 tile,world;
out vec2 q;
void main(){
 vec2 s=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
 q=mix(tile.xy,tile.zw,s);
 gl_Position=vec4((q-world.xy)/world.zw*2.-1.,0.,1.);
}
`,
    edge: `in vec2 q;
out vec4 color;
uniform sampler2D edges;
uniform ivec2 rings[8];
uniform float bias[8];
uniform int count;
uniform vec4 blend;     // peso, fusione, durezza, margine
// Distanza esatta dal contorno, positiva all'interno (regola nonzero).
float ringDistance(ivec2 r){
 float m=1e9; int w=0;
 for(int i=0;i<r.y;i++){
  int k=r.x+i;
  vec4 e=texelFetch(edges,ivec2(k&511,k>>9),0);
  vec2 a=q-e.xy,b=e.zw-e.xy;
  vec2 v=a-b*clamp(dot(a,b)/max(dot(b,b),1e-12),0.,1.);
  m=min(m,dot(v,v));
  float cr=b.x*a.y-b.y*a.x;
  if(e.y<=q.y){if(e.w>q.y&&cr>0.)w++;}
  else if(e.w<=q.y&&cr<0.)w--;
 }
 return w!=0?sqrt(m):-sqrt(m);
}
void main(){
 float d=ringDistance(rings[0]);
 for(int i=1;i<count;i++)d=min(d,bias[i]-ringDistance(rings[i]));
 d=max(d,-blend.w);
 float g=blend.x*exp(blend.z*d);
 color=vec4(g,g*blend.y,0.,d);
}
`,
    field: `uniform sampler2D sheet;
uniform vec4 world;
uniform vec2 melt;      // durezza, margine
float F(vec2 p){
 vec2 q=(p-world.xy)/world.zw;
 vec2 e=clamp(q,0.,1.);
 vec4 t=texture(sheet,e);
 float s=log(max(t.r,exp(-melt.x*melt.y)))/melt.x;
 float d=mix(t.a,s,clamp(1.15*t.g/max(t.r,1e-6),0.,1.));
 return d-length((q-e)*world.zw);
}
// Banda di luce fra il contorno e la sua copia rifratta. Ogni lunghezza d'onda
// si ferma a una profondità diversa: da qui l'arcobaleno sul bordo interno.
vec3 band(vec2 p,vec2 toward,float w,float inset,float soft){
 vec3 sum=vec3(0.);
 for(int i=0;i<9;i++){
  float s=(float(i)+.5)/9.;
  float g=inset*(1.3-.6*s)-F(p+toward*w*mix(1.24,.80,s));
  sum+=spectral(s)*smoothstep(-soft,soft,g)*exp(-max(g,0.)/(w*mix(.085,.42,s*s)+soft));
 }
 return sum*.42;
}
`,
    type: `in vec2 uv;
out vec4 color;
uniform sampler2D halo;
uniform vec3 place;     // centro in px, unità in px
uniform vec2 rise;      // linea di base, altezza maiuscole
uniform vec4 lamp;      // luce in em, distanza, energia
uniform vec2 ends;      // fine della prima lettera, inizio dell'ultima
uniform float direct,voice,gather;
uniform vec3 poke;       // puntatore x, y, forza
// Shader delle due lettere estreme: luce liquida, piatta, che scorre nella forma.
vec3 liquidLight(vec2 p,float d,float side,float across){
 float t=time*.34+side*2.6;
 vec2 q=p*3.1+vec2(side*4.,-.18*time);
 q+=.62*vec2(sin(q.y*1.35+t),cos(q.x*1.22-t*.8));
 q+=.41*vec2(sin(q.y*2.30-t*1.3+1.7),cos(q.x*2.05+t*1.1));
 q+=.23*vec2(sin(q.y*4.10+t*.9),cos(q.x*3.70-t*1.2));
 float v=.5+.5*sin(q.x*1.15+q.y*.92);
 float crease=pow(1.-abs(2.*v-1.),5.);
 vec3 film=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+1.35*v+2.1*d+.05*time));
 vec3 hue=ramp(sat(v*1.2-.1));
 hue=mix(hue,film*mix(vec3(1.),hue*1.6,.90),.20);
 hue=max(mix(vec3(dot(hue,vec3(.30,.59,.11))),hue,1.35),0.);
 hue=mix(hue,ramp(sat(across+.18*(v-.5))),direct*.95);
 return hue*(.05+1.25*v*v*v)+mix(hue,vec3(1.),.55)*crease*.75;
}
void main(){
 vec2 p=(gl_FragCoord.xy-place.xy)/place.z;
 float px=1./place.z;
 float d=F(p);
 if(d<-.96*melt.y){color=vec4(0.);return;}
 float across=p.x/span*place.z+.5;
 float wave=travel*exp(-sq(crest(across))*1.55);
 float shutter=1.;
 if(collapse>0.){
   float phase=closingCrest(uv.x-.5)+.23+.46*(uv.y-.5);
   wave+=.89*smoothstep(.0,.16,collapse)*exp(-sq(phase+.48)*2.15);
   shutter=1.-smoothstep(-.57,.43,phase);
 }
 vec2 e=vec2(.0085,0.);
 vec2 grad=vec2(F(p+e.xy)-F(p-e.xy),F(p+e.yx)-F(p-e.yx));
 vec2 n=-grad/max(length(grad),1e-4);
 float cover=smoothstep(-.55*px,.55*px,d);
 vec3 dye=ramp(across);
 vec2 toLamp=lamp.xy-p;
 vec2 L=normalize(toLamp+vec2(1e-4));
 float facing=dot(n,L);
 float first=1.-smoothstep(-.012,.012,p.x-ends.x);
 float last=smoothstep(-.012,.012,p.x-ends.y);
 float hero=max(first,last);

 // Lente piatta: il centro è limpido, il bordo piega la seta che passa dietro.
 float lip=sat(1.-d/.034);
 vec2 bend=-n*lip*lip*.075*place.z/res;
 vec4 glass=texture(background,uv+bend);
 vec3 behind=vec3(texture(background,uv+bend*1.12).r,glass.g,texture(background,uv+bend*.88).b);
 // The first pass has already refracted the silk through the rotating
 // solid and embedded symbol. Its alpha is the exact coverage of the cube.
 vec4 surface=texture(background,uv);

 // Corpo: vetro nero pulito. A leggere la parola bastano bordo, prisma e luce dall'alto.
 float key=.34+.66*smoothstep(-.6,.9,facing);
 vec2 off=p-poke.xy;
 float near=poke.z*exp(-dot(off,off)/.075);
 // Ingresso: un fronte di luce scrive la parola da sinistra a destra.
 float write=clamp(gather*1.75-.62*clamp(across,0.,1.),0.,1.);
 float shown=smoothstep(.0,.55,write),flare=shown*(1.-smoothstep(.45,1.,write));
 float lift=clamp(max(max(wave,mix(.66,.80,hero)),max(near,flare)),0.,1.);
 float y=(p.y-rise.x)/rise.y;
 vec3 rainbow=band(p,L,.040+.022*lift,.0035,.8*px+.0008);
 float rim=exp(-sq((d-.0042)/(.0036+.55*px)));
 vec3 c=behind*(.34+.56*lip)+dye*(.060+.05*wave);
 // Riflesso morbido: chiaro in alto, si perde a metà lettera.
 float top=smoothstep(.18,1.12,y+.07*sin(p.x*2.1+time*.35));
 c+=mix(vec3(1.),dye*1.25,.30)*top*top*mix(.50,.20,hero)*(1.-.75*wave)*(.75+.25*near);
 c+=dye*(.16*near+.076*direct);
 rainbow=mix(rainbow,dot(rainbow,vec3(.32,.44,.24))*mix(dye,vec3(1.),.28),direct*.73);
 c+=rainbow*mix(.30,1.05,lift)*(.62+.55*key)*mix(vec3(1.),dye*1.7,.38);
 c+=rim*mix(.60,1.18,lift)*(mix(.70,.45,max(wave,hero))+.92*key)*mix(vec3(1.),dye*1.45,.42)*.85;
 if(hero>.001)c+=liquidLight(p,d,last,across)*hero*mix(.62,.95,sat(1.-d/.05))*(1.-.25*wave);
 c=1.-exp(-c*1.75);
 // Preserve saturated colours in high-luminance scenes.
 float soft=smoothstep(.15,.55,min(dye.r,min(dye.g,dye.b)));
 c*=mix(vec3(1.),mix(vec3(.86),dye,.38),direct*soft);
 c+=dye*.18*sat((px-.011)*90.);
 c+=(random(floor(gl_FragCoord.xy))-.5)*.010;

 // Alone: la parola illumina l'aria intorno.
 float out0=max(-d,0.);
 vec3 aura=dye*(.115*exp(-out0/.040)+.050*exp(-out0/.13))*(.60+1.7*wave+.75*max(1.-smoothstep(-.16,.16,p.x-ends.x),smoothstep(-.16,.16,p.x-ends.y)))*enter;
 aura*=1.-smoothstep(melt.y*.55,melt.y,out0);
 c+=mix(dye,vec3(1.),.5)*flare*.35;
 // The lettering acts as a second lens only where the two solids meet.
 // Trace the exit ray across the bevel with wavelength-dependent offsets.
 if(surface.a>0.){
   float depth=smoothstep(.0,.052,d);
   vec2 axis=mix(-n,L,.12+.17*near);
   vec2 ray=(axis*(.018+.046*depth)+L*.010)*place.z/res;
   vec2 exitUV=uv+bend*.48+ray;
   vec3 prism=vec3(texture(background,exitUV+ray*.18).r,
                   texture(background,exitUV).g,
                   texture(background,exitUV-ray*.18).b);
   vec3 split=abs(prism-behind);
   float focus=exp(-sq((d-.016-.004*facing)/(.006+px)));
   vec3 white=mix(dye,vec3(1.),.78);
   vec3 light=.22*prism+.18*c+.72*split
             +white*(.08+rim*1.7+focus*(.24+.38*key)+.14*near)
             +.30*rainbow;
   // Screen the extra energy into the original transmission. Dark rays
   // cannot black out the emitter. Keep the bloom out of the alpha mask.
   vec3 lit=surface.rgb+(1.-surface.rgb)*(1.-exp(-light));
   c=mix(c,lit,surface.a);
   aura+=surface.a*white*.095*exp(-out0/.021);
 }
 color=vec4(mix(aura,c,cover),cover)*voice*shown*shutter;
}
`,
    glassPatch: `uniform vec4 rect;
out vec2 uv;
void main(){
 vec2 s=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1));
 uv=(rect.xy+s*rect.zw)/res;
 gl_Position=vec4(s*2.-1.,0.,1.);
}
`,
    resolveGlass: `in vec2 uv;
uniform vec3 patchScale;
out vec4 color;
void main(){
 // Bilinear sampling at the intersection of 2x2 premultiplied samples
 // resolves all four rays together, including the edge of the alpha plane.
 vec2 texel=1./vec2(textureSize(background,0));
 vec2 p=(gl_FragCoord.xy-patchScale.xy)*patchScale.z*texel;
 vec4 v=texture(background,p);
 if(patchScale.z==1.){
   // On a device using its native pixels, soften only high-contrast seams.
   vec2 d=.68*texel;
   vec4 h=texture(background,p+vec2(d.x,0.))+texture(background,p-vec2(d.x,0.));
   vec4 k=texture(background,p+vec2(0.,d.y))+texture(background,p-vec2(0.,d.y));
   vec4 avg=.25*(h+k);
   float contrast=length(v-avg);
   v=mix(v,avg,.54*smoothstep(.02,.23,contrast));
 }
 color=v;
}
`,
    cube: `in vec2 uv;
out vec4 color;
uniform mat3 spin;
uniform vec2 center;
uniform float zoom, cutCorner, glass, sampleScale;
const float focal=11.5;

// Il simbolo arriva dal campo esatto: stesso rilievo, contorni che combaciano.
float opening(vec2 p){return -F(p);}
// Sette campioni dal rosso al viola: la dispersione è continua, non tre copie.
vec3 dispersed(vec2 q,vec2 off){
 vec2 s=off*zoom/res;
 vec2 spread=s*min(.115,.040/(length(off)+.0001));
 vec3 sum=vec3(0.),norm=vec3(0.);
 for(int i=0;i<7;i++){
  float k=(float(i)+.5)/7.;
  vec3 w=spectral(k)+.02;
  sum+=w*texture(background,clamp(q+s+spread*(1.-2.*k),0.,1.)).rgb;
  norm+=w;
 }
 return sum/norm;
}
// Long rectangular reflectors, a thin white card and a warm bounce.
vec3 studio(vec3 r,vec3 p,float width){
 vec3 v=normalize(r+.28*p+.051*vec3(sin(time*.64),cos(time*.45),0.));
 float a=v.x+.32*v.y;
 float b=v.y-.19*v.x;
 float glint=bell((a+.69)*14.)*.76+spark((b-.68)*28.)*1.25+
   spark((a-.81)*34.)*1.51+spark((b+.41)*50.)*.69;
 float kicker=bell((v.x-.3*v.y-.76)*9.)+.52*bell((b+.74)*16.);
 float soft=bell((a+.54)*3.)*.52+bell((b-.54)*2.8)*.49;
 float bar=spark((b-.273)*width)*.63+spark((a+.34)*width*.9)*.38;
 return vec3(1.,.941,.898)*(glint+soft+bar)+tint3*kicker;
}
// Convex solid bounded by three pairs of orthogonal planes and one
// diagonal pair. The notch extends all the way to the back face.
const vec3 diagonal=vec3(.70710678,-.70710678,0.);
void slab(vec3 org,vec3 ray,vec3 n,float r,inout vec2 bounds,inout vec3 front,inout vec3 rear){
 float s=dot(n,ray);
 float d=dot(n,org);
 float slope=s<0.?-1.:1.;
 float m=1./max(.000001,abs(s));
 vec2 t=(vec2(-r,r)-slope*d)*m;
 if(t.x>bounds.x){bounds.x=t.x;front=-slope*n;}
 if(t.y<bounds.y){bounds.y=t.y;rear=slope*n;}
}
vec2 clipCube(vec3 o,vec3 v,out vec3 n,out vec3 back){
 vec2 b=vec2(-1e5,1e5);n=back=vec3(0.);
 slab(o,v,vec3(1.,0.,0.),1.,b,n,back);
 slab(o,v,vec3(0.,1.,0.),1.,b,n,back);
 slab(o,v,vec3(0.,0.,1.),1.,b,n,back);
 slab(o,v,diagonal,(2.-cutCorner)*.70710678,b,n,back);
 return b;
}
float lip(vec3 p,vec3 normal,out vec3 wall){
 vec3 l=1.-abs(p);
 l+=step(vec3(.96),abs(normal))*3.;
 float cut=(2.-cutCorner)*.70710678-abs(dot(diagonal,p))+3.*step(.96,abs(dot(normal,diagonal)));
 float d=min(min(l.x,l.y),min(l.z,cut));
 wall=d==cut?sign(dot(diagonal,p))*diagonal:d==l.x?vec3(sign(p.x),0.,0.):d==l.y?vec3(0.,sign(p.y),0.):vec3(0.,0.,sign(p.z));
 return max(d,0.);
}
vec3 glassDye(vec2 p){
 float s=sat(.495+.282*p.x-.32*p.y+.083*sin(time*.45+.83*p.x));
 return mix(mix(tint1,tint2,smoothstep(.03,.58,s)),tint3,smoothstep(.53,1.04,s));
}
// The icon sits in the middle of the volume. Intersect the actual
// refracted ray with its two extrusion planes and its moving contour.
float relief(vec2 q){
 return opening(q/.97)*.97;
}
// An emissive gradient follows the object as it turns, even in the side
// faces. It occupies the extruded mark itself, including all its cut-outs.
vec3 emitter(vec2 p){
 return ramp(sat(.5+.60*p.x-.40*p.y+.042*sin(.55*time+.9*p.x)));
}
vec4 inclusion(vec3 pos,vec3 dir,float maxT,vec3 dye,vec3 through,float px){
 const float depth=.139;
 float dz=max(abs(dir.z),.00001);
 float zsign=dir.z<0.?1.:-1.;
 float start=max(0.,(pos.z*zsign-depth)/dz);
 float end=min(maxT,(pos.z*zsign+depth)/dz);
 if(end<start||end<0.)return vec4(0.);
 float speed=max(length(dir.xy),.00001);
 vec3 a=pos+dir*start;
 float ap=relief(a.xy);
 if(ap>speed*(end-start)+px*1.1)return vec4(0.);
 float t=start;
 float least=ap;
 float best=t;
 for(int i=0;i<18;i++){
   if(least<px*.18)break;
   vec2 point=pos.xy+t*dir.xy;
   float d=relief(point);
   if(d<least){least=d;best=t;}
   t+=max(px*.16,d)*.965/speed;
   if(t>end)break;
 }
 if(least>1.1*px)return vec4(0.);
 vec3 hit=pos+best*dir;
 vec2 p=hit.xy;
 vec2 e=vec2(max(.0055,px*.62),0.);
 vec2 side=normalize(vec2(relief(p+e)-relief(p-e),relief(p+e.yx)-relief(p-e.yx))+.0000001);
 float wall=smoothstep(.001,.012+px,depth-abs(hit.z));
 float thickness=clamp(.5-zsign*hit.z/(2.*depth),0.,1.);
 float edge=max(-least,0.);
 float bevel=bell(edge*52.);
 vec3 normal=normalize(mix(vec3(.041*p+side*.64*bevel,zsign),vec3(side,.001),wall));
 vec3 r=spin*reflect(dir,normal);
 float cosI=sat(dot(-dir,normal));
 vec3 ray=refract(dir,normal,1.49);
 vec2 slope=(spin*(ray-dir)).xy;
 vec3 ice=vec3(.998,.972,.952);
 float pane=bell((p.y+.36*p.x-.48+.21*sin(time*.71))*6.);
 vec3 env=studio(r,hit,30.);
 vec3 col=mix(vec3(.07,.043,.046),dye,.15+.069*pane);
 col+=through*(.134+.088*portrait)+env*(.064+.096*bevel)+dye*(.11*pane+.1*abs(slope.x));
 col+=vec3(.11)*bell((p.y-.32*p.x-.16+.18*sin(time*.38))*8.);
 // A return catches grazing light on the opposing inner wall.
 float rear=abs(relief(pos.xy+end*dir.xy));
 col+=mix(dye,ice,.12)*.28*bell(rear*40.);
 vec3 inner=dye*(.45+.32*thickness)+ice*.088+env*.31+through*.125;
 inner+=mix(ice,dye,.46)*(.37*bell((thickness-.87)*9.)+.52*bell((thickness-.14)*12.));
 inner*=.72+.28*abs(dot(side,vec2(.55,.835)));
 col=mix(col,inner,wall);
 float ridge=bell((edge-.012)*140.);
 float inside=bell(edge*32.);
 float shine=.33+.52*abs(dot(side,vec2(-.61,.79)))+.36*pane;
 col+=mix(ice,dye,.23)*(.42*inside+.86*ridge)*shine*(1.-wall);
 col+=ice*.34*bell((edge-.005)*178.)*(1.-wall);
 col+=ice*.26*pow(1.-cosI,3.);
 vec3 pigment=emitter(p);
 float soft=smoothstep(.15,.55,min(pigment.r,min(pigment.g,pigment.b)));
 float energy=(1.00+.20*pane+.12*thickness+.14*travel)*(1.-.52*wall)*(1.-.38*soft);
 col=col*mix(.72,.53,soft)+pigment*energy+mix(pigment,ice,.62)*(.19+.15*bevel)*(1.-.69*soft);
 return vec4(col,1.-smoothstep(.08*px,1.1*px,least));
}
void main(){
 float zoomed=zoom*(focal-1.)/focal;
 vec2 screen=(uv*res-center)/zoomed;
 mat3 inv=transpose(spin);
 vec3 eye=inv*vec3(0.,0.,focal);
 vec3 ray=normalize(vec3(screen,-focal));
 vec3 local=inv*ray;
 vec3 n0,nRear,side;
 vec2 spanT=clipCube(eye,local,n0,nRear);
 // Continuous coverage at grazing angles, even during rotation.
 float chord=spanT.y-spanT.x;
 float slope=fwidth(chord);
 float body=sat(chord/max(min(slope,1.1),1e-5)+.5);
 if(body<=0.){color=vec4(0.);return;}
 float px=1./(sampleScale*zoomed);
 vec3 v=eye+min(spanT.x,spanT.y)*local;
 float dst=lip(v,n0,side);
 float roll=bell(dst*94.);
 vec3 N=normalize(n0+side*(.42*roll+.056*bell((dst-.036)*60.))+.024*v);
 // Facce appena bombate: il vetro fa da lente e piega davvero ciò che sta dietro.
 vec3 lensN=normalize(N+.21*(v-dot(v,n0)*n0)*smoothstep(.0,.30,dst));
 vec3 inward=refract(local,N,1./1.492);
 if(dot(inward,n0)>-.01)inward=refract(local,n0,1./1.492);
 vec3 deep=refract(local,lensN,1./1.62);
 vec3 temp;
 float path=clipCube(v,inward,temp,nRear).y;
 vec3 q=v+inward*path;
 vec3 edgeN;
 float rear=lip(q,nRear,edgeN);
 vec3 outRay=refract(inward,-nRear,1.492);
 bool bounce=dot(outRay,outRay)<.01;
 vec3 exitP=q;
 float lengthRay=path;
 if(bounce){
   vec3 fold=reflect(inward,nRear);
   vec3 n2;
   float stepT=clipCube(q,fold,temp,n2).y;
   exitP+=fold*stepT;lengthRay+=stepT;
   outRay=refract(fold,-n2,1.492);
   if(dot(outRay,outRay)<.01)outRay=reflect(fold,n2);
 }
 // Percorso della scena: indice più alto e lente, separato da quello del simbolo.
 vec3 tb,nb;
 float deepT=clipCube(v,deep,tb,nb).y;
 vec3 qb=v+deep*deepT;
 vec3 lensB=normalize(nb+.15*(qb-dot(qb,nb)*nb));
 vec3 outB=refract(deep,-lensB,1.62);
 if(!bounce&&dot(outB,outB)>.01){exitP=qb;outRay=outB;}
 vec3 outer=spin*exitP;
 vec3 direction=spin*outRay;
 vec2 beyond=outer.xy+direction.xy*(outer.z+2.03)/max(.26,-direction.z);
 vec2 shift=(beyond*focal/(focal+2.03)-screen)*zoomed/zoom;
 vec3 scene=dispersed(uv,shift);
 vec3 reflected=spin*reflect(local,N);
 vec3 env=studio(reflected,v,27.);
 float f=pow(1.-sat(dot(-local,N)),4.);
 float facing=abs(n0.z);
 float crossB=bounce?1.:0.;
 vec3 p=spin*v;
 vec3 dye=glassDye(p.xy);
 float strip=p.y-.47*p.x+.22*sin(time*.56)+.37*torque;
 float sheen=bell((strip-.79)*6.)+.61*bell((strip+.88)*6.)+.38*bell((strip+.16)*5.);
 float pane=bell((p.y+.56*p.x-.40-.36*sin(time*.5)-.38*torque)*10.);
 float lobe=bell((dst-.011)*176.);
 float glint=bell((rear-.012)*139.);
 vec3 trans=mix(vec3(.99),dye,.42+.14*crossB);
 vec3 base=scene*trans*(.92-.40*crossB);
 base+=dye*(.161+.078*sheen+.117*sat(-p.y)+.064*lengthRay+.062*crossB);
 base+=vec3(.062,.055,.065)*sheen+env*(.072+.2*f+.029*crossB);
 base+=mix(dye,vec3(1.),.27)*(.093*pane+.065*bell((strip-.91)*50.));
 base*=1.-.26*bell((rear-.062)*38.);
 base+=dye*.22*bell(rear*27.)+mix(dye,vec3(1.),.42)*.33*glint;
 base+=dye*.13*bell((abs(v.z)-.97)*79.)*(1.-facing);
 vec4 icon=inclusion(v,inward,path,dye,scene,px);
 // Light from the inclusion leaks into the surrounding optical glass.
 float plane=clamp(-v.z/(inward.z+(inward.z<0.?-1.:1.)*.00001),0.,path);
 vec3 core=v+inward*plane;
 float gap=length(vec2(max(0.,relief(core.xy)),max(0.,abs(core.z)-.139)));
 float scatter=exp(-gap*10.);
 float contact=exp(-gap*43.);
 base*=.75-.32*contact;
 base+=emitter(core.xy)*(.23*scatter+.075*exp(-gap*3.6))*(1.-contact);
 base=mix(base,icon.rgb,icon.a);
 float edgeLight=abs(dot(spin*side,normalize(vec3(-.69,.67,.91))));
 float gleam=spark((p.x+.54-.43*sin(time*.6))*9.)+spark((p.y+.45-.51*cos(time*.49))*12.);
 vec3 white=vec3(1.,.959,.936);
 base+=dye*(.28*bell(dst*28.)+.156*bell((dst-.037)*131.));
 base+=white*(.48+.38*edgeLight+.69*gleam)*(.61*lobe+.41*roll);
 base+=white*(.081*pane+.21*spark((strip-.852)*103.)+.053*sheen)*(.47+.53*facing);
 base+=env*(.24*roll+.084*f);
 base+=white*(.18*f+.031*bell((dst-.064)*121.));
 vec3 c=1.-exp(-pow(max(vec3(0.),base),vec3(1.245))*1.49);
 c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.20);
 c+=white*(.39*lobe+.11*roll+.1*glint)+.058*dye;
 c+=max(base-.82,0.)*mix(.29,.17,icon.a);
 c+=(random(floor(gl_FragCoord.xy))-.5)*.021;
 if(collapse>0.){
   float phase=closingCrest(uv.x-.5)+.26+.53*(uv.y-.5);
   c+=mix(dye,white,.40)*.32*exp(-sq(phase+.42)*3.9);
   body*=1.-smoothstep(-.34,.66,phase);
 }
 color=vec4(clamp(c,0.,1.)*body,body)*glass;
}
`,
    copy: `in vec2 uv;
out vec4 color;
void main(){
 vec4 c=texture(background,uv);
 c.rgb+=(random(gl_FragCoord.xy)-.5)*(1.6/255.);
 color=vec4(max(c.rgb,0.),0.);
}
`
  };
