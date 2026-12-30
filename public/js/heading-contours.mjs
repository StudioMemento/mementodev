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

async function coverage(heading, box, dpr) {
  const lines = linesOf(heading);
  const w = Math.round(box.width*dpr), h = Math.round(box.height*dpr);
  if (!lines.length || !w || !h || Math.max(w,h)>4096 || w*h>1900000) return;
  const styles=lines.map(line=>getComputedStyle(line));
  const weight = styles[0].fontWeight;
  if (!['350','380'].includes(weight) || styles.some(css=>parseFloat(css.fontSize)<32 ||
      css.fontWeight!==weight || css.whiteSpace!=='nowrap')) return;
  // Keep the largest temporary surface below 8 MP. A phone at 3x already
  // has nine device pixels per CSS pixel, so a single reduction suffices.
  const factor = dpr<=1.5 && Math.max(w,h)<=2048 && w*h<=500000 ? 4 : 2;
  const src = document.createElement('canvas'), dst = document.createElement('canvas');
  src.width = factor*w; src.height = factor*h;
  dst.width = w; dst.height = h;
  try {
    const ink = src.getContext('2d'), out = dst.getContext('2d');
    if (!ink || !out || !('letterSpacing' in ink)) return;
    ink.scale(src.width/box.width,src.height/box.height);
    ink.font = face(weight);
    ink.fontKerning = 'normal';
    ink.textRendering = 'geometricPrecision';
    const range = document.createRange();
    for (const [i,line] of lines.entries()) {
      const css = styles[i], size = parseFloat(css.fontSize);
      const text = line.textContent.trim();
      range.selectNodeContents(line);
      const rect = range.getBoundingClientRect();
      ink.letterSpacing = (parseFloat(css.letterSpacing)||0)*128/size+'px';
      const advance = ink.measureText(text).width;
      // A fallback font or a different shaping engine must never change the layout.
      if (!advance || Math.abs(rect.width - advance*size/128)>Math.max(1,rect.width*.005)) return;
      // Inter's ascender and descender are 1984 and -494 on a 2048 unit em.
      const baseline = line.getBoundingClientRect().top + parseFloat(css.lineHeight)/2 + size*(1984-494)/4096;
      if (!Number.isFinite(baseline) || !rect.width) return;
      ink.save();
      ink.translate(rect.left-box.left,baseline-box.top);
      ink.scale(rect.width/advance,size/128);
      ink.fillText(text,0,0);
      ink.restore();
    }
    // Reduce in exact 2:1 steps, keeping partial coverage on curves and dots.
    // Downsampling a 4x surface in one bilinear pass skips twelve samples.
    let half=src;
    if (factor===4) {
      half=document.createElement('canvas');
      half.width=2*w;half.height=2*h;
      const down=half.getContext('2d');
      if (!down) return;
      down.imageSmoothingEnabled=true;
      down.imageSmoothingQuality='low';
      down.drawImage(src,0,0,2*w,2*h);
      src.width=0;
    }
    out.imageSmoothingEnabled=true;
    out.imageSmoothingQuality='low';
    out.drawImage(half,0,0,w,h);
    half.width=0;
    return await new Promise(resolve=>dst.toBlob(resolve));
  } finally {
    src.width = dst.width = 0;
  }
}

export function mountContours(root) {
  if (!('IntersectionObserver' in window && 'ResizeObserver' in window && CSS.supports('mask-image','none'))) return;
  const near = new Set(), states = new WeakMap();
  function clear(title) {
    const state=states.get(title);
    if (!state) return;
    clearTimeout(state.timer);
    states.delete(title);
    title.removeAttribute('data-contour');
    title.style.removeProperty('--contour');
    if (state.url) URL.revokeObjectURL(state.url);
  }
  async function paint(title,state) {
    try {
      const line=linesOf(title)[0];
      if (!line || !(await document.fonts.load(face(getComputedStyle(line).fontWeight))).length ||
          states.get(title)!==state) return;
      const blob = await coverage(title,title.getBoundingClientRect(),devicePixelRatio);
      if (!blob || states.get(title)!==state) return;
      const mask = new Image();
      state.url = mask.src = URL.createObjectURL(blob);
      await mask.decode();
      if (states.get(title)!==state) return;
      title.style.setProperty('--contour','url("'+state.url+'")');
      title.setAttribute('data-contour','');
    } catch {
      // Keep native clipped text when the browser cannot decode an alpha mask.
      if (states.get(title)===state) clear(title);
    }
  }
  function update(title) {
    if (!canPaint.matches) return clear(title);
    const {width,height}=title.getBoundingClientRect();
    const key=[width,height,devicePixelRatio,title.textContent].join('/');
    if (states.get(title)?.key===key) return;
    clear(title);
    if (!near.has(title) || !width || !height) return;
    const state={key};
    states.set(title,state);
    state.timer=setTimeout(()=>paint(title,state),100);
  }
  const visible=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting){near.add(target);update(target)}
      else near.delete(target);
    }
  },{rootMargin:'380px'});
  const resize=new ResizeObserver(entries=>entries.forEach(({target})=>update(target)));
  const titles=root.querySelectorAll('.mm-type[data-fit],#start .hero-title,#start .explore-link,.legal-page-head .mm-type,.mm-ready-line');
  for(const title of titles){visible.observe(title);resize.observe(title)}
  canPaint.addEventListener('change',()=>titles.forEach(update));
  // A move to another display can change DPR without changing the CSS box.
  let density=devicePixelRatio;
  window.addEventListener('resize',()=>{
    if (density===devicePixelRatio) return;
    density=devicePixelRatio;
    titles.forEach(update);
  },{passive:true});
}
