// Measure the same Inter face as the DOM. Canvas chooses different optical
// sizes in WebKit and Chromium and can include tracking in the last bearing.
const advances = new Map();
let probe;
document.fonts?.addEventListener('loadingdone', () => advances.clear());
document.fonts?.addEventListener('loadingerror', () => advances.clear());

function emWidth(text, weight, family) {
  const key = [weight,family,text].join('/');
  if (advances.has(key)) return advances.get(key);
  if (!probe) {
    probe = document.createElement('span');
    probe.setAttribute('aria-hidden','true');
    probe.style.cssText = 'position:fixed;inset:0 auto auto 0;width:max-content;height:0;overflow:hidden;visibility:hidden;pointer-events:none;white-space:pre;letter-spacing:0;font-size:128px;font-optical-sizing:none;font-kerning:normal;text-rendering:geometricPrecision;';
    document.body.append(probe);
  }
  probe.style.fontWeight = weight;
  probe.style.fontFamily = family;
  probe.textContent = text;
  const advance = probe.getBoundingClientRect().width / 128;
  if (advance > 0) advances.set(key,advance);
  return advance;
}

// Outer bearings in em for the bundled Inter at opsz 14. Use the complete
// advance as a conservative fallback for new letters and fallback fonts.
const caps = {
  A:[.031,.031],B:[.107,.072],C:[.069,.067],D:[.107,.069],E:[.107,.071],
  F:[.107,.077],G:[.069,.077],H:[.107,.107],I:[.107,.107],J:[.071,.095],
  K:[.107,.031],L:[.107,.059],M:[.107,.107],N:[.107,.107],O:[.069,.069],
  P:[.107,.067],Q:[.069,.069],R:[.107,.043],S:[.072,.072],T:[.059,.059],
  U:[.095,.095],V:[.031,.031],W:[.031,.031],X:[.031,.031],Y:[.031,.031],
  Z:[.072,.071],'3':[.074,.069]
};
const display = {
  A:[.026,.027],C:[.061,.057],E:[.092,.066],G:[.061,.065],I:[.092,.092],
  L:[.092,.050],N:[.092,.092],O:[.061,.061],P:[.092,.057],R:[.092,.033],
  T:[.050,.050],W:[.026,.027],Y:[.026,.026],e:[.053,.050],s:[.055,.052],
  u:[.081,.080],'?':[.041,.051]
};
export function measureInk(text,size,weight,family,tracking=0) {
  const advance=emWidth(text,weight,family)*size + [...text].length*tracking;
  const edges=Number(weight)<250 ? caps : display;
  const left=-(edges[text[0]]?.[0] || 0)*size;
  const right=advance-tracking-(edges[text.at(-1)]?.[1] || 0)*size;
  return {advance,left,right,width:left+right};
}

export function fitInk(line,width,maximum=width) {
  const text=line.textContent.trim();
  if (!text || width<2 || line.clientWidth<2) return;
  const css=getComputedStyle(line), tracking=parseFloat(css.getPropertyValue('--fit-tracking')) || 0;
  const ink=measureInk(text,1,css.fontWeight,css.fontFamily,tracking);
  if (!Number.isFinite(ink.width) || ink.width<.2) return;
  // Leave paint room on both edges even at fractional DPR and Safari page zoom.
  const pad=Math.max(2,width*.004), target=width-2*pad;
  let size=Math.min(maximum,width,target/ink.width);
  if (!(size>0)) return;
  line.style.letterSpacing=tracking+'em';
  line.style.textIndent='0px';
  line.style.fontSize=size.toFixed(3)+'px';
  const range=document.createRange();
  range.selectNodeContents(line);
  const actual=range.getBoundingClientRect().width;
  // Ranges can be empty in hidden headings. Never upscale on a partial or stale range.
  const painted=actual+(ink.width-ink.advance)*size;
  if (Number.isFinite(painted) && painted>target+.25) {
    size*=target/painted;
    line.style.fontSize=size.toFixed(3)+'px';
  }
  line.style.textIndent=(pad+ink.left*size).toFixed(3)+'px';
}

export function fitOnResize(containers,update) {
  const elements=Array.from(containers);
  const widths=new WeakMap();
  const size=el=>el.getBoundingClientRect().width;
  const refresh=()=>{for(const el of elements){const w=size(el);widths.set(el,w);update(el,w);}};
  if('ResizeObserver' in window){
    const pending = new Set();
    let frame = 0;
    const observer = new ResizeObserver(entries => {
      for (const {target} of entries) {
        const width = size(target);
        if (width !== widths.get(target)) pending.add(target);
      }
      if (!pending.size || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        for (const element of pending) {
          const width=size(element);
          if (width===widths.get(element)) continue;
          widths.set(element,width);
          update(element,width);
        }
        pending.clear();
      });
    });
    for(const el of elements)observer.observe(el);
  } else window.addEventListener('resize',refresh,{passive:true});
  document.fonts?.ready.then(refresh);
  document.fonts?.addEventListener('loadingdone',refresh);
  refresh();
}

