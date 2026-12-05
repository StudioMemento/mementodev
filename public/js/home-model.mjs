

export function layout(w,h,insets={}){
 const portrait=h>w*1.08;
 const ratio=portrait?(w<600?.8:1.08):2;
 const small=w<600,short=h<520;
 const arrowHeight=short?44:small?54:58,controlGap=short?12:small?19:24;
 const logoBottom=insets.logoBottom??60;
 // On a phone the wordmark, the card and the dock share one column, 80% of the screen (site.css)
 const phone=w<768,rail=phone?w*.8:Math.min(320,w-40);
 const dockTop=insets.dockTop??h-(44+(rail-200)/8);
 // Reserve the actual overlay hit areas before sizing the hero, including safe areas.
 const clearance=Math.max(logoBottom,h-dockTop)+arrowHeight+controlGap+(short?3:8);
 // The card stands between the site's margins (10 / 15 / 20 / 30% a side, as --content-width in site.css)
 const pad=phone?.1:(w>=1600&&w/Math.max(1,h)>=2.1)?.3:w<1280?.15:.2;
 const width=Math.min(w*(1-2*pad),h*.6*ratio,Math.max(40,h-2*clearance)*ratio),height=width/ratio;
 // Keep a gap between the entire arrow hit area and the active face.
 const firstTop=(h-height)/2,firstBottom=(h+height)/2;
 const previousY=Math.max(logoBottom+arrowHeight/2,firstTop-arrowHeight/2-controlGap);
 const nextY=Math.min(dockTop-arrowHeight/2,firstBottom+arrowHeight/2+controlGap);
 return {width,height,padding:width*(small?.045:.06),cut:Math.max(10,Math.min(18,width*.017)),previousY,nextY,arrowHeight};
}
