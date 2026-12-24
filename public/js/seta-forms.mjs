// One local frame for both lenses. The square runs from -1 to 1. Y is up.
// Each contour toggles the fill with the even-odd rule, starting with air.
export const slugs=['studio','services','portfolio','levelup','start'];
export const labels=['Studio','Services','Portfolio','LevelUP','Start'];

// Shared sRGB stops for the scene, the inclusion and the five navigation plates.
export const palettes = [
  [[.91,.012,.014], [1,.163,.025], [1,.343,.049]],
  [[.026,.255,1], [.025,.653,1], [.012,.94,.748]],
  [[.27,.086,1], [.79,.15,1], [1,.42,.755]],
  [[.22,.117,.9], [.055,.54,1], [.34,1,.995]],
  [[.777,.598,.422], [.923,.779,.595], [1,.946,.762]]
];
export const corner=.38;
const {sin,cos,PI}=Math;
const circle=(x,y,r)=>Array.from({length:32},(_,i)=>[x+r*cos(PI*i/16),y+r*sin(PI*i/16)]);
function fillet(ring,amount) {
  const out=[],len=ring.length;
  for(let i=0;i<len;i++){
    const [x,y]=ring[i],p=ring[(i+len-1)%len],q=ring[(i+1)%len];
    const towards=([a,b])=>{
      const k=Math.min(.48,amount/Math.hypot(a-x,b-y));
      return [k*(a-x),k*(b-y)]
    };
    const [a,b]=towards(p),[c,d]=towards(q);
    for(let j=0;j<=5;j++){
      const u=j/5;
      out.push([x+(1-u)**2*a+u*u*c,y+(1-u)**2*b+u*u*d]);
    }
  }
  return out
}
function sparkle(x,y,r){
  return Array.from({length:96},(_,i)=>{
    const a=PI*.5*Math.floor(i/24),t=(i%24)/24;
    const u=r*((1-t)**1.85*.94+.06*(1-t)),v=r*(t**1.85*.94+.06*t);
    return [x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]
  })
}
const mark=ring=>ring.map(([x,y])=>[(x-109.845)/94,(120.475-y)/94]);
export const apertures=[
  [ // Monogramma originale
    mark([[49.61,49.61],[106.30,106.31],[95.67,116.94],[63.78,85.04],[63.78,148.83],[49.61,163]]),
    mark([[170.08,77.95],[170.08,191.34],[113.39,134.64],[124.02,124.01],[155.91,155.91],[155.91,92.12]]),
    mark([[49.61,170.08],[170.08,49.61],[170.08,70.87],[49.61,191.34]])
  ],
  [ // Campionario aperto, con il perno in vetro
    fillet([[-.634,-.633],[-.634,.632],[-.169,.632],[-.169,-.633]],.006),
    circle(-.401,-.392,.083),
    fillet([[-.061,.204],[.319,.584],[.633,.271],[-.061,-.423]],.006),
    fillet([[.281,-.232],[.664,-.232],[.664,-.633],[-.118,-.633]],.006)
  ],
  [ // Cartella aperta
    fillet([[-.706,-.334],[-.706,.547],[-.214,.547],[-.043,.39],[.58,.39],[.58,.236],[-.51,.236]],.006),
    fillet([[-.658,-.54],[-.441,.122],[.748,.122],[.534,-.54]],.006)
  ],
  [ // Diamante tagliato
    fillet([[-.753,.226],[-.487,.564],[.487,.564],[.753,.226],[0,-.653]],.006),
    fillet([[-.504,.264],[-.395,.416],[-.183,.416],[-.269,.264]],.006),
    fillet([[.504,.264],[.395,.416],[.183,.416],[.269,.264]],.006),
    fillet([[-.109,.264],[0,.432],[.109,.264]],.006),
    [[-.504,.12],[-.284,.12],[-.143,-.326]],
    [[-.134,.12],[.134,.12],[0,-.315]],
    [[.504,.12],[.284,.12],[.143,-.326]]
  ],
  [sparkle(-.121,-.086,.626),sparkle(.455,.47,.282)]
];
