import { en } from './ui'
const labels={
"Manuale del marchio":"Brand book","Carta intestata":"Letterhead","Manifesto":"Poster","Biglietto da visita":"Business card","Busta":"Envelope","Campioni colore":"Colour samples","Cartellino":"Tag","Adesivo":"Sticker","Shopper":"Tote bag","Cappellino":"Cap","Tazza":"Mug","Marchio":"Logo","Coordinato cartaceo":"Stationery","Collezione completa":"Full collection","Pezzo precedente":"Previous item","Pezzo successivo":"Next item","Chiudi dettaglio":"Close detail","Ferma la sequenza":"Pause sequence","Torna al marchio":"Back to logo","Avvia la sequenza":"Start sequence","Portatile":"Laptop","Confronta wireframe e grafica":"Compare wireframe and design","Grafica finale":"Final design","Rame":"Copper","Argento":"Silver","Salvia":"Sage","Cobalto":"Cobalt","Limone":"Lemon"
}
export const tx=it=>en?(labels[it]||it):it

import { useLayoutEffect, useState, createContext, useContext } from "react";
export const clamp = (n, l = 0, h = 1) => Math.min(h, Math.max(l, n)), loop = (n, count) => (n % count + count) % count;
export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export const Kit = createContext({});
export const useKit = () => useContext(Kit);
export const themes = [
 {name:en?"Chalk":"Gesso",ink:"#faf8f4",hi:"#fffbf6",mid:"#848482",paper:"#f7f6f2"},
 {name:en?"Silver":"Argento",ink:"#c2c7d0",hi:"#fbfdff",mid:"#686e79",paper:"#e7ebea"},
 {name:en?"Graphite":"Grafite",ink:"#747477",hi:"#ececee",mid:"#424244",paper:"#d7d7da"},
 {name:en?"Peach":"Pesca",ink:"#ffb291",hi:"#fff4dc",mid:"#bf4a1b",paper:"#ffeadb"},
 {name:"Memento",ink:"#ff7950",hi:"#ffe3c3",mid:"#b3401a",paper:"#f4ecdf"},
 {name:en?"Copper":"Rame",ink:"#cc4923",hi:"#ffdfc5",mid:"#782607",paper:"#ffe4d5"},
 {name:en?"Ice":"Ghiaccio",ink:"#b4dbff",hi:"#efffff",mid:"#3b79a3",paper:"#e5f4ff"},
 {name:en?"Azure":"Azzurro",ink:"#638dff",hi:"#e0f6ff",mid:"#2343be",paper:"#eceefa"},
 {name:en?"Cobalt":"Cobalto",ink:"#325ad6",hi:"#cadaff",mid:"#0c2054",paper:"#e7ebfc"}
];
export const items = ["T-shirt", "Shopper", "Cappellino", "Tazza"];
export function I({ id, cls = "" }) {
  return <svg aria-hidden="true" className={"i " + cls} viewBox="0 0 24 24"><use href={"#lu-s-" + id} /></svg>;
}
export function Mark({ cls = "", fill = "currentColor" }) {
  const {logo}=useKit()
  if(logo)return <img className={'mark client '+cls} src={logo} alt=""/>
  return <svg viewBox="0 0 121 142"  aria-hidden="true" className={"mark " + cls}><use href="#lu-s-mmt" fill={fill} /></svg>;
}
export function Word({ cls = "" }) {
  const {logo}=useKit()
  if(logo)return <span className={'word client '+cls} aria-hidden="true"/>
  return <svg viewBox="0 0 1418 57"  aria-hidden="true" className={"word " + cls}><use href="#lu-s-word" fill="currentColor" /></svg>;
}
export function B({ id, label, cls = "", children, active, on, ...rest }) {
  return <button type="button" className={"btn " + cls} aria-label={tx(label)} title={tx(label)} aria-pressed={active} onClick={on} {...rest}>{children || <I id={id} />}</button>;
}
export function useSize(ref) {
  const [s, set] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    // Measure before the first paint. Waiting for the first observer entry
    // briefly displayed a zero-size shop and a landscape merch composition.
    const el=ref.current;
    const measure=({width:w,height:h})=>set(prev=>Math.abs(prev.w-w)<.5&&Math.abs(prev.h-h)<.5?prev:{w,h});
    measure(el.getBoundingClientRect());
    const obs = new ResizeObserver(([e]) => measure(e.contentRect));
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return s;
}
export function local(e, r = e.currentTarget) {
  const b = r.getBoundingClientRect();
  return [clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)];
}
export function burst(el, n = 20, color = "var(--ink)", x = 50, y = 50) {
  if (!el || reduced.matches) return;
  for (let i = 0; i < n; i++) {
    let s = document.createElement("i");
    s.className = "spark";
    let d = Math.random() ** 0.65 * (el.offsetWidth * 0.52 + 20), a = Math.random() * 6.283;
    s.style.cssText = `top:${y}%;left:${x}%;background:${i % 4 ? color : "#fff"};width:${Math.random() * 5 + 2}px`;
    el.appendChild(s);
    const k = s.animate([{ transform: "rotate(45deg) scale(0)", opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0, transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${a * 125}deg) scale(.3)` }], { duration: 500 + Math.random() * 720, delay: Math.random() * 70, easing: "cubic-bezier(.08,.58,.2,1)", fill: "forwards" });
    k.onfinish = () => s.remove();
  }
}
export function Cue({ className = "" }) {
  return <span className={"cue " + className}><I id="tap" /></span>;
}
export function moveLight(e) {
  if (e.pointerType === "touch" || reduced.matches) return;
  const [x, y] = local(e);
  const s = e.currentTarget.style;
  s.setProperty("--tiltX", ((0.5 - y) * 12).toFixed(2) + "deg");
  s.setProperty("--tiltY", ((x - 0.5) * 16).toFixed(2) + "deg");
  s.setProperty("--shine", x * 115 - 10 + "%");
  s.setProperty("--rise", y * 100 + "%");
}
export function homeLight(e) {
  for (const k of ["--tiltX", "--tiltY", "--shine", "--rise"]) e.currentTarget.style.removeProperty(k);
}
