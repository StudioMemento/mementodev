import {useState} from 'react'
import {Icon,tr} from './ui'

function download(blob,name){
 const url=URL.createObjectURL(blob)
 const link=document.createElement('a')
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function load(src){
 const img=new Image()
 img.src=src;await img.decode()
 return img
}
function drawMark(ctx,x,y,width,logo){
 ctx.save()
 if(logo){
  const k=Math.min(width*1.6/logo.width,width/logo.height)
  ctx.drawImage(logo,x+width/2-logo.width*k/2,y+width/2-logo.height*k/2,logo.width*k,logo.height*k)
 }else{
  const symbol=document.getElementById('lu-s-mmt')
  ctx.translate(x,y);ctx.scale(width/121,width/121);ctx.translate(-49.5,-49.5)
  ctx.fill(new Path2D(symbol.querySelector('path').getAttribute('d')))
  ctx.fill(new Path2D('M'+symbol.querySelector('polygon').getAttribute('points')+'Z'))
 }
 ctx.restore()
}

async function makeEdition({model,shot,angle,format,logo}){
 const social=format===2,cutout=format===1
 const width=cutout?1920:1080,height=cutout?1500:social?1920:1350
 const art=document.createElement('canvas')
 art.width=width;art.height=height
 const g=art.getContext('2d')
 const [img,stamp]=await Promise.all([load(shot),logo?load(logo):null,document.fonts.ready])
 const ink=social?'#fff9ec':'#16130f',font='Inter,Helvetica,Arial,sans-serif'
 const type=(label,x,y,size,weight,tracking,maxWidth=width-128)=>{
  g.font=weight+' '+size+'px '+font
  g.letterSpacing=tracking+'px'
  g.fillText(label,x,y,maxWidth)
 }
 if(!cutout){
  const bg=g.createLinearGradient(64,0,1080,height)
  bg.addColorStop(0,social?'#151311':model.light)
  bg.addColorStop(.52,social?model.dark:model.light)
  bg.addColorStop(1,social?'#0c0a08':model.dark)
  g.fillStyle=bg;g.fillRect(0,0,width,height)
  const beam=g.createRadialGradient(420,.47*height,6,420,.47*height,width*.71)
  beam.addColorStop(0,model.light+'b8');beam.addColorStop(1,model.light+'00')
  g.fillStyle=beam;g.fillRect(0,0,width,height)
  g.fillStyle=ink
  drawMark(g,74,68,58,stamp)
  g.textAlign='right'
  type('M E M E N T O    /    S T U D I O',1010,105,19,540,2)
  g.globalAlpha=.4;g.fillRect(68,163,width-136,2);g.globalAlpha=1
  g.textAlign='center'
  type(model.name,width/2,social?485:395,model.profile==='lvx'?319:265,680,-17,width-95)
 }
 const extent=cutout?(model.profile==='lvx'?2960:3500):model.profile==='lvx'?1390:1880
 const center=cutout?height/2:height*(social?.542:.554)
 if(!cutout){
  const floor=g.createRadialGradient(0,0,2,0,0,406)
  floor.addColorStop(0,'#0009');floor.addColorStop(1,'#0000')
  g.save();g.translate(width/2,center+(model.profile==='lvx'?205:322));g.scale(1,.17)
  g.fillStyle=floor;g.fillRect(-420,-420,840,840);g.restore()
 }
 // Re-render at export resolution from the chosen camera, independent of screen DPI.
 let view
 try{
  if(navigator.connection?.saveData)throw Error('Use current frame')
  const surface=document.createElement('canvas')
  view=await (await import('./turntable')).makeView(surface,model)
  view.resize(extent,extent/2);view.render(angle,model.tilt,model.zoom)
  g.drawImage(surface,(width-extent)/2,center-extent/4)
 }catch{
  g.drawImage(img,(width-extent)/2,center-extent/4,extent,extent/2)
 }finally{
  view?.destroy()
  view?.renderer.forceContextLoss()
 }
 if(!cutout){
  const y=height-(social?318:156)
  g.fillStyle=ink;g.textAlign='left'
  type(model.label?tr(model.label.name,model.label.en).toUpperCase():model.edition,68,y,49,500,-2,680)
  g.textAlign='right'
  type(model.label?model.edition:'MEMENTO',width-68,y,21,540,3,308)
  g.globalAlpha=.6;g.fillRect(68,y+36,width-136,2);g.globalAlpha=1
  type('MEMENTOSTUDIO.IT',width-68,y+90,18,520,2)
  g.textAlign='left'
  type('360°    /    '+String((Math.round(angle)%360+360)%360).padStart(3,'0')+'°',68,y+90,20,520,3)
 }
 const blob=await new Promise(resolve=>art.toBlob(resolve,'image/png'))
 if(!blob)throw Error('PNG')
 download(blob,'Memento-'+model.name+'-'+['Poster','Shop','Story'][format]+'.png')
}

export function PrintButton(props){
 const [state,set]=useState('')
 const label=[tr('Scarica poster','Save poster'),tr('Scarica PNG','Save PNG'),tr('Scarica storia','Save story')][props.format]
 const save=async()=>{
  set('busy')
  try{await makeEdition(props);set('')}catch{set('error')}
 }
 return <button type="button" className="lu-action" onClick={save} disabled={state==='busy'} aria-live="polite">
  <Icon id="download"/>{state==='busy'?tr('Preparo…','Preparing…'):state==='error'?tr('Riprova','Try again'):label}
 </button>
}
export {download}
