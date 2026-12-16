import { mountPlume } from './plume.js';
import { mountTouchSparks } from './gestures.js';
import { mountTrail } from './trail.js';
import { mountEdges } from './gradual.js';
import { mountHearth } from './hearth.js';
import { mountBakery } from './bread.js';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(any-hover:hover) and (any-pointer:fine)');

// Small embedded preview. The full-screen fluid trail would keep extra GPU
// contexts alive off-screen. Keep the menu, modal and asset transitions native.
mountEdges();
if(window===parent){

mountTouchSparks(motion);
mountHearth(document.getElementById('hearth'), motion);
mountBakery(motion);
mountPlume(motion);
mountTrail(motion, fine);

}
