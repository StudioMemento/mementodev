// Le grafiche restano separate dal mockup neutro. Un solo motivo condiviso alimenta stampa, merchandising, web e manifesto.
import { useRef, useLayoutEffect } from "react";
import { Word, Mark, themes, useKit } from "./common";
const rnd = (n) => Math.round(n * 10) / 10;
const tau = Math.PI * 2;
export const seeds = [{ t: 0, x: 0.32, y: 0.68 }, { t: 1, x: 0.65, y: 0.66 }, { t: 2, x: 0.18, y: 0.63 }];
export function rosette({ x, y, t }, fine = false) {
  const n = fine ? 44 : 32, step = fine ? 156 : 108;
  let parts = [];
  if(t===3){
    // Trace the three strokes of the studio mark with a fan of offset lines.
    const strokes=[
      [[0,120],[120,0],[120,21],[0,141]],
      [[0,113],[0,0],[57,57],[46,68],[14,36],[14,99]],
      [[120,28],[120,141],[63,84],[74,73],[106,105],[106,42]]
    ]
    for(let i=0;i<18;i++){
      const q=i/17,r=.53+.15*q,ox=56+7*(1-q),oy=56-7*(1-q)
      for(const path of strokes)parts.push(path.map(([u,v],j)=>(j?'L':'M')+rnd(ox+r*(u-60))+' '+rnd(oy+r*(v-70.5))).join('')+'Z')
    }
    return parts.join('')
  }
  if(t===4){
    for(let i=0;i<36;i++)for(let j=0;j<3;j++){
      const theta=i/36*tau+j*.024
      const point=(r,t)=>rnd(56+r*Math.cos(t))+' '+rnd(56+r*Math.sin(t))
      parts.push('M'+point(20,theta)+'L'+point(33,theta+.21)+'L'+point(i%3?43:51,theta+.41))
    }
    return parts.join('')
  }
  for (let j = 0; j < n; j++) {
    const q = j / (n - 1), angle = tau * x * 0.28 + q * (t === 0 ? 0.85 + y * 1.5 : t === 1 ? 0.7 + x * 0.8 : 1.75 - y * 0.5);
    const c = Math.cos(angle), s = Math.sin(angle);
    let path = "";
    for (let i = 0; i < step; i++) {
      const a = tau * i / step;
      const radius = t === 0 ? 36 + Math.sin(3 * a + q * 2.7) * (5.2 + x * 9.5) + Math.cos(a * 6 + y * 5) * 1.6 : t === 1 ? 35 + Math.cos(a * (4 + Math.round(y * 5)) + q * 1.8) * (6 + 9 * x) + 2 * Math.cos(a * 2) : 38 + Math.sin(a * 2 + q * 1.6) * 10 + Math.cos(5 * a + q) * 2;
      let A = radius * Math.cos(a), D = radius * Math.sin(a);
      if (t === 0) {
        A *= 0.77 + q * 0.26;
        D *= 1 - y * 0.51 + q * 0.22;
      } else if (t === 1) {
        A *= 0.72 + 0.29 * q;
        D *= 0.72 + 0.29 * q;
      } else {
        A *= 0.86 + q * 0.18;
        D *= 0.36 + 0.56 * x + q * 0.27;
      }
      path += (i ? "L" : "M") + rnd(56 + A * c - D * s) + " " + rnd(56 + A * s + D * c);
    }
    parts.push(path + "Z");
  }
  return parts.join("");
}
export function ArtDefs() {
  const { theme, prefix } = useKit(), f = themes[theme];
  return <svg className="defs" aria-hidden="true"><defs>
 <linearGradient id={prefix+"-foil"} x1="0%" y1="0%" x2="95%" y2="100%">{[f.mid, f.hi, f.ink, f.hi, f.mid, f.ink, f.hi, f.ink, f.mid].map((k, i) => <stop key={i} stopColor={k} offset={[0, 0.13, 0.245, 0.37, 0.49, 0.59, 0.79, 0.87, 1][i]} />)}</linearGradient>
 <linearGradient id={prefix+"-relief"} x1="0%" y1="100%" x2="100%" y2="0%"><stop stopColor="#0d0a08" /><stop offset=".5" stopColor={f.mid} /><stop offset=".51" stopColor="#120e0c" /><stop offset="1" stopColor={f.ink} /></linearGradient>
 
 </defs></svg>;
}
function lineArt(el, d, color) {
  const c = el.getContext("2d"), n = el.width / 112;
  c.setTransform(n, 0, 0, n, 0, 0);
  c.clearRect(0, 0, 112, 112);
  c.strokeStyle = color;
  c.lineWidth = 0.42;
  c.lineJoin = "round";
  c.stroke(new Path2D(d));
}
export function bakeMotif(theme, design, size=672) {
  const el = document.createElement("canvas");
  el.width = el.height = size;
  if(design.t>=5){
    const c=el.getContext('2d')
    c.scale(size/1000,size/1000);c.fillStyle='#fff'
    function text(s,x,y,fs,weight=800){
      c.font=weight+' '+fs+'px Inter, Arial, sans-serif'
      c.fillText(s,x,y,930)
    }
    const tag=design.t-4
    const mark=new Path2D('M0 121V0L55 55 44 66 14 36V107ZM0 142V120L121 0V22ZM121 29V142L64 85 75 74 107 106V43Z')
    function glyph(x,y,w,alpha=1,angle=0){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(w/121,w/121);c.translate(-60.5,-71);c.globalAlpha=alpha;c.fill(mark);c.restore()
    }
    c.strokeStyle='#fff'
    if(tag===1){
      // A sequence of foreshortened contours, with a precise foil monogram.
      for(let i=0;i<56;i++){
       let t=i/55
       c.save();c.translate(500,484);c.rotate(-.97+t*1.72)
       c.lineWidth=2.8+1.6*Math.cos(t*6.28);c.globalAlpha=.46+.53*t
       c.beginPath();c.ellipse(0,0,250+30*Math.sin(t*6.28),428+35*Math.cos(t*6.28),0,0,Math.PI*2);c.stroke();c.restore()
      }
      glyph(500,477,278)
    }else if(tag===2){
      for(let i=0;i<114;i++){
       const a=Math.PI*2*i/114,r=300+75*Math.sin(a*3+1),len=50+38*Math.cos(4*a)
       c.lineWidth=7.5;c.beginPath();c.moveTo(500+r*Math.cos(a),478+r*Math.sin(a))
       c.lineTo(500+(r+len)*Math.cos(a),478+(r+len)*Math.sin(a));c.stroke()
      }
      c.save();c.translate(500,464);c.rotate(-.43);c.textAlign='center'
      text('MEMENTO',0,48,153,850);c.restore()
      text('02',834,100,98,440)
    }else{
      for(let i=0;i<4;i++)for(let j=0;j<4;j++)glyph(173+i*218,153+j*218,145,1-.14*((j+4-i)%4),(i+j)%2?Math.PI/2:0)
    }
    text('M E M E N T O   ®',43,964,34,550)
    text('STUDIO   /   0'+tag,728,964,34,550)
  }else lineArt(el, rosette(design || seeds[theme], true), "#fff");
  return "url(" + el.toDataURL() + ")";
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
export function Motif({ cls = "", d }) {
  const ref = useRef(null);
  const { colors } = useKit();
  useLayoutEffect(() => {
    if (d && ref.current) lineArt(ref.current, d, colors.ink);
  }, [d, colors]);
  return d ? <canvas className={"motif " + cls} aria-hidden="true" ref={ref} width="790" height="790" /> : <span className={"motif static " + cls} aria-hidden="true" />;
}
export function Relief() {
  const {logo}=useKit()
  if(logo)return <img className="relief client" alt="" src={logo}/>
  return <svg className="relief"  viewBox="-4 -4 131 154" aria-hidden="true">{[5, 4, 3, 2, 1, 0].map((v) => <use key={v} href="#lu-s-mmt" x={v * 0.53} y={v} width="121" height="142" stroke={v ? "none" : "#ffffff98"} strokeWidth=".7" fill={v ? "url(#lu-relief)" : "url(#lu-foil)"} />)}</svg>;
}
export function Print({ d, cls = "" }) {
  const {motif,logo}=useKit()
  return <span className={"screenprint " + cls}><Motif d={d} />{(motif>=3||logo)&&<Mark />}{motif>=3&&<Word />}<i /><i /></span>;
}
export function Product({ id, cls = "", d }) {
  const { prefix } = useKit();
  return <span className={`product product${id} ${cls}`}><span className="photo" /><span className="applied">{id === 2 ? <Mark fill={"url(#"+prefix+"-foil)"} /> : id === 3 ? <><Motif d={d} /><Mark /><Word /></> : <Print d={d} />}</span></span>;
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
