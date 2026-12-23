// Both renderers use the same skyline. A perspective eye can look at the
// opposite side of a tower even though the orbit stays in the +X,+Z quadrant.
// The lower bounds include the orbit offset and a margin for the framing lift.
// Keep the original three faces for distant blocks behind both axes.
const minEyeX = -.5, minEyeZ = -1, minEyeY = .75;
export function cityBlocks(batch, swatches, moving = false) {
  const {face,quad} = batch;
  const tile = surface => typeof surface === 'number' ? swatches[surface] : surface;

  // Match the existing clockwise winding, jambs and vertical UV direction.
  // Build returns for each storey, including the uncapped lower extensions.
  function returns(x,top,z,width,height,depth,front,side) {
    const left=x-width/2, far=z-depth/2, bottom=top-height;
    if (moving || left >= minEyeX) {
      const near=z+depth/2;
      quad([left,top,far],[left,top,near],[left,bottom,near],[left,bottom,far],side);
    }
    if (moving || far >= minEyeZ) {
      const right=x+width/2;
      quad([right,top,far],[left,top,far],[left,bottom,far],[right,bottom,far],front);
    }
  }
  function walls(x,top,z,width,height,depth,front,side) {
    face(x,top-height/2,z+depth/2,width,height,0,front);
    face(x+width/2,top-height/2,z,depth,height,1,side);
    returns(x,top,z,width,height,depth,front,side);
  }
  function box(x,top,z,width,height,depth,front,side=front,cap=1) {
    const left=x-width/2, right=x+width/2, far=z-depth/2, near=z+depth/2;
    const bottom=top-height;
    walls(x,top,z,width,height,depth,tile(front),tile(side));
    quad([left,top,far],[right,top,far],[right,top,near],[left,top,near],tile(cap));
    // The shallow orbit can also see under the overhanging canopy and frames.
    if (bottom>minEyeY) {
      quad([left,bottom,near],[right,bottom,near],[right,bottom,far],[left,bottom,far],tile(cap));
    }
  }
  return {...batch,box,walls,returns};
}

// The software renderer has no fragment shader. Paint its four existing
// emissive slots as each mip is uploaded, including the two darker areas
// under the wire outlines of the luminous sculptures.
export function cityPalette(bytes,row,width,height){
  if(height<64||row+bytes.length/(4*width)<height*.977)return;
  const inks=[[68,203,255],[255,32,12],[255,95,31],[57,74,96]];
  const start=Math.max(0,Math.ceil(height*.977)-row);
  for(let j=start;j<bytes.length/(4*width);j++){
    for(let i=Math.ceil(width*.75);i<width;i++){
      const index=Math.floor(i*16/width)-12;
      const [r,g,b]=inks[index];
      const factor=(row+j+.5)/height>.996&&index%2===0?.34+.23*((i+j)%3===0):1;
      const k=(j*width+i)*4;
      bytes[k]=r*factor;bytes[k+1]=g*factor;bytes[k+2]=b*factor;
    }
  }
}
