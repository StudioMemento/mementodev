// Canvas measures the visible strokes as well as the advance (which includes side bearings).
const pen = document.createElement('canvas').getContext('2d');
export function measureInk(text, size, weight, family, tracking=0, rendering='auto') {
  if (!pen) return null;
  pen.font = weight+' '+size+'px '+family;
  if ('textRendering' in pen) pen.textRendering = rendering;
  const hasTracking = 'letterSpacing' in pen;
  if(hasTracking)pen.letterSpacing = tracking+'px';
  const m=pen.measureText(text);
  const extra=hasTracking ? 0 : Math.max(0,[...text].length-1)*tracking;
  const left=m.actualBoundingBoxLeft??0, right=(m.actualBoundingBoxRight??m.width)+extra;
  return {left,right,width:left+right,advance:m.width+extra};
}

export function fitInk(line,width) {
  const text=line.textContent.trim();
  if(!pen || width<2 || !text)return;
  const css=getComputedStyle(line),weight=css.fontWeight,family=css.fontFamily;
  const tracking=parseFloat(css.getPropertyValue('--fit-tracking'))||0;
  const glyphs=[...text], target=width-1, range=document.createRange();
  range.selectNodeContents(line);
  function setType(size,spacing) {
    line.style.fontSize=size.toFixed(4)+'px';
    line.style.letterSpacing=spacing.toFixed(4)+'px';
    const first=measureInk(glyphs[0],size,weight,family,spacing);
    const last=measureInk(glyphs.at(-1),size,weight,family,spacing);
    // The DOM range uses the same font shaping and optical axis as the painted headline.
    const ink=range.getBoundingClientRect().width+first.left+last.right-last.advance;
    return {ink,left:first.left};
  }
  const nominal=measureInk(text,100,weight,family,100*tracking);
  let size=100*target/nominal.width;
  let result=setType(size,size*tracking);
  if(result.ink<=0)return;
  size*=target/result.ink;
  let spacing=size*tracking;
  result=setType(size,spacing);
  // Distribute the fractional-pixel remainder over the natural gaps between letters.
  if(glyphs.length>1 && Math.abs(target-result.ink)>.35) {
    spacing+=(target-result.ink)/(glyphs.length-1);
    result=setType(size,spacing);
  }
  line.style.textIndent=(result.left+.5).toFixed(3)+'px';
}

export function fitOnResize(containers,update) {
  const elements=Array.from(containers);
  const widths=new WeakMap();
  const size=el=>el.getBoundingClientRect().width;
  const refresh=()=>{for(const el of elements){const w=size(el);widths.set(el,w);update(el,w);}};
  if('ResizeObserver' in window){
    const pending = new Map();
    let frame = 0;
    const observer = new ResizeObserver(entries => {
      for (const {target} of entries) {
        const width = size(target);
        if (width !== widths.get(target)) pending.set(target, width);
      }
      if (!pending.size || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        for (const [element, width] of pending) {widths.set(element,width);update(element,width);}
        pending.clear();
      });
    });
    for(const el of elements)observer.observe(el);
  } else window.addEventListener('resize',refresh,{passive:true});
  document.fonts?.ready.then(refresh);
  document.fonts?.addEventListener('loadingdone',refresh);
  refresh();
}

