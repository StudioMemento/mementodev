import {tr} from "./ui";
// Coordinate percentuali [centro X, centro Y, larghezza, angolo, ordine] per le quattro fasi. Le due serie coprono le composizioni orizzontale e verticale.
import { useEffect, useRef, useState } from "react";
import { useKit, B, Mark,  I, tx, moveLight, homeLight, burst, Cue, reduced, loop, items, useSize } from "./common";
import { Product, Paper } from "./art";
const names = ["Manuale del marchio", "Carta intestata", "Manifesto", "Biglietto da visita", "Busta", "Campioni colore", "Cartellino", "Adesivo", ...items];
const ratios = [0.86, 0.71, 0.72, 1.77, 1.84, 0.46, 0.54, 1, 1, 1, 1, 1];
const phases = ["Marchio", "Coordinato cartaceo", "Merchandising", "Collezione completa"];
const group = [
  [[50, 50, 36, -5, 9], [42, 47, 26, -18, 1], [59, 51, 27, 13, 2]],
  [[46, 48, 29, -5, 5], [74, 42, 30, 8, 1], [23, 40, 26, -12, 2], [60, 78, 25, 6, 6], [24, 80, 28, 5, 7], [86, 69, 9, 15, 7], [6, 70, 7, -13, 4], [45, 83, 8, -11, 8]],
  [null, null, null, null, null, null, [45, 78, 8, 11, 7], null, [33, 50, 54, -7, 4], [67, 40, 46, 10, 1], [81, 75, 24, 7, 5], [57, 76, 21, -4, 6]],
  [[18, 45, 20, -7, 4], [31, 34, 22, 6, 1], [12, 33, 19, -13, 2], [31, 75, 19, 7, 7], [14, 78, 21, -3, 6], [36, 56, 6, 8, 4], [62, 84, 5.6, -14, 7], [51, 89, 6, 10, 6], [59, 44, 47, -5, 3], [84, 37, 35, 8, 2], [87, 78, 20, 5, 5], [72, 78, 17, -4, 6]]
];
const portrait = [
  [[50, 49, 66, -6, 9], [37, 44, 52, -19, 1], [61, 49, 53, 14, 2]],
  [[50, 52, 54, -6, 5], [68, 32, 49, 9, 1], [30, 30, 42, -11, 2], [62, 77, 43, 9, 7], [28, 71, 43, -5, 6], [80, 55, 14, 18, 7], [19, 48, 13, -13, 5], [34, 83, 15, -9, 8]],
  [null, null, null, null, null, null, [55, 58, 14, 14, 7], null, [39, 34, 72, -8, 4], [67, 58, 68, 8, 1], [28, 73, 43, 5, 6], [69, 82, 33, -7, 7]],
  [[46, 32, 41, -7, 5], [70, 22, 36, 6, 1], [24, 22, 33, -9, 2], [61, 42, 32, 8, 7], [26, 41, 38, -3, 6], [82, 31, 11, 16, 6], [12, 57, 9, -14, 8], [42, 8, 10, 8, 6], [34, 68, 60, -6, 4], [71, 64, 56, 9, 2], [75, 85, 32, 4, 7], [52, 86, 26, -5, 8]]
];
export function Brand() {
  const { active } = useKit(), [phase, setPhase] = useState(3), [index, setIndex] = useState(-1), [playing, setPlaying] = useState(false);
  const stage = useRef(null), hand = useRef(null), anim = useRef([]), block = useRef(0);
  const { w, h } = useSize(stage), narrow = h > w;
  const spread = (narrow ? portrait : group)[phase], present = names.map((a, i) => i).filter((i) => spread[i]);
  const stop = () => {
    anim.current.forEach(clearTimeout);
    anim.current = [];
    setPlaying(false);
  };
  function go(p) {
    stop();
    setIndex(-1);
    setPhase(p);
  }
  function run() {
    stop();
    setIndex(-1);
    if (reduced.matches) {
      go(phase === 3 ? 0 : phase + 1);
      return;
    }
    let p = phase === 3 ? 0 : phase;
    setPlaying(true);
    setPhase(p);
    if (!p) burst(stage.current, 46);
    let t = phase === 3 ? 1050 : 140;
    for (let n = p + 1; n <= 3; n++) {
      anim.current.push(setTimeout(() => {
        setPhase(n);
        if (n === 3) {
          setPlaying(false);
        }
      }, t));
      t += 2500;
    }
  }
  useEffect(() => {
    if (!active) stop();
    return () => {
      anim.current.forEach(clearTimeout);
    };
  }, [active]);
  function select(i) {
    if (performance.now() < block.current) return;
    if (!phase) return run();
    stop();
    setIndex(index === i ? -1 : i);
  }
  function step(dir) {
    if (index >= 0) {
      setIndex(present[loop(present.indexOf(index) + dir, present.length)]);
    } else go(loop(phase + dir, 4));
  }
  useEffect(() => {
    if (!active) return;
    const fn = (e) => {
      if (!stage.current?.closest(".identity")?.contains(e.target)) return;
      if (e.key === "Escape") {
        stop();
        setIndex(-1);
      }
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [active, index, phase, narrow]);
  const pan = {
    onPointerDown: (e) => {
      if (e.button || !e.isPrimary) return;
      hand.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    },
    onPointerMove: (e) => {
      const a = hand.current;
      if (!a || e.pointerId !== a.id) return;
      const dx = e.clientX - a.x;
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - a.y) * 1.5) {
        a.swipe = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    },
    onPointerUp: (e) => {
      const a = hand.current;
      hand.current = null;
      if (!a || a.id !== e.pointerId || !a.swipe) return;
      block.current = performance.now() + 240;
      const dx = e.clientX - a.x;
      if (Math.abs(dx) > 32) step(dx > 0 ? -1 : 1);
    },
    onPointerCancel: () => hand.current = null
  };
  const nextStep = () => {
    if (index >= 0) {
      setIndex(-1);
    } else if (playing) stop();
    else if (phase === 3) go(0);
    else run();
  };
  return <div className={"identity fill p" + phase + (index >= 0 ? " inspected" : "") + (playing ? " playing" : "")}>
 <div className="halo" /><div className="desk fill" {...pan} onClick={(e) => {
    if (e.target.closest("button") || performance.now() < block.current) return;
    if (index >= 0) setIndex(-1);
    else if (!phase) run();
    else stop();
  }}>
 <div ref={stage} className="spread">
 {names.map((title, i) => {
    const show = !!spread[i], focus = index === i, dim = index >= 0 && !focus;
    let [x, y, size, rot, z] = spread[i] || [50, 50, 12, 0, 0];
    if (focus) {
      size = Math.min(narrow ? 88 : 69, (h / w || 1) * 89 * ratios[i]);
      x = 50;
      y = 50;
      rot = 0;
      z = 22;
    }
    const base = (narrow ? [70, 72, 72, 82, 82, 32, 55, 66, 79, 71, 62, 55] : [39, 33, 32, 42, 38, 19, 21, 24, 55, 48, 36, 32])[i];
    if (focus && i === 5) {
      x = narrow ? 62 : 56;
      size = narrow ? 30 : 21;
    }
    const cls = `thing thing${i}${!show ? " hidden" : ""}${focus ? " focused" : ""}${dim ? " faded" : ""}${i > 7 ? " clothing" : ""}`;
    return <button
      className={cls}
      key={i}
      style={{ "--w": base + "%", "--x": x - 50 + "cqw", "--y": y - 50 + "cqh", "--zoom": size / base, "--r": rot + "deg", "--z": z, "--delay": (focus || index >= 0 || !show ? 0 : i * 57 % 220) + "ms", aspectRatio: ratios[i] }}
      onPointerMove={moveLight}
      onPointerLeave={homeLight}
      onClick={() => select(i)}
      aria-label={!phase ? tr("Apri il coordinato Memento","Open the Memento collection") : focus ? tr("Chiudi anteprima","Close preview") : tr("Ingrandisci ","Enlarge ") + tx(title)}
      aria-hidden={!show || dim || !phase && i !== 0}
      disabled={!show || dim || !phase && i !== 0}
    >
   <span className="tilter">{i < 8 ? <Paper id={i} /> : <Product id={i - 8} />}</span>
   {!i && !phase && !playing && <Cue />}
  </button>;
  })}
 </div>
 {index >= 0 && <><B cls="round side prev" id="l" label="Pezzo precedente" on={() => step(-1)} /><B cls="round side after" id="r" label="Pezzo successivo" on={() => step(1)} /></>}
 </div>
 <div className="workbar">
 <div className="steps" role="group" aria-label={tr("Fasi dell’identità","Brand development")}>{phases.map((s, i) => <B key={i} active={phase === i} label={s} on={() => go(i)}>{!i ? <Mark /> : <I id={["", "papers", "tee", "stack"][i]} />}</B>)}</div>
 <B cls={"round run" + (phase === 0 ? " ready" : "")} label={index >= 0 ? "Chiudi dettaglio" : playing ? "Ferma la sequenza" : phase === 3 ? "Torna al marchio" : "Avvia la sequenza"} id={index >= 0 ? "x" : playing ? "pause" : phase === 3 ? "again" : "play"} on={nextStep} />
 </div></div>;
}
