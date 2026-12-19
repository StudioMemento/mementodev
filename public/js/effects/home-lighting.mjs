import { MEDIA } from '../media.mjs';
import { deckTransform } from './deck-pose.mjs';

// Keep one coordinate system for the photograph, its label and the shadow.
export function homeLighting(cards) {
  const entries = new Map(cards.map(card=>[card,{
    face:card.querySelector('.mm-slide-face'),front:card.querySelector('.home-front'),
    recess:card.querySelector('.home-recess'),type:card.querySelector('.home-type')
  }]));
  // Sample the browser-selected crop, including after a change of orientation.
  for (const card of cards) {
    const art=card.querySelector('[data-slider-art]');
    function syncPhoto(){
      if(!art.currentSrc || !art.naturalWidth) return;
      card.style.setProperty('--home-photo-image','url('+JSON.stringify(art.currentSrc)+')');
      card.setAttribute('data-art-ready','');
    }
    art.addEventListener('load',syncPhoto);
    if(art.complete)syncPhoto();
  }
  // Some mobile compositors report the projected rectangle correctly but
  // flatten the actual pixels. Resolve the two hinges explicitly on touch.
  let frame,flatProjection=matchMedia(MEDIA.touchAny).matches ? true : undefined;
  function resize(next) {
    if(frame && frame.width===next.width && frame.height===next.height && frame.cut===next.cut)return;
    frame=next;
    const {width:w,height:h,cut:c}=frame;
    const vertices=[[c,0],[w,0],[w,h-c],[w-c,h],[0,h],[0,c]];
    for (const e of entries.values()) e.points=vertices.map(([x,y])=>({x,y,baseX:x}));
  }
  function pose(card, p, geometry) {
    const e=entries.get(card);
    if (!e || !frame) return;
    if (e.alpha!==p.shadow) {
      e.alpha=p.shadow;
      e.recess.style.opacity=p.shadow.toFixed(4);
      e.front.style.opacity=p.focus.toFixed(4);
    }
    // Desktop keeps its native perspective where it is available.
    if(flatProjection !== false) {
      const {width,height}=frame;
      const angle=p.tilt*Math.PI/180, slope=Math.sin(angle)/geometry.camera;
      const scale=Math.cos(angle)/(1+height*Math.abs(slope));
      if(flatProjection === undefined && Math.abs(p.tilt)>2) {
        card.style.transform=deckTransform(p,geometry,true);
        flatProjection=Math.abs(card.getBoundingClientRect().height-height*scale)>1.5;
      }
      if(flatProjection) {
        const centre=p.hinge-p.sign*height*scale/2, pivot=(1+p.sign)*height/2;
        if(!card.hasAttribute('data-home-projected')) card.setAttribute('data-home-projected','');
        // Reserve the narrowest width that crosses the caption's ink.
        const typeWidth=1/(1+Math.abs(slope)*height*(p.sign<0?1:.27));
        e.type.style.transform='scaleX('+typeWidth.toFixed(6)+')';
        for(const v of e.points) v.x=width/2+(v.baseX-width/2)/(1-(v.y-pivot)*slope);
        const shape='polygon('+e.points.map(v=>v.x.toFixed(2)+'px '+v.y.toFixed(2)+'px').join(',')+')';
        e.face.style.clipPath=shape;
        return 'translate3d(-50%,-50%,0) translateY('+centre.toFixed(3)+'px) scaleY('+scale.toFixed(6)+')';
      }
    }
  }
  return {resize,pose};
}
