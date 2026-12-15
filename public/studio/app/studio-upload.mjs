// Build the replacement texture off to the side. Geometry continues to draw its
// previous complete mip chain until this one is ready, including during an orbit.
export async function uploadResident(gl, bitmap, extension, anisotropy, valid) {
  const width=bitmap.width, height=bitmap.height;
  const texture=gl.createTexture();
  const bind=op=>{
    gl.activeTexture(gl.TEXTURE0);
    const before=gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    try { op(); } finally { gl.bindTexture(gl.TEXTURE_2D,before); }
  };
  try {
    bind(()=>{
      gl.texStorage2D(gl.TEXTURE_2D,1+Math.floor(Math.log2(Math.max(width,height))),gl.RGBA8,width,height);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      if(extension)gl.texParameterf(gl.TEXTURE_2D,extension.TEXTURE_MAX_ANISOTROPY_EXT,anisotropy);
    });
    const rows=Math.max(32,Math.floor(2*1024*1024/(width*4)));
    for(let y=0;y<height;y+=rows){
      if(!valid()){gl.deleteTexture(texture);return null;}
      const h=Math.min(rows,height-y);
      let strip;
      try { strip=await createImageBitmap(bitmap,0,y,width,h); } catch {}
      if(strip?.width!==width || strip?.height!==h){
        strip?.close?.();
        strip=typeof OffscreenCanvas==='function'?new OffscreenCanvas(width,h):document.createElement('canvas');
        strip.width=width;strip.height=h;
        strip.getContext('2d').drawImage(bitmap,0,y,width,h,0,0,width,h);
      }
      if(valid())bind(()=>gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,strip));
      strip.close?.();
      if(y+h<height)await new Promise(resolve=>requestAnimationFrame(resolve));
    }
    if(!valid()){gl.deleteTexture(texture);return null;}
    bind(()=>gl.generateMipmap(gl.TEXTURE_2D));
    return texture;
  } catch(error) { gl.deleteTexture(texture);throw error; }
}
