// Orthographic projection around the vertical axis. All lengths are in
// rig units. The same transform is used by the build and by the GLB viewer.
export function rigScale(profile,size){
 return Math.min((profile==='porsche'?4.46:4.7)/Math.max(size.x,size.z),(profile==='off'?1.72:2.12)/size.y)
}
export function orient(object,profile){
 if(profile==='gpu')object.rotation.x=-Math.PI/2
 if(profile==='porsche')object.rotation.y=-Math.PI/2
}
export function frame(model,sweep,w,h){
 const {radius,top,center}=sweep
 const sine=Math.sin(model.tilt*Math.PI/180)
 // A small bevel beyond the swept silhouette. A single uniform scale fits
 // the product along both axes. Type never feeds back into the camera.
 const rim=radius*1.044,depth=rim*sine
 const scale=Math.min(w*.954/(2*radius),h*.823/(top+depth))
 const diameter=2*rim*scale,dy=depth*scale
 const span=Math.min(.99*w,2.2*h)
 const rise=Math.min(.948*h-2*dy, .59*span)
 // On a portrait screen set the letters further back along the ground
 // so the tall devices cannot hide the entire name. The disc stays put
 // relative to the product. The floor continues beyond its rear tangent.
 const clear=Math.max(0,Math.min(.78,1.53-w/h))
 const block=Math.min(.948*h,Math.max(rise+2*dy,(top+depth)*scale+rise*clear))
 const cap=(h-block)*.5
 const y=cap+block-dy
 return {diameter,dy,span,rise,y,cap,scale,rim,depth,
   // Transparent 2:1 frame for marketing shots and the offline WebP set.
   sheet:6.05/model.zoom*scale,offset:center*Math.cos(model.tilt*Math.PI/180)*scale,
   upper:top*scale}
}
