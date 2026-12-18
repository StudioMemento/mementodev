// Le grafiche restano separate dal mockup neutro. Un solo motivo condiviso alimenta stampa, merchandising, web e manifesto.

import { Word, Mark, themes, useKit } from "./common";
export function ArtDefs() {
  const { theme, prefix } = useKit(), f = themes[theme];
  return <svg className="defs" aria-hidden="true"><defs>
 <linearGradient id={prefix+"-foil"} x1="0%" y1="0%" x2="95%" y2="100%">{[f.mid, f.hi, f.ink, f.hi, f.mid, f.ink, f.hi, f.ink, f.mid].map((k, i) => <stop key={i} stopColor={k} offset={[0, 0.13, 0.245, 0.37, 0.49, 0.59, 0.79, 0.87, 1][i]} />)}</linearGradient>
 <linearGradient id={prefix+"-relief"} x1="0%" y1="100%" x2="100%" y2="0%"><stop stopColor="#0d0a08" /><stop offset=".5" stopColor={f.mid} /><stop offset=".51" stopColor="#120e0c" /><stop offset="1" stopColor={f.ink} /></linearGradient>
 
 </defs></svg>;
}
// Neutral plates have no embedded wordmark. The centre is sized for the
// uploaded artwork, so an elongated logotype gets a wider clear area.
export function bakeMotif({t},size=576,ratio=1){
 const el=document.createElement('canvas');el.width=el.height=size
 const c=el.getContext('2d'),mini=size<200
 c.scale(size/1000,size/1000);c.translate(500,500)
 c.fillStyle=c.strokeStyle='#fff'
 const tau=2*Math.PI
 function contour(f,count=36){
  for(let i=0;i<count;i++){
   c.save();const q=i/(count-1)
   c.globalAlpha=.46+.54*q;c.lineWidth=mini?9:4;c.beginPath();f(q,i);c.stroke();c.restore()
  }
 }
 if(t===0){
  contour(q=>{c.rotate(-1.22+q*2.15);c.ellipse(0,0,239+50*q,422+39*Math.sin(q*tau),0,0,tau)},mini?19:43)
 }else if(t===1){
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){
   const r=22+14*Math.cos((x-y)*.77)
   c.save();c.translate(x*102,y*102);c.rotate(Math.PI*.25)
   c.fillRect(-r,-r,r*2,r*2);c.restore()
  }
 }else if(t===2){
  for(let q=0;q<4;q++){
   c.rotate(Math.PI/2)
   for(let j=0;j<3;j++){
    const d=416-j*48
    c.lineWidth=19;c.beginPath();c.moveTo(d-214,d);c.lineTo(d,d);c.lineTo(d,d-214);c.stroke()
   }
  }
 }else if(t===3){
  for(let i=0;i<48;i++){
   c.save();c.rotate(tau*i/48);c.transform(1,0,.17,1,0,0)
   c.fillRect(-8,231,i%4===0?22:12,113+76*(1+Math.cos(i*Math.PI/2))*.75);c.restore()
  }
 }else if(t===4){
  c.beginPath()
  for(let n=0;n<48;n++){const q=tau*n/48,r=n%2?375:446;c.lineTo(Math.cos(q)*r,Math.sin(q)*r)}
  c.closePath();c.arc(0,0,315,0,tau,true);c.fill('evenodd')
  c.beginPath();c.arc(0,0,281,0,tau);c.lineWidth=12;c.stroke()
 }else if(t===5){
  for(const d of [-1,1]){
   c.save();c.translate(0,d*310);c.transform(1,0,-.52,1,0,0)
   for(let i=0;i<6;i++)c.fillRect(-355+i*124,-84,90,168)
   c.restore()
  }
 }else if(t===6){
  contour(q=>{
   for(let i=0;i<=100;i++){
    const u=i/100,x=-442+884*u,y=-300+q*595+Math.sin(7*u+3*q)*91+Math.cos(6*q-3*u)*58
    if(i===0)c.moveTo(x,y);else c.lineTo(x,y)
   }
  },mini?23:46)
 }else{
  contour(q=>{c.rotate(q*1.1);const a=219+122*q;c.roundRect(-a,-a,a*2,a*2,36)},mini?14:28)
 }
 const x=Math.min(306,Math.max(156,187*Math.sqrt(ratio))),y=Math.min(258,Math.max(125,194/Math.sqrt(ratio)))
 c.globalCompositeOperation='destination-out';c.globalAlpha=1
 c.beginPath();c.roundRect(-x,-y,x*2,y*2,Math.min(x,y)*.42);c.fill()
 return 'url('+el.toDataURL()+')'
}
export function makeGrain() {
  const e = document.createElement("canvas");
  e.width = e.height = 144;
  const c = e.getContext("2d"), rgba = c.createImageData(144, 144);
  for (let i = 0; i < rgba.data.length; i += 4) {
    const g = Math.random() * 255;
    rgba.data[i] = rgba.data[i + 1] = rgba.data[i + 2] = g;
    rgba.data[i + 3] = 255;
  }
  c.putImageData(rgba, 0, 0);
  return "url(" + e.toDataURL() + ")";
}
export function Motif({cls=''}) {
 return <span className={'motif static '+cls} aria-hidden="true"/>
}
export function Relief() {
  const {logo}=useKit()
  if(logo)return <img className="relief client" alt="" src={logo}/>
  return <svg className="relief"  viewBox="-4 -4 131 154" aria-hidden="true">{[5, 4, 3, 2, 1, 0].map((v) => <use key={v} href="#lu-s-mmt" x={v * 0.53} y={v} width="121" height="142" stroke={v ? "none" : "#ffffff98"} strokeWidth=".7" fill={v ? "url(#lu-relief)" : "url(#lu-foil)"} />)}</svg>;
}
export function Print({cls=''}) {
 return <span className={'screenprint '+cls}><Motif/><Mark/><i/><i/></span>
}
export function Product({id,cls=''}){
 return <span className={`product product${id} ${cls}`}><span className="photo"/><span className="applied">
  {id===2?<><Motif cls="cap-print"/><Mark/></>:id===3?<><Motif/><Mark/></>:<Print/>}
 </span></span>
}
const strip = <span className="braid"><i /><i /><i /><i /></span>;
export function Paper({ id }) {
  const { theme } = useKit();
  if (id === 0) return <span className="cover stock"><span className="rulings" /><span className="foilblock"><Relief /></span><Word /><span className="hair" /><i className="spine" /></span>;
  if (id === 1) return <span className="letter stock"><span className="station"><Mark /><Word /></span><span className="token">M•0{theme + 1}</span><span className="indent"><Mark /></span><span className="lines" /><span className="contact">mementostudio.it</span>{strip}</span>;
  if (id === 2) return <span className="bill stock"><Word /><Motif /><Mark /><b>0{theme + 1}</b><span className="crosses">+ &nbsp; + &nbsp; +</span></span>;
  if (id === 3) return <span className="card stock"><Mark fill="url(#lu-foil)" /><span className="cardData"><Word /><b>info@mementostudio.it</b><i>mementostudio.it</i></span></span>;
  if (id === 4) return <span className="env stock"><i /><b /><span className="stamp"><Mark /></span></span>;
  if (id === 5) return <span className="swatchPack">{[0, 1, 2, 3].map((v) => <span className={"swatch s" + v} key={v}><span>{["#101010", themes[theme].paper, themes[theme].mid, themes[theme].ink][v].toUpperCase()}</span><i /></span>)}</span>;
  if (id === 6) return <span className="label stock"><b /><Mark /><Word /><span className="code" /></span>;
  if (id === 7) return <span className="badge"><span className="sealring" /><Mark /></span>;
}
