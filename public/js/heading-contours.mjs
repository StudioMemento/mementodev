// Display type only. Keep the text, metrics and moving pigment in the DOM.
// Render the Inter outlines at a multiple of physical resolution. The alpha
// mask is independent of pointer movement and the colour of the lettering.
const face = weight => weight+' 128px "Inter Contour"';
const canPaint = matchMedia('screen and (forced-colors:none)');

function linesOf(heading) {
  if (heading.matches?.('.mm-ready-line')) return [heading];
  const phrase = heading.querySelector('.chapter-phrase');
  if (phrase) return phrase.firstElementChild.clientWidth ? [...phrase.children] : [phrase];
  return [...heading.querySelectorAll('.hero-line,.explore-line,.fit-line,.legal-line')].filter(el=>el.clientWidth > 1);
}

// On a low-density display an isolated diagonal step can jump straight
// from black to white. Reconstruct only pixels that cross an oblique edge.
// Straight stems, counters and the interior crystal retain their sharpness.
function reconstructEdges(ctx,w,h,dpr) {
  if (dpr>=2) return;
  const frame=ctx.getImageData(0,0,w,h), rgba=frame.data;
  const a=new Uint8Array(w*h);
  for (let i=0;i<a.length;i++) a[i]=rgba[4*i+3];
  const k=.125/Math.max(1,dpr);
  for (let i=w+1,end=w*(h-1)-1;i<end;i++) {
    const diff=a[i-1]+a[i+1]+a[i-w]+a[i+w]-4*a[i];
    if (!diff) continue;
    const dx=Math.abs(a[i-1]-a[i+1])+Math.abs(a[i-w-1]-a[i-w+1])+Math.abs(a[i+w-1]-a[i+w+1]);
    const dy=Math.abs(a[i-w]-a[i+w])+Math.abs(a[i-w-1]-a[i+w-1])+Math.abs(a[i-w+1]-a[i+w+1]);
    const slope=Math.min(1,dx/96,dy/96);
    rgba[4*i+3]=a[i]+diff*k*slope;
  }
  ctx.putImageData(frame,0,0);
}

async function coverage(heading, box, dpr) {
  const lines=linesOf(heading);
  const w=Math.round(box.width*dpr), h=Math.round(box.height*dpr);
  if (!lines.length || !w || !h || Math.max(w,h)>4096 || w*h>3200000) return;
  const styles=lines.map(line=>getComputedStyle(line));
  const weight=styles[0].fontWeight;
  if (!['350','380'].includes(weight) || styles.some(css=>parseFloat(css.fontSize)<32 ||
      css.fontWeight!==weight || css.whiteSpace!=='nowrap')) return;
  // Finer sampling helps small glyphs. Bound memory on oversized displays
  // by reusing a band whose height is an integer number of output pixels.
  const factor=dpr<=1.5 && w<=2048 && w*h<=500000 ? 4 : 2;
  const rows=Math.min(h,Math.floor(8000000/(factor*factor*w)));
  const src=document.createElement('canvas'), dst=document.createElement('canvas');
  const half=factor===4 ? document.createElement('canvas') : src;
  src.width=factor*w; src.height=factor*rows;
  if (half!==src) { half.width=2*w; half.height=2*rows; }
  dst.width=w; dst.height=h;
  try {
    const ink=src.getContext('2d'), out=dst.getContext('2d',{willReadFrequently:dpr<2});
    const down=half!==src ? half.getContext('2d') : null;
    if (!ink || !out || (half!==src && !down) || !('letterSpacing' in ink)) return;
    ink.font=face(weight);
    ink.fontKerning='normal';
    ink.textRendering='geometricPrecision';
    const range=document.createRange(), runs=[];
    for (const [i,line] of lines.entries()) {
      const css=styles[i], size=parseFloat(css.fontSize);
      const text=line.textContent.trim();
      range.selectNodeContents(line);
      const rect=range.getBoundingClientRect();
      const tracking=(parseFloat(css.letterSpacing)||0)*128/size+'px';
      ink.letterSpacing=tracking;
      const advance=ink.measureText(text).width;
      if (!advance || Math.abs(rect.width - advance*size/128)>Math.max(1,rect.width*.005)) return;
      const top=line.getBoundingClientRect().top-box.top;
      // Inter's ascender and descender are 1984 and -494 on a 2048 unit em.
      const baseline=top+parseFloat(css.lineHeight)/2+size*(1984-494)/4096;
      if (!Number.isFinite(baseline) || !rect.width) return;
      runs.push({text,tracking,baseline,x:rect.left-box.left,sx:rect.width/advance,sy:size/128,size});
    }
    // Two exact 2:1 passes preserve every sample. Every band shares the same
    // transform measured from the complete title, including at fractional DPR.
    for (let y=0;y<h;y+=rows) {
      const n=Math.min(rows,h-y);
      if (y) ink.clearRect(0,0,src.width,src.height);
      for (const run of runs) {
        if ((run.baseline+run.size*.4)*h/box.height<y || (run.baseline-run.size)*h/box.height>y+n) continue;
        ink.save();
        ink.translate(0,-factor*y);
        ink.scale(factor*w/box.width,factor*h/box.height);
        ink.translate(run.x,run.baseline);
        ink.scale(run.sx,run.sy);
        ink.letterSpacing=run.tracking;
        ink.fillText(run.text,0,0);
        ink.restore();
      }
      if (down) {
        down.globalCompositeOperation='copy';
        down.drawImage(src,0,0,2*w,2*rows);
      }
      out.drawImage(half,0,0,2*w,2*n,0,y,w,n);
    }
    reconstructEdges(out,w,h,dpr);
    return await new Promise(resolve=>dst.toBlob(resolve));
  } finally {
    src.width=half.width=dst.width=0;
  }
}

