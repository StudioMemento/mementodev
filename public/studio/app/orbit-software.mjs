import {createCrown, createDistrict, districtLens, metalURL, horizonURL} from './orbit.mjs';

export function requestOrbit(get) {
  return Promise.all([horizonURL,metalURL].map(url=>get(url).then(r=>r.blob())));
}

const smooth=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
};

// Use the same metric geometry and the same perspective as WebGL. The
// backdrop is part of the ordinary settled-frame cache in the worker.
export async function makeOrbit([skyBlob,metal],M,upload,load){
  const horizon=await createImageBitmap(skyBlob);
  await load(metal);
  const city=upload(createDistrict(true)), crown=upload(createCrown());
  const surface=new OffscreenCanvas(2,2);
  const ctx=surface.getContext('2d',{alpha:false,willReadFrequently:true});
  function paintSky(w,h,[sx,sy,sw,sh]) {
    if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
    const strip=sw*h, top=(sy-.655*sh)*h, height=sh*h;
    const edge=w*.5-sx*strip;
    ctx.fillStyle='#061017';
    ctx.fillRect(0,0,w,h);
    for(let i=Math.floor(-edge/strip);i<Math.ceil((w-edge)/strip);i++){
      const flip=i&1, left=Math.floor(edge+strip*i), right=Math.ceil(edge+strip*(i+1));
      ctx.setTransform(flip?-1:1,0,0,1,flip?right:left,0);
      ctx.drawImage(horizon,0,top,right-left,height);
    }
    ctx.resetTransform();
    const grad=ctx.createLinearGradient(0,top,0,top+height);
    grad.addColorStop(0,'#061017');
    grad.addColorStop(.24,'rgba(6,16,23,.21)');
    grad.addColorStop(.62,'rgba(6,16,23,0)');
    grad.addColorStop(.84,'rgba(6,16,23,0)');
    grad.addColorStop(1,'#081117');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    return ctx.getImageData(0,0,w,h).data;
  }
  function draw(view,colour,depth,camera,room,tex){
    const {w,h}=view;
    const {axis,side,high,horizon,setback,f,sky}=districtLens(view);
    const slope=.5/f, shift=(.5-horizon)/f;
    const up=axis.map((x,i)=>(i===1?1:0)-shift*x);
    const params=new Float32Array(M.memory.buffer,camera,15);
    params.set([...side,...up,...axis,h*.5,0,high-setback*shift,setback,0,slope]);
    M.projectLens(city.pos,city.proj,city.n,camera);
    M.drawLens(colour,depth,w,h,city.proj,city.uv,city.indices,city.total,tex.ptr,tex.count,4,1,2,-1,0);
    params.set(room);
    const far=paintSky(w,h,sky);
    const farPixels=new Uint32Array(far.buffer,far.byteOffset,w*h);
    const rgba=new Uint8ClampedArray(M.memory.buffer,colour,w*h*4);
    const px=new Uint32Array(M.memory.buffer,colour,w*h);
    const z=new Float32Array(M.memory.buffer,depth,w*h);
    for(let y=0,p=0;y<h;y++){
      const rise=(horizon-(y+.5)/h)/f;
      for(let x=0;x<w;x++,p++){
        if(z[p]<-1e8){px[p]=farPixels[p];continue}
        const d=1/(1+slope*z[p]),Y=high+rise*d;
        const alpha=smooth(12,32,d)*smooth(-29,-16,Y)*(1-.69*smooth(53,189,d));
        const i=p*4, glass=.78+.22*smooth(43,159,rgba[i]);
        rgba[i]=rgba[i]*alpha*glass+(1-alpha)*far[i];
        rgba[i+1]=rgba[i+1]*alpha*glass+(1-alpha)*far[i+1];
        rgba[i+2]=rgba[i+2]*alpha*glass+(1-alpha)*far[i+2];
        rgba[i+3]=255;
      }
    }
    // Focus, collision and optical depth belong to the studio coordinate system.
    z.fill(-1e9);
  }
  return {crown,draw};
}
