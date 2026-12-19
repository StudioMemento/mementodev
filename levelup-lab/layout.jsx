import {handheld,horizontal,grip} from './mobile'
import {tr,en} from "./ui";
// Le viste finita e wireframe hanno la stessa geometria. Le dimensioni sono quelle di un viewport simulato, in pixel CSS.
import { useEffect, useState, useRef, useCallback, memo } from "react";
import { useKit, Word, B, Mark, I, items, local, tx, clamp, loop, reduced, useSize } from "./common";
import { Product, Motif } from "./art";
const prices=[49,29,34,19]
const stories=[
 tr('Cotone pesante, taglio ampio e stampa sul retro.','Heavy cotton, relaxed fit and a print on the back.'),
 tr('Tela robusta e manici lunghi da portare a spalla.','Sturdy canvas with long shoulder straps.'),
 tr('Visiera curva e chiusura regolabile sul retro.','Curved brim with an adjustable back strap.'),
 tr('Ceramica nera con finitura lucida.','Black ceramic with a gloss finish.')
]
const sizes = [[320, 700], [390, 844], [768, 1024], [1280, 800], [1600, 920], [2560, 1080], [2880, 1200]];
const devices = [["mobile", "Smartphone"], ["tablet", "Tablet"], ["laptop", "Portatile"], ["web", "Desktop"], ["wide", "Ultrawide"]];
const layouts = [["wire", "Wireframe"], ["split", "Confronta wireframe e grafica"], ["pic", "Grafica finale"]];
function heightAt(w) {
  const i = sizes.findIndex(([k]) => k >= w);
  if (i <= 0) return 700;
  const [w0, h0] = sizes[i - 1], [w1, h1] = sizes[i];
  return Math.round(h0 + (h1 - h0) * (w - w0) / (w1 - w0));
}
const Store = memo(function Store2({ wire = false, id, setId, night, setNight,open,quantity }) {
  const { theme } = useKit();
  const pick = (v) => {
    setId(v);
  };
  return <div className={"shop" + (wire ? " bones" : "") + (night ? " night" : "")}>
 <div className="storebar"><Mark /><Word /><button className="basket" aria-label={tr("Carrello","Bag")} tabIndex={wire?-1:0} onClick={()=>open('bag')}><I id="bag"/>{quantity>0&&<b>{quantity}</b>}</button><button className="sun" onClick={() => {
    setNight(!night);
  }} aria-label={night ? tr("Tema chiaro","Light mode") : tr("Tema scuro","Dark mode")} aria-pressed={night} tabIndex={wire ? -1 : 0}><i /></button></div>
 <div className="campaign">
 <div className="season"><small>MEMENTO &nbsp; / &nbsp; DROP 0{theme+1}</small><b>{tx(items[id])}</b>
 <p>{stories[id]}</p><button tabIndex={wire?-1:0} className="store-cta" onClick={()=>open('detail')}>{tr('Scopri','View item')} &nbsp; · &nbsp; {prices[id]} € <I id="ar"/></button></div>
 <div className="horizon">{!wire && <Motif />}</div>
 <button className="primary" aria-label={tr("Dettagli prodotto","Product details")} tabIndex={wire ? -1 : 0} onClick={() => open('detail')}>
 {wire ? <i className="placeholder" /> : <Product key={id} id={id} />}
 </button>
 <button className="rightArrow" aria-label={tr("Prodotto successivo","Next product")} tabIndex={wire ? -1 : 0} onClick={() => pick(loop(id + 1, 4))}><I id="r" /></button>
 </div>
 <div className="collection">{items.map((name, i) => <button key={i} className={i === id ? "current" : ""} aria-label={tr("Mostra ","Show ") + tx(name)} aria-pressed={i === id} tabIndex={wire ? -1 : 0} onClick={() => {pick(i);open("detail")}}>
 {wire ? <i className="placeholder" /> : <Product id={i} />}<span className="itemCode"><b>{wire?"00":tx(name)}</b><I id={id === i ? "ok" : "ar"} /></span>
 </button>)}</div>
 </div>;
});
export function Layout() {
  const { active } = useKit(), board = useRef(null), view = useRef(null), frame = useRef(), drag = useRef(null), resize = useRef(null);
  const { w, h } = useSize(board), [width, setWidth] = useState(innerWidth <= 680 ? 390 : 1600), [split, setSplit] = useState(50), [id, setId] = useState(0), [night, setNight] = useState(false), [touch, setTouch] = useState(false);
  const height = heightAt(width), small = w < 560;
  const shape = (p) => {
    const H2 = heightAt(p);
    const cap = small ? w : Math.min(w, h * 0.55 + (p - 320) / 2560 * w * 0.95 + 35);
    return Math.min(w, cap, h * p / H2);
  };
  let W = Math.max(1, shape(width)), H = W * height / width;
  const [dialog,openPanel]=useState(''),[bag,update]=useState([]),[size,choose]=useState('M')
  const modal=useRef(null)
  const open=useCallback(mode=>{stop();openPanel(mode);modal.current.show()},[])
  useEffect(()=>{
   if(!dialog)return
   const el=modal.current
   const fn=e=>{if(e.key==='Escape'&&el.open)el.close()}
   document.addEventListener('keydown',fn)
   return()=>document.removeEventListener('keydown',fn)
  },[dialog])
  const quantity=bag.reduce((sum,c)=>sum+c.count,0)
  const props = { id, setId, night, setNight,open,quantity };
  const changeQuantity=(i,delta)=>update(rows=>rows.map((r,j)=>i===j?{...r,count:r.count+delta}:r).filter(r=>r.count>0))
  function add(){
    const variant=id===0?size:''
    const found=bag.findIndex(row=>row.id===id&&row.variant===variant)
    if(found<0)update([...bag,{id,variant,count:1}])
    else changeQuantity(found,1)
    openPanel('bag')
  }
  const summary=bag.map(c=>[c.count+' ×',tx(items[c.id]),c.variant].filter(Boolean).join(' ')).join(', ')

  const stop = () => {
    cancelAnimationFrame(frame.current);
    frame.current = null;
  };
  // Width reflows the simulated store. Coalesce raw events to one update per frame.
  const queue = (setter,value) => {
    stop()
    frame.current=requestAnimationFrame(()=>{frame.current=null;setter(value)})
  }
  const tween = (from, to, change, duration = 440) => {
    stop();
    if (reduced.matches) return change(to);
    const start = performance.now();
    const tick = (t) => {
      const n = clamp((t - start) / duration);
      change(Math.round(from + (to - from) * (n * n * (3 - 2 * n))));
      if (n < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  useEffect(() => {
    if (!active) {
      stop();
      return;
    }
    return stop;
  }, [active]);
  function preset(i) {
    tween(width, sizes[i + 1][0], setWidth);
  }
  function compare(i) {
    tween(split, [100, 50, 0][i], setSplit, 340);
  }
  function sizing(side) {
    return {
      onPointerDown: (e) => {
        if (e.button || !e.isPrimary) return;
        stop();
        setTouch(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        resize.current = { x: e.clientX,y:e.clientY,id:e.pointerId, o: width, side };
      },
      onPointerMove: (e) => {
        const a = resize.current;
        if (!horizontal(a,e) || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const delta = (e.clientX - a.x) * a.side;
        if (Math.abs(delta) > 2) a.moved = true;
        const dest = a.o + delta * (small ? 5.5 : 3.32) * Math.max(1, 1e3 / w);
        queue(setWidth,Math.round(clamp(dest, 320, 2880)));
      },
      onLostPointerCapture: (e) => {
        setTouch(false);
        resize.current = null;
      },
      onPointerUp: (e) => {
        const a = resize.current;
        if (a && !a.moved) {
          const dest = side > 0 ? sizes.find((t) => t[0] > width) : [...sizes].reverse().find((t) => t[0] < width);
          if (dest) tween(width, dest[0], setWidth);
        }
        resize.current = null;
        setTouch(false);
      },
      onKeyDown: (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) {
          e.preventDefault();
          stop();
          setWidth(clamp(width + d * side * (e.shiftKey ? 160 : 32), 320, 2880));
        }
      }
    };
  }
  const sideStart = (e) => {
    if (e.button || !e.isPrimary) return;
    stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX,y:e.clientY,id:e.pointerId, start: split };
  };
  const sideMove = (e) => {
    const a = drag.current;
    if (!horizontal(a,e) || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (Math.abs(e.clientX - a.x) > 3) a.moved = true;
    if (a.moved) queue(setSplit,clamp(a.start + 100 * (e.clientX - a.x) / W, 0, 100));
  };
  function sideEnd(e) {
    const a = drag.current;
    drag.current = null;
    if (!a) return;
    if (a.axis==="y")return;
    if(a.moved){stop();const pos=clamp(a.start+100*(e.clientX-a.x)/W,0,100);setSplit(pos<3?0:pos>97?100:pos);return}
    if (!a.moved) compare(split < 50 ? 0 : 2);
    else if (split < 3 || split > 97) setSplit(split < 3 ? 0 : 100);
  }
  const activeSize = [565, 999, 1440, 1980, 3e3].findIndex((x) => width < x);
  return <div className={"layout fill" + (touch ? " resizing" : "")}>
 <div className="board" ref={board}>
 <div className="device" style={{ width: W, height: H, "--split": split + "%", "--unit": W / width }} ref={view}>
 <div className="measure" onPointerDown={(e) => {
    if (e.button || !e.isPrimary) return;
    stop();
    setTouch(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX,y:e.clientY,id:e.pointerId, from: width };
  }} onPointerMove={(e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !horizontal(drag.current,e)) return;
    setWidth(Math.round(clamp(drag.current.from + (e.clientX - drag.current.x) * 3200 / Math.min(880, w), 320, 2880)));
  }} onLostPointerCapture={() => {
    drag.current = null;
    setTouch(false);
  }}><span>{width} × {height}</span></div>
 <dialog ref={modal} className="lu-shop-dialog" aria-label={tr('Anteprima shop','Store preview')} onClose={()=>openPanel('')} onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
  {dialog&&[false,true].map(wire=><div key={String(wire)} className={'detail-layer'+(wire?' detail-wire':'')} inert={wire} aria-hidden={wire||undefined}
    onClick={e=>{if(e.target===e.currentTarget)modal.current.close()}}>
  <article className={wire?"lu-ghost":""}>
   <div className="shop-signature"><Word /></div>
   {dialog==='detail'&&<>
    <div className="lu-detail">{!wire&&<Product id={id}/>}</div>
    <h3>{tx(items[id])} · {prices[id]} €</h3><p>{stories[id]}</p>
    {id===0&&<div className="lu-sizes" aria-label={tr('Taglia','Size')}>{['XS','S','M','L','XL'].map(s=><button type="button" key={s} onClick={()=>choose(s)} aria-pressed={s===size}>{s}</button>)}</div>}
    <button className="lu-buy" onClick={add}>{tr('Aggiungi al carrello','Add to bag')} <I id="bag"/></button>
   </>}
   {dialog==='bag'&&<>
    <h3>{tr('Carrello','Bag')} · {quantity}</h3>
    {bag.map((c,i)=><div className="lu-row" key={c.id+c.variant}>
     <span>{tx(items[c.id])} {c.variant}</span>
     <div className="lu-quantity" role="group" aria-label={(tx(items[c.id])+' '+c.variant).trim()}>
     <button aria-label={tr('Riduci quantità','Decrease quantity')} onClick={()=>changeQuantity(i,-1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8H14"/></svg></button>
     <span aria-live={wire?undefined:"polite"} aria-atomic="true">{c.count}</span>
     <button aria-label={tr('Aumenta quantità','Increase quantity')} onClick={()=>changeQuantity(i,1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8H14M8 2V14"/></svg></button></div></div>)}
    <p>{quantity?tr('Totale','Total')+' · '+bag.reduce((sum,c)=>sum+prices[c.id]*c.count,0)+' €':tr('Il carrello è vuoto.','Your bag is empty.')}</p>
    {quantity>0&&<a className="lu-buy" href="#memento-percorso" onClick={e=>{
      modal.current.close()
      const event=new CustomEvent('levelup:brief',{cancelable:true,detail:summary})
      if(!document.dispatchEvent(event))e.preventDefault()
    }}>{tr('Parliamo del mio shop','Discuss my shop')} <I id="r"/></a>}
    <button className="lu-more" onClick={()=>modal.current.close()}>{tr('Torna alla collezione','Back to collection')}</button>
   </>}
  </article>
  </div>)}
  <B cls="shop-dismiss" id="x" label={tr('Chiudi','Close')} on={()=>modal.current.close()}/>
 </dialog>
 <div className="clips" inert={!!dialog}>
 <div className="sizer" style={{ width, height, transform: `scale(${W / width})` }}>
 <Store {...props} />
 <div className="before" aria-hidden="true"><Store wire {...props} /></div>
 </div>
 </div>
 {[-1, 1].map((s) => <button key={s} className={"resize " + (s < 0 ? "left" : "right")} aria-label={s < 0 ? tr("Ridimensiona da sinistra","Resize from left") : tr("Ridimensiona da destra","Resize from right")} role="slider" aria-valuenow={width} aria-valuemin={320} aria-valuemax={2880} aria-valuetext={width + " pixel"} {...sizing(s)}><i /></button>)}
 <div className="splitrail" style={{ opacity: split <= 0 || split >= 100 ? 0 : 1, pointerEvents: split <= 0 || split >= 100 ? "none" : "auto" }}>
 <button
    aria-label={tr("Trascina per rivelare la grafica","Drag to reveal the design")}
    tabIndex={split > 0 && split < 100 ? 0 : -1}
    className="splitdrag"
    role="slider"
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(split)}
    aria-valuetext={Math.round(100 - split) + tr("% grafica finita","% finished design")}
    onPointerDown={sideStart}
    onPointerMove={sideMove}
    onPointerUp={sideEnd}
    onPointerCancel={() => drag.current = null}
    onKeyDown={(e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        stop();
        setSplit(clamp(split + (e.key === "ArrowLeft" ? -4 : 4), 0, 100));
      }
      if (e.key === "Home") compare(2);
      if (e.key === "End") compare(0);
      if (e.key === "Enter" || e.key === " ") compare(split < 50 ? 0 : 2);
    }}
  >
 <span><I id="handle" /></span></button>
 </div>
 </div>
 </div>
 <div className="workbar">
 <div className="controlset" role="group" aria-label={tr("Stato del progetto","Design stage")}>{layouts.map(([icon, name], i) => <B key={i} id={icon} label={name} on={() => compare(i)} active={i === (split === 100 ? 0 : split === 0 ? 2 : 1)} />)}</div>
 <div className="controlset" role="group" aria-label={tr("Larghezza dello schermo","Screen width")}>{devices.map(([icon, name], i) => <B key={i} id={icon} label={name} on={() => preset(i)} active={i === activeSize} />)}</div>
 </div>
 </div>;
}
