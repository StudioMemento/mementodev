import assert from 'node:assert/strict';
import { fold,assembly } from '../levelup-lab/carton.js';
import { models,reels,finishes,menu,labAssets } from '../levelup-lab/media.js';
import { paths,steps,budgets,timing,schedule } from '../public/levelup/src/routes.js';
import { experiences } from '../public/levelup/src/content.js';

const epsilon=1e-6;
const near=(a,b)=>assert.ok(Math.abs(a-b)<epsilon, String(a)+' ≠ '+String(b));
const corner=(face,x,y)=>face.p.map((p,i)=>p+x*face.w*face.u[i]+y*face.h*face.v[i]);
const connected=(a,b)=>a.forEach((v,i)=>near(v,b[i]));
const flat=fold(0);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const points=faces=>faces.flatMap(f=>f.points);

assert.equal(flat.length,13);
points(flat).forEach(p=>near(p[1],0));
for(let t=0;t<=1000;t++){
  const {phase,z,opacity}=assembly(t/1000);
  // While the bottle travels through the opening, the sleeve is square,
  // both near dust flaps are flat and the closing panel has not moved.
  if(z>epsilon&&z<13.6-epsilon){
    near(phase,.555);
    const loading=fold(phase);
    for(const i of [5,9,10])near(loading[i].v[2],1);
    near(loading[12].u[0],-1);
    assert.ok(loading[2].w>7.7 && loading[3].w>2.35+4.35/2);
  }
  if(phase>.555+epsilon){near(z,0);near(opacity,1)}
  if(phase<.53)near(opacity,0);
  const panels=fold(t/1000);
  const [capA,tuckA,base,l,lA,lB,join,r,rA,rB,capB,tuckB,face]=panels;
  connected(base.p,flat[2].p);
  connected(corner(base,1,1),corner(flat[2],1,1));
  for (const [k,panel] of panels.entries()){
    near(dot(panel.u,panel.u),1);
    near(dot(panel.v,panel.v),1);
    near(dot(panel.u,panel.v),0);
    near(panel.w,flat[k].w);
    near(panel.h,flat[k].h);
    for(const v of panel.points)assert.ok(v[1]>=-epsilon,'Below table');
  }
  for(const [a,b,x,y] of [[base,capA,0,0],[base,capB,0,1],[l,lA,0,0],[l,lB,0,1],[r,rA,0,0],
   [r,rB,0,1],[l,join,1,0],[r,face,1,0],[capA,tuckA,0,1],[capB,tuckB,0,1]]){
    connected(corner(a,x,y),b.p);
  }
  for(const flap of [tuckA,tuckB]){
    // During insertion the return must clear both dust flaps and the overlap.
    for(let i=0;i<=12;i++){
      const [,y,z]=corner(flap,.1,i/12);
      if(Math.abs(z)<r.h/2-epsilon){
        assert.ok(y>r.w*.958 && y<l.w, 'Tongue outside slot at '+t);
      }
    }
  }
  if(t===1000){
    near(corner(face,1,1)[0],l.p[0]);
    near(corner(face,1,1)[1],r.w);
    near(tuckA.v[2],1); near(tuckB.v[2],-1);
    assert.ok(lA.h+rA.h<base.w);
    assert.ok(lB.h+rB.h<base.w);
  }
}
function unique(items,n){
  assert.equal(items.length,n);
  assert.equal(new Set(items).size,n);
}
unique(reels.map(r=>r.key),7);
unique(paths.map(p=>p.id),4);
unique(paths.map(p=>p.art),4);
assert.equal(timing.length,schedule.length);
assert.equal(budgets.length,4);
const expected=['modello','campagna','montaggio','packaging','pagina','menu-food','tavolo','merch','layout'];
assert.deepEqual(new Set(Object.keys(steps)),new Set(expected));
assert.deepEqual(new Set(paths.flatMap(p=>p.stages)),new Set(expected));
for(const p of paths){
  unique(p.stages,p.stages.length);
  assert.ok(p.stages.length && p.first && p.bring && p.goal && p.plan);
  assert.ok(experiences.some(x=>x.id===p.site),'Missing experience for '+p.id);
  unique(p.detail,budgets.length-1);
  for(const key of p.stages)assert.ok(steps[key].length===3 && steps[key].every(s=>s.trim()));
}
console.log('LevelUp · 4 obiettivi · 9 prove · 12 proposte indicative');
unique(models.map(m=>m.file),3);
unique(finishes.map(f=>f.label.src),3);
for(const f of finishes) assert.equal(f.file,models[0].file);
const products=[...finishes,...models.slice(1)];
for(const m of products) assert.equal(m.views.length,24);
const views=products.flatMap(m=>m.views);
unique(views,120);
const assets=new Set(labAssets);
for(const view of views) assert.ok(assets.has(view),'Unlisted view '+view);
unique(menu.map(d=>d.code),4);
unique(menu.map(d=>d.link),4);
for(const dish of menu) assert.equal(dish.link,'https://mementofood.vercel.app/#item/'+dish.key);
console.log('LevelUp · 1001 posizioni della fustella · 3 modelli · 120 viste · 7 Shorts · 4 piatti');
