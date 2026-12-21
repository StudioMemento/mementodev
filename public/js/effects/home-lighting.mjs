import { MEDIA } from '../media.mjs';
import { deckTransform, projectedFold } from './deck-pose.mjs';

// Keep one coordinate system for the photograph, its label and the shadow.
export function homeLighting(cards) {
  const entries = new Map(cards.map(card=>[card,{
    front:card.querySelector('.home-front'),
    recess:card.querySelector('.home-recess')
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
      if(flatProjection === undefined && Math.abs(p.tilt)>2) {
        card.style.transform=deckTransform(p,geometry,true);
        flatProjection=Math.abs(card.getBoundingClientRect().height-frame.height*p.span)>1.5;
      }
      if(flatProjection) {
        if(!card.hasAttribute('data-home-projected')) card.setAttribute('data-home-projected','');
        return projectedFold(p,geometry,true);
      }
    }
  }
  return {resize,pose};
}
