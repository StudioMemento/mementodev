// Uploaded files never enter the document as markup. Decode into a private
// transparent canvas and measure the printed pixels, not the artboard.
function svgSource(source){
 const doc=new DOMParser().parseFromString(source,'image/svg+xml'),root=doc.documentElement
 if(root.localName!=='svg'||doc.querySelector('parsererror'))throw Error()
 root.querySelectorAll('script,foreignObject,iframe,animate,animateMotion,animateTransform,set').forEach(n=>n.remove())
 for(const node of [root,...root.querySelectorAll('*')]){
  for(const a of [...node.attributes]){
   if(/^on/i.test(a.name)||(a.localName==='href'&&!/^(#|data:image\/(png|jpeg|webp);base64,)/i.test(a.value.trim())))node.removeAttributeNode(a)
  }
 }
 if(!root.hasAttribute('xmlns'))root.setAttribute('xmlns','http://www.w3.org/2000/svg')
 const view=(root.getAttribute('viewBox')||'').trim().split(/[ ,\s]+/).map(Number)
 const w=parseFloat(root.getAttribute('width')),h=parseFloat(root.getAttribute('height'))
 const valid=view.length===4&&view[2]>0&&view[3]>0
 if(!valid&&w>0&&h>0)root.setAttribute('viewBox','0 0 '+w+' '+h)
 if(valid||w>0&&h>0){
  const ratio=valid?view[2]/view[3]:w/h
  root.setAttribute('width',Math.max(1,Math.round(1536*Math.min(1,ratio))))
  root.setAttribute('height',Math.max(1,Math.round(1536*Math.min(1,1/ratio))))
 }
 return new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'})
}
export async function decodeLogo(file){
 if(!file.size||file.size>5242880)throw Error()
 const svg=file.type==='image/svg+xml'||/\.svg$/i.test(file.name)
 if(!svg&&!/^image\/(png|jpeg|webp|avif)$/i.test(file.type)&&!(/\.(png|jpe?g|webp|avif)$/i.test(file.name)))throw Error()
 const url=URL.createObjectURL(svg?svgSource(await file.text()):file)
 try{
  const img=new Image()
  img.src=url
  await img.decode()
  const w=img.naturalWidth,h=img.naturalHeight
  if(!w||!h||w*h>32000000)throw Error()
  const s=Math.min(1,2048/Math.max(w,h))
  const c=document.createElement('canvas'),W=c.width=Math.max(1,Math.round(w*s)),H=c.height=Math.max(1,Math.round(h*s))
  const ctx=c.getContext('2d',{alpha:true,willReadFrequently:true})
  ctx.drawImage(img,0,0,W,H)
  const data=ctx.getImageData(0,0,W,H).data
  let l=W,r=-1,t=H,b=-1,alpha=0,light=0,dark=0,white=0
  for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k+=4){
   const a=data[k+3]
   if(a<253)alpha++
   if(a<4)continue
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
   if(Math.min(data[k],data[k+1],data[k+2])>218)white+=a
   if(Math.max(data[k],data[k+1],data[k+2])<66)dark+=a
   else light+=a
  }
  if(r<l||b<t)throw Error()
  const width=r-l+1,height=b-t+1,k=Math.min(1,1200/Math.max(width,height))
  const out=document.createElement('canvas')
  out.width=Math.max(1,Math.round(width*k));out.height=Math.max(1,Math.round(height*k))
  const paint=out.getContext('2d',{alpha:true})
  paint.imageSmoothingQuality='high'
  paint.drawImage(c,l,t,width,height,0,0,out.width,out.height)
  return {logo:out.toDataURL('image/png'),transparent:alpha>0,ratio:width/height,darkLogo:alpha>0&&dark>20*light,lightLogo:alpha>0&&white>.95*(light+dark)}
 }finally{URL.revokeObjectURL(url)}
}