export function mountContours(root,pending=()=>true) {
  if (!('IntersectionObserver' in window && 'ResizeObserver' in window && CSS.supports('mask-image','none'))) return;
  const near = new Set(), states = new WeakMap(), opening=[];
  function clear(title) {
    const state=states.get(title);
    if (!state) return;
    clearTimeout(state.timer);
    states.delete(title);
    title.removeAttribute('data-contour');
    title.style.removeProperty('--contour');
    if (state.url) URL.revokeObjectURL(state.url);
  }
  async function paint(title,state,first) {
    let url;
    const previous=state.url;
    const current=()=>states.get(title)===state && (!first || pending());
    try {
      const line=linesOf(title)[0];
      if (!line || !current() || !(await document.fonts.load(face(getComputedStyle(line).fontWeight))).length ||
          !current()) return;
      const blob = await coverage(title,title.getBoundingClientRect(),devicePixelRatio);
      if (!blob || !current()) return;
      const mask = new Image();
      url=URL.createObjectURL(blob);
      mask.src=url;
      await mask.decode();
      if (!current()) return;
      // Commit the new source and clipping mode in one paint. Keep the
      // previous decoded mask live during a resize, including rapid turns.
      title.style.setProperty('--contour','url("'+url+'")');
      title.setAttribute('data-contour','');
      state.url=url;
      url=null;
      if(previous) URL.revokeObjectURL(previous);
    } catch {
      // The unmasked CSS text is also the decode/unsupported fallback.
    } finally {
      if (url) URL.revokeObjectURL(url);
      if (states.get(title)===state && previous && state.url===previous)
        clear(title);
    }
  }
  function update(title,first=false) {
    if (!canPaint.matches) return clear(title);
    const {width,height}=title.getBoundingClientRect();
    const key=[width,height,devicePixelRatio,title.textContent].join('/');
    const old=states.get(title);
    if (old?.key===key) return;
    if (!near.has(title) || !width || !height) return clear(title);
    if (old) clearTimeout(old.timer);
    const state={key,url:old?.url};
    states.set(title,state);
    if (first || !old) return paint(title,state,first);
    state.timer=setTimeout(()=>paint(title,state,false),80);
  }
  const visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting){near.add(target);update(target)}
      else near.delete(target);
    }
  },{rootMargin:'380px'});
  const resize=new ResizeObserver(entries=>entries.forEach(({target})=>update(target)));
  const titles=root.querySelectorAll('.mm-type[data-fit],#start .hero-title,#start .explore-link,.legal-page-head .mm-type,.mm-ready-line');
  for (const title of titles) {
    const b=title.getBoundingClientRect();
    if (b.width>1 && b.height>1 && b.bottom>0 && b.top<innerHeight && b.right>0 && b.left<innerWidth) {
      near.add(title);
      opening.push(update(title,true));
    }
    visible.observe(title);
    resize.observe(title);
  }
  const refresh=()=>titles.forEach(title=>update(title));
  canPaint.addEventListener('change',refresh);
  // A move to another display can change DPR without changing the CSS box.
  let density=devicePixelRatio;
  window.addEventListener('resize',()=>{
    if (density===devicePixelRatio) return;
    density=devicePixelRatio;
    refresh();
  },{passive:true});
  return Promise.all(opening);
}
