// Fixed orthographic elevation. Camera bounds and positions are derived
// from this angle in both the measuring pass and the browser.
export const elevation=0
export const floorRatio=.063
export function rigScale(profile,size){
 return Math.min((profile==='porsche'?4.46:4.7)/Math.max(size.x,size.z),(profile==='off'?1.72:2.12)/size.y)
}

// The stage and lettering depend only on the space above the controls.
// Only the uniform model scale uses the 360° envelope. No axis is stretched.
export function frame(model,sweep,w,h){
 const {radius,top,center}=sweep
 const sine=floorRatio
 const diameter=Math.min(.998*w,2.38*h),dy=diameter*.5*sine
 const span=Math.min(.986*w,2.12*h)
 const rise=Math.min(.948*h-2*dy,.716*h,.734*span)
 const clear=Math.max(0,Math.min(1,(1.31-w/h)/.52))
 const block=Math.min(.96*h,rise+2*dy+Math.min(.102*h,.102*span)*clear+.024*h)
 const cap=(h-block)/2
 const y=cap+block-dy
 const scale=Math.min(diameter*.467/radius,(y-cap-rise*(.112+.106*clear))/top)
 const rim=diameter*.5/scale,depth=dy/scale
 return {diameter,dy,span,rise,y,cap,scale,rim,depth,
   sheet:6.05/model.zoom*scale,offset:center*Math.cos(elevation*Math.PI/180)*scale,
   upper:top*scale+Math.min(1,rise*.01)}
}
