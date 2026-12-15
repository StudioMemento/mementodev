// Continuous, baked wall colour. The RGB image remains a standard WebP and
// the other opaque materials share their original rendering and cache paths.
export function hasPaint(materials) {
  return materials.some(name => /\|\s*(architecture|interior)\s*$/i.test(name));
}

export async function readWallField(blob) {
  const footer = new DataView(await blob.slice(-12).arrayBuffer());
  if (footer.byteLength !== 12 || footer.getUint32(0) !== 0x57313441) return null;
  const width = footer.getUint16(4, true), height = footer.getUint16(6, true);
  const length = footer.getUint32(8, true), count = width * height;
  const end = blob.size - 12 - (length & 1);
  if (!width || !height || count > 1048576 || length > end - 8) throw Error('Campo luce non valido');
  const zipped = blob.slice(end-length, end);
  let bytes;
  if (typeof DecompressionStream === 'function') {
    bytes = new Uint8Array(await new Response(zipped.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  } else {
    const {gunzipSync} = await import('./fflate.module-C8a6xEvh.js');
    bytes = gunzipSync(new Uint8Array(await zipped.arrayBuffer()));
  }
  if (bytes.length !== 6*count + Math.ceil(count/8)) throw Error('Campo luce incompleto');
  const rgba = new Uint16Array(count*4);
  for (let c=0; c<3; c++) {
    const lo=2*c*count, hi=lo+count;
    for (let y=0, i=0; y<height; y++) {
      let left=0, upperLeft=0;
      for (let x=0; x<width; x++, i++) {
        const k=i*4+c, upper=y ? rgba[k-width*4] : 0;
        const zig=bytes[lo+i] | bytes[hi+i]<<8;
        left=(left+upper-upperLeft + ((zig>>>1)^-(zig&1))) & 65535;
        rgba[k]=left; upperLeft=upper;
      }
    }
  }
  const bitmap=6*count;
  for (let i=0;i<count;i++) rgba[i*4+3]=((bytes[bitmap+(i>>3)] >> (i&7)) & 1)*64;
  return {width,height,rgba};
}

let halfTable;
// Exact round-to-nearest-even of the unsigned 10.6 fixed-point values to half.
// This conversion runs once at texture upload, with no floating-point work per frame.
function halfLookup() {
  if (halfTable) return halfTable;
  const table=new Uint16Array(16385);
  for (let n=1;n<table.length;n++) {
    const k=31-Math.clz32(n), shift=k-10;
    let significand;
    if (shift<=0) significand=n<<-shift;
    else {
      const lower=n>>shift, rest=n-(lower<<shift), half=1<<(shift-1);
      significand=lower+Number(rest>half || (rest===half && (lower&1)));
    }
    table[n]=((k+8)<<10)+significand;
  }
  halfTable=table;
  return table;
}

export function uploadWallField(gl, field) {
  const table=halfLookup(), data=field.rgba;
  for (let i=0;i<data.length;i++) data[i]=table[data[i]];
  const texture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE4);
  const previous=gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,field.width,field.height);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,field.width,field.height,gl.RGBA,gl.HALF_FLOAT,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D,previous); gl.activeTexture(gl.TEXTURE0);
  return texture;
}
