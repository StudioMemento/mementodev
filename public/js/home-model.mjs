import { deckGeometry, deckPose } from './effects/deck-pose.mjs';

export function layout(w,h,insets={}){
 const portrait=insets.portrait ?? (27*w <= 25*h);
 const ratio=portrait?(w<600?.8:1.08):2;
 const small=w<600,short=h<520;
 const arrowHeight=insets.arrowHeight || 44, arrowGap=insets.arrowGap || 22;
 const logoBottom=insets.logoBottom??94;
 // On a phone the wordmark, the card and the dock share one column, 80% of the screen (site.css)
 const phone=w<768,rail=phone?w*.8:Math.min(320,w-40);
 const dockTop=insets.dockTop??h-(44+(rail-200)/8);
 // Reserve the actual overlay hit areas before sizing the hero, including safe areas.
 const clearance=Math.max(logoBottom,h-dockTop)+arrowHeight/2+arrowGap+(short?4:10);
 // The card stands between the site's margins (10 / 15 / 20 / 30% a side, as --content-width in site.css)
 const pad=phone?.1:(w>=1600&&w/Math.max(1,h)>=2.1)?.3:w<1280?.15:.2;
 const width=Math.min(w*(1-2*pad),h*.6*ratio,Math.max(40,h-2*clearance)*ratio),height=width/ratio;
 // Keep the entire chevron in the dense part of the contact shadow.
 // Convert its distance from the hinge into the folded photograph's coordinates.
 const geometry=deckGeometry(height,h,true);
 const tilt=deckPose(1,geometry).tilt*Math.PI/180;
 const depth=height*Math.sin(tilt)/geometry.camera;
 function contactSpan(distance) {
   const reach=3.45*Math.max(0,distance)+arrowHeight*.30;
   const fraction=Math.min(1.35,reach/Math.max(1,height*geometry.gutter));
   return height*fraction*(1+depth)/(1+fraction*depth);
 }
 return {width,height,padding:width*(small?.045:.06),cut:Math.max(10,Math.min(18,width*.017)),arrowHeight,
   contactBefore:contactSpan(arrowGap),contactAfter:contactSpan(arrowGap)};
}
