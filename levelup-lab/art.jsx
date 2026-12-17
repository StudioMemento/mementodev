// Le grafiche restano separate dal mockup neutro. Un solo motivo condiviso alimenta stampa, merchandising, web e manifesto.

import { Word, Mark, themes, useKit } from "./common";
export function ArtDefs() {
  const { theme, prefix } = useKit(), f = themes[theme];
  return <svg className="defs" aria-hidden="true"><defs>
 <linearGradient id={prefix+"-foil"} x1="0%" y1="0%" x2="95%" y2="100%">{[f.mid, f.hi, f.ink, f.hi, f.mid, f.ink, f.hi, f.ink, f.mid].map((k, i) => <stop key={i} stopColor={k} offset={[0, 0.13, 0.245, 0.37, 0.49, 0.59, 0.79, 0.87, 1][i]} />)}</linearGradient>
 <linearGradient id={prefix+"-relief"} x1="0%" y1="100%" x2="100%" y2="0%"><stop stopColor="#0d0a08" /><stop offset=".5" stopColor={f.mid} /><stop offset=".51" stopColor="#120e0c" /><stop offset="1" stopColor={f.ink} /></linearGradient>
 
 </defs></svg>;
}
// Build the eight ink plates from the two actual master symbols.
function symbol(id){
 const path=new Path2D()
 for(const n of document.querySelectorAll('#lu-s-'+id+' :is(path,polygon,rect)')){
  if(n.localName==='rect')path.rect(...['x','y','width','height'].map(k=>Number(n.getAttribute(k))))
  else path.addPath(new Path2D(n.localName==='path'?n.getAttribute('d'):'M'+n.getAttribute('points')+'Z'))
 }
 return path
}
export function bakeMotif(theme,{t},size=576){
 const el=document.createElement('canvas');el.width=el.height=size
 const c=el.getContext('2d'),mark=symbol('mmt'),type=symbol('word'),mini=size<200
 c.scale(size/1000,size/1000);c.fillStyle=c.strokeStyle='#fff'
 function glyph(x,y,w,alpha=1,line=0){
  c.save();c.translate(x,y);c.scale(w/120.68,w/120.68);c.translate(-109.84,-120.47);c.globalAlpha=alpha
  if(line){c.lineWidth=line*120.68/w;c.stroke(mark)}else c.fill(mark)
  c.restore()
 }
 function word(x,y,w){
  c.save();c.translate(x,y);c.scale(w/1417.7,w/1417.7);c.translate(-822.05,-141.75);c.fill(type,'evenodd');c.restore()
 }
 function contour(f,count=36){
  for(let i=0;i<count;i++){
   c.save();const q=i/(count-1)
   c.globalAlpha=.4+.6*q;c.lineWidth=mini?5:3.3;c.beginPath();f(q,i);c.stroke();c.restore()
  }
 }
 if(t===0){
  contour(q=>{c.translate(500,448);c.rotate(-1.22+q*2.15);c.ellipse(0,0,226+54*q,408+38*Math.sin(q*6.28),0,0,Math.PI*2)},mini?21:48)
  glyph(500,448,254)
 }else if(t===1){
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)glyph(172+218*i,118+j*216,142,1-.115*((j+4-i)%4))
 }else if(t===2){
  glyph(500,431,652)
 }else if(t===3){
  for(let i=0;i<48;i++){
   c.save();c.translate(500,444);c.rotate(Math.PI*i/24)
   c.transform(1,0,.17,1,0,0)
   c.fillRect(-8,215,i%4===0?19:10,132+72*(.5+.5*Math.cos(i*Math.PI/2)))
   c.restore()
  }
  glyph(500,444,225)
 }else if(t===4){
  c.save();c.translate(500,444)
  c.beginPath()
  for(let n=0;n<40;n++){const q=n*Math.PI/20,r=n%2?354:420;c.lineTo(Math.cos(q)*r,Math.sin(q)*r)}
  c.closePath();c.fill()
  c.globalCompositeOperation='destination-out'
  c.beginPath();c.arc(0,0,317,0,Math.PI*2);c.lineWidth=11;c.stroke()
  glyph(0,0,340);c.restore()
 }else if(t===5){
  c.save();c.translate(500,435);c.transform(1,0,-.41,1,0,0)
  for(let i=0;i<4;i++)c.fillRect(-324+i*177,-342,130,684)
  c.restore();c.save();c.globalCompositeOperation='destination-out'
  c.fillRect(0,280,1000,329);c.restore()
  glyph(497,445,229)
  for(let i=0;i<3;i++){c.fillRect(89-i*26,391+i*39,235+i*22,18);c.fillRect(684-i*26,391+i*39,235+i*22,18)}
 }else if(t===6){
  contour(q=>{
   for(let i=0;i<=100;i++){
    const u=i/100,x=59+882*u,y=161+q*566+Math.sin(7*u+3*q)*86+Math.cos(6*q-3*u)*58
    if(i===0)c.moveTo(x,y);else c.lineTo(x,y)
   }
  },mini?23:49)
  c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(500,437,189,0,7);c.fill();c.restore()
  glyph(500,437,203)
 }else{
  c.save();c.translate(500,465);c.rotate(-.16)
  for(let i=-2;i<3;i++){
   c.save();c.translate(0,i*158);c.scale(1,2.1)
   if(i===0){c.fillRect(-445,-33,890,66);c.globalCompositeOperation='destination-out'}
   word(0,0,818);c.restore()
  }
  c.restore()
 }
 if(!mini&&t!==7){word(500,951,705)}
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
export function Print({ d, cls = "" }) {
  const {logo}=useKit()
  return <span className={"screenprint " + cls}><Motif d={d} />{logo&&<Mark />}<i /><i /></span>;
}
export function Product({ id, cls = "", d }) {
  const { transparent,logo } = useKit();
  return <span className={`product product${id} ${cls}`}><span className="photo" /><span className="applied">{id === 2 ? (logo&&!transparent?<Mark/>:<Motif cls="cap-print"/>) : id === 3 ? <><Motif d={d} />{logo&&<Mark />}</> : <Print d={d} />}</span></span>;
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
