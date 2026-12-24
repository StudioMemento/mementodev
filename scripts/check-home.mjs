import assert from 'node:assert/strict';
import { homeLayout } from '../public/js/seta-scene.mjs';
import { labels, slugs, palettes } from '../public/js/seta-forms.mjs';
import { typeface } from '../public/js/seta-glyphs.mjs';

assert.equal(labels.length,slugs.length);
assert.equal(palettes.length,slugs.length);
for (const name of labels) {
  assert.equal(typeface.words[name].length,name.length);
  for(const char of name) assert.ok(typeface.glyphs[char],char);
}

const screens=[
  [2048,805],[1885,1354],[884,1354],[503,895],
  [1920,1080],[1366,768],[1024,768],[768,1024],
  [390,844],[360,740],[320,568],[844,390],[667,375],[568,320],
  [3440,1440],[2560,1080],[810,1080],[430,932]
];
for (const [w,h] of screens) for (const inset of [0,34]) {
  const header=h<=520?54:82;
  const dock=h-(h<=520?48:66)-inset;
  const g=homeLayout(w,h,header,dock);
  assert.ok(g.centerY>header && g.floor<dock);
  assert.ok(Math.abs((g.arrowY-g.floor)-(dock-g.arrowY))<1e-6);
  assert.ok(g.hitHeight>=44 && g.hitHeight<g.gap);
  assert.ok(g.arrowWidth*.5<=g.hitHeight);
  assert.ok(g.mirrorY<=g.floor && g.floor-g.mirrorY<=1.401);
  assert.ok(g.fadeHeight>0 && g.fadeHeight<=g.cap && g.mirrorY+g.fadeHeight<dock);
  for(const fit of g.fits) {
    assert.ok(fit.width<=w*.915);
    assert.ok(Math.abs(fit.em*typeface.cap-g.cap)<1e-6);
    assert.ok(Math.abs(g.centerY-fit.unit[1]*g.cell-g.floor)<1e-6);
  }
}
console.log('Home · '+labels.length+' titoli, linea di base, riflesso e chevron verificati su '+screens.length+' formati con due margini di sicurezza');
