// Coordinates in the icon's own plane. Positive Y points up.
// A single outline supplies the scene, navigation lenses and export meshes.
const {sin,cos,pow,floor,PI}=Math;
/* Local coordinates, y up. Each component has an outer ring and optional cut-outs.
   The same paths drive the distance fields and the glTF meshes. */
export const forms=(()=>{
 const mark=ring=>ring.map(([x,y])=>[(x-109.845)/70.865,(120.475-y)/70.865]);
 // The wrench and pencil share a 45-degree construction grid. The pencil
 // passes through a clearance behind the forged spine of the wrench.
 const tool=(points,mirror=1)=>points.map(([s,v])=>[(s-v)*Math.SQRT1_2*mirror,(s+v)*Math.SQRT1_2]);
 const spanner=[[1.172,.157],[1.176,.224],[1.103,.291],[.988,.34],[.862,.345],[.73,.306],[.595,.173],[.522,.154],[-.764,.154],[-.868,.199],[-1.056,.199],[-1.195,.065],[-1.195,-.065],[-1.056,-.199],[-.868,-.199],[-.764,-.154],[.522,-.154],[.595,-.173],[.73,-.306],[.862,-.345],[.988,-.34],[1.103,-.291],[1.176,-.224],[1.172,-.157],[.893,-.157],[.78,-.056],[.78,.056],[.893,.157]];
 const grip=Array.from({length:8},(_,i)=>[-.982+.101*cos(i*PI*.25+PI/8),.101*sin(i*PI*.25+PI/8)]);
 const pencil=pts=>tool(pts,-1);
 const star=(cx,cy,r)=>Array.from({length:48},(_,j)=>{
  const t=(j%12)/12,a=floor(j/12)*PI*.5;
  const x=.90*pow(1-t,1.52)+.1*(1-t),y=.90*pow(t,1.52)+.1*t;
  return [cx+r*(x*cos(a)-y*sin(a)),cy+r*(x*sin(a)+y*cos(a))]
 });
 return [
  [
   [mark([[49.61,49.61],[106.30,106.31],[95.67,116.94],[63.78,85.04],[63.78,148.83],[49.61,163]])],
   [mark([[170.08,77.95],[170.08,191.34],[113.39,134.64],[124.02,124.01],[155.91,155.91],[155.91,92.12]])],
   [mark([[49.61,170.08],[170.08,49.61],[170.08,70.87],[49.61,191.34]])]
  ],
  [
   [tool(spanner),tool(grip)],
   [pencil([[.24,-.184],[.93,-.184],[.93,.184],[.24,.184]])],
   [pencil([[1.014,-.184],[1.146,-.184],[1.215,-.115],[1.215,.115],[1.146,.184],[1.014,.184]])],
   [pencil([[-.24,-.184],[-.24,.184],[-.917,.184],[-1.259,.033],[-1.259,-.033],[-.917,-.184]])]
  ],
  [
   [[[-1,-.60],[-1,.779],[-.273,.779],[-.025,.552],[.773,.552],[.773,.29],[.575,.29],[.575,.371],[-.102,.371],[-.351,.59],[-.799,.59],[-.799,.035],[-.937,-.60]]],
   [[[-.896,-.68],[-.690,.234],[1.034,.234],[.819,-.68]],[[-.646,-.492],[-.521,.045],[.778,.045],[.651,-.492]]]
  ],
  [
   [[[-1.077,.23],[-.631,.812],[.631,.812],[1.077,.23],[0,-.96]],
    [[-.772,.303],[-.547,.65],[-.182,.65],[-.416,.303]],
    [[-.222,.303],[0,.618],[.222,.303]],
    [[.772,.303],[.547,.65],[.182,.65],[.416,.303]],
    [[-.786,.14],[-.446,.14],[-.179,-.54]],
    [[-.259,.14],[.259,.14],[0,-.56]],
    [[.786,.14],[.446,.14],[.179,-.54]]]
  ],
  [[star(-.16,-.134,.861)],[star(.60,.628,.374)]]
 ]
})();
export const depths=[.194,.122,.151,.158,.185],bevels=[.035,.029,.035,.032,.055];
export const slugs=['studio','services','portfolio','levelup','start'];
export const labels=[['STUDIO','SERVIZI','PORTFOLIO','LEVELUP','START'],['STUDIO','SERVICES','PORTFOLIO','LEVELUP','START']];
