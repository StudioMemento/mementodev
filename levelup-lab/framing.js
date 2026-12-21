// Fixed orbit around the centre of the physical model. Only the film gate
// changes with the viewport. Distance, pitch and yaw never follow the crop.
export const elevation=15
const pitch=elevation*Math.PI/180
export const sine=Math.sin(pitch),cosine=Math.cos(pitch)
export function rigScale(profile,size){
 return Math.min((profile==='porsche'?4.46:4.7)/Math.max(size.x,size.z),(profile==='off'?1.72:2.12)/size.y)
}
export function optics(size,unit){
 const center=size.y*unit/2
 const distance=4.8*unit*Math.max(size.x,size.y,size.z)
 const offset=center*cosine*distance/(distance+center*sine)
 return {center,distance,offset}
}

// Fit a vertical field at the focal plane, with an optional lens shift.
// The principal point stays on the rotation axis even if the gate is offset.
export function setGate(camera,distance,width,height,cx=0,cy=0){
 camera.aspect=width/height
 camera.fov=360/Math.PI*Math.atan(.5*height/distance)
 camera.updateProjectionMatrix()
 const projection=camera.projectionMatrix
 projection.elements[8]=2*cx/width
 projection.elements[9]=2*cy/height
 camera.projectionMatrixInverse.copy(projection).invert()
}

export function frame(model,sweep,w,h,viewport=w){
 const {radius,top,bottom,offset}=sweep
 const diameter=Math.min(.998*w,1.88*h)
 const span=w,cap=.042*h
 // On short landscape displays reserve less space for the ground glow.
 // The lower bound in scale still protects the full turn, including the feet.
 const wide=Math.min(1,Math.max(0,(w/h-1.88)/.48))
 const tall=model.profile==='aorus'||model.profile==='phone'
 const dy=tall?Math.min(.135*diameter,.163*h):.173*diameter-wide*.09*h
 const y=h-dy-(tall?.009:.022)*h
 const margin=Math.min(w,h)*(tall?.012:.068-.04*wide)
 const scale=Math.min(diameter*.47/radius,(y-cap-margin)/top,dy/(bottom+.014))
 const gate=Math.max(w,viewport),rim=gate*.5/scale,depth=dy/scale
 return {diameter,gate,dy,span,y,cap,scale,rim,depth,
   sheet:6.05/model.zoom*scale,offset:offset*scale,upper:top*scale+1}
}
