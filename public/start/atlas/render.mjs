import {smooth,speed} from './data.mjs';
import {textures} from './textures.mjs';
import {studioArrival} from './arrival.mjs';
import {outlines} from './borders.mjs';
import {bodies} from './bodies.mjs';

// Optical scales, pivots, compositing order and transitions from Atlante XIV.
const extent=[14800,5700,2270,918,358,136,51,19.9,7.8,3,1.14,.44,.17,.066,.025,.013];
const borders=outlines.map((rings,index)=>{
  if (!rings || index>7) return null;
  const path=new Path2D();
  for (const ring of rings) {
    path.moveTo(...ring[0]);
    for (const point of ring) path.lineTo(...point);
    path.closePath();
  }
  const shade=new Path2D(path);
  shade.rect(-34000,-34000,68000,68000);
  return {path,shade};
});

export function renderer(host,invalidate) {
  const assets=textures(invalidate);
  const world=host.querySelector('.flight-world'), canvas=world.querySelector('canvas.view');
  const cover=host.querySelector('.flight-cover');
  const base=canvas.getContext('2d',{alpha:false});
  const arrival=studioArrival(world,assets,invalidate);
  const outlines=document.createElement('canvas'), pen=outlines.getContext('2d');
  outlines.hidden=true;outlines.className='geo';world.append(outlines);
  const frost=host.querySelector('.flight-frost'), mist=host.querySelector('.flight-mist'), blur=frost.getContext('2d');
  let gradient,blurWidth,blurHeight,fit=1,axis,ambient,lastFit=1;
  const small=new Map(), live=new Set(), stack=[];
  let size=0,lastTime=-1,lastBorder=-1,lastScale=0,inside=false;
  async function ready() {
    await assets.ready();
    // A tiny second composite supplies the gradient blur behind the label.
    for (const [prefix,count] of [['g',23],['e',16],['p',9],['flare',1]]) {
      for (let i=0;i<count;i++) {
        const name=count===1?prefix:prefix+i, src=assets.mini(name);
        const tile=document.createElement('canvas');
        tile.width=tile.height=112;
        const ctx=tile.getContext('2d');
        ctx.imageSmoothingQuality='medium';
        if (src.texture) ctx.drawImage(src.texture,src.x,src.y,src.width,src.width,0,0,112,112);
        else ctx.drawImage(src,0,0,112,112);
        small.set(name,tile);
      }
    }
  }
  function resize(px,w,h) {
    // Keep borders, motion and the small frosted strip on the same crop.
    // The square camera spans the longer side, even on a portrait screen.
    const side=Math.max(w,h);
    frost.width=Math.max(16,Math.round(56*w/side));
    frost.height=Math.max(6,Math.round(18*h/side));
    blurWidth=frost.width*side/w;
    blurHeight=frost.height*side/(h*.32);
    gradient=blur.createLinearGradient(0,0,0,frost.height);
    for (const [stop,alpha] of [[0,0],[.44,.32],[.77,.81],[1,1]]) gradient.addColorStop(stop,'rgba(0,0,0,'+alpha+')');
    // The two waving figures occupy the middle 80% horizontally and 55%
    // vertically. Ease the final shot out just enough to include them both.
    fit=Math.min(1,1.2*w/side,1.76*h/side);
    axis=w<h?'vertical':'horizontal';
    lastFit=-1;
    if (size===px) return;
    size=px;lastBorder=-1;
    canvas.width=canvas.height=outlines.width=outlines.height=size;
    base.imageSmoothingEnabled=true;
  }
  function drawBlur() {
    frost.hidden=false;mist.hidden=true;
    const {width,height}=frost;
    blur.globalCompositeOperation='source-over';blur.globalAlpha=1;
    blur.clearRect(0,0,width,height);
    for(const {key,scale,opacity,x,y,light} of stack) {
      const top=height-height/.64+blurHeight*(y-scale*.5);
      if(scale*blurHeight<.6 || top>=height || top+scale*blurHeight<0) continue;
      blur.globalAlpha=opacity;blur.globalCompositeOperation=light?'lighter':'source-over';
      blur.drawImage(small.get(key),width*.5+blurWidth*(x-scale*.5),top,scale*blurWidth,scale*blurHeight);
    }
    blur.globalAlpha=1;blur.globalCompositeOperation='destination-in';blur.fillStyle=gradient;
    blur.fillRect(0,0,width,height);
  }
  function paint(src,scale=1,opacity=1,x=0,y=0,light=false) {
    // The poster already contains the first camera crop of g0. Keep that
    // detail on large screens while its full-resolution layer is decoding.
    if (src===assets.mini('g0') && cover.naturalWidth) {
      src=cover;
      scale/=2**(2/3);
    }
    const side=scale*size, left=(.5+x)*size-side*.5, top=(.5+y)*size-side*.5;
    base.globalAlpha=Math.min(1,opacity);
    base.globalCompositeOperation=light?'lighter':'source-over';
    if (src.texture) base.drawImage(src.texture,src.x,src.y,src.width,src.width,left,top,side,side);
    else base.drawImage(src,left,top,side,side);
  }
  function removeUnused(current) {
    for (const layer of live) if (!current?.has(layer)) {layer.remove();live.delete(layer);}
  }
  function composite(useCanvas) {
    const active=new Set();
    for(const {source,scale,opacity,z,x,y,light} of stack) {
      if (useCanvas) {paint(source,scale,opacity,x,y,light);continue;}
      if (!live.has(source)) {
        source.className='pane mm-true-colour'+(light?' light':'');
        source.style.zIndex=z;
        world.insertBefore(source,outlines);live.add(source);
      }
      source.style.opacity=opacity>=.999?'1':opacity.toFixed(5);
      source.style.transform='translate3d('+x*100+'%,'+y*100+'%,0) scale('+scale+')';
      active.add(source);
    }
    canvas.hidden=!useCanvas;
    removeUnused(active);
  }
  function drawBorders({q,log,km}) {
    const index=Math.round(q), region=borders[index], opacity=1-smooth(.071,.451,Math.abs(q-index));
    outlines.hidden=!region || opacity<.003;
    if (outlines.hidden) return;
    const resolution=Math.ceil(log*6), zoom=Math.exp(resolution/6);
    outlines.style.transform='scale('+zoom/km+')';
    outlines.style.opacity=opacity;
    if(index===lastBorder && resolution===lastScale) return;
    lastBorder=index;lastScale=resolution;
    const scale=size/zoom;
    pen.resetTransform();pen.clearRect(0,0,size,size);
    pen.setTransform(scale,0,0,scale,size*.5-scale*.003743,size*.5-scale*.003974);
    pen.globalAlpha=.328;pen.fillStyle='#02060d';pen.fill(region.shade,'evenodd');
    pen.lineJoin=pen.lineCap='round';pen.strokeStyle='#f6fbff';
    const width=Math.max(1.05,size*.00154)/(scale*1.081);
    pen.globalAlpha=.17;pen.lineWidth=width*3.2;pen.stroke(region.path);
    pen.globalAlpha=.94;pen.lineWidth=width;pen.stroke(region.path);
  }
  function landscape(camera,fast) {
    const {time,km}=camera, solar=507000/km, pos=time*speed/Math.LN2*1.5;
    const galaxy=Math.min(21,Math.floor(pos)), fraction=pos-galaxy;
    let earth=0, useCanvas=false;
    while(earth<15 && extent[earth+1]*.764>=km) earth++;
    const next=[], needed=[];
    stack.length=0;
    function add(key,scale,opacity,z,x=0,y=0,light=false) {
      if(scale*size<.45 || opacity<.0005) return;
      let source;
      if(key[0]==='e' || key[0]==='g') {
        needed.push(key);
        source=assets.get(key);
        if (!source) useCanvas=true;
      }
      stack.push({key,source:source||assets.mini(key),scale,opacity,z,x,y,light});
    }
    if (km>8850) {
      const scale=2**(fraction*2/3);
      add('g'+galaxy,scale*2**(2/3),1,galaxy+1);
      add('g'+(galaxy+1),scale,smooth(0,.96,fraction),galaxy+2);
      for(let j=galaxy+1;j<=Math.min(galaxy+3,22);j++) next.push('g'+j);
      if (solar>.0007 && solar<7.5)
        add('flare',solar*2,smooth(.0007,.045,solar)*(1-smooth(3.2,7.5,solar)),26,-.295*solar,-.106*solar,true);
      for(const [i,body] of bodies.entries()) {
        const [cx,cy,radius]=body.center, x=solar*cx, y=-solar*cy, diameter=body.extent*solar*radius;
        if(Math.max(Math.abs(x),Math.abs(y))<.5+diameter*.5) add('p'+i,diameter,1,i+27,x,y);
      }
    }
    if(km<3200000) {
      for(let i=earth;i<=Math.min(15,earth+3);i++) {
        const scale=extent[i]/km;
        if (km<1750000 && (i===earth || scale>=.18)) add('e'+i,scale,i===earth?1:smooth(.18,.5,scale),42+i);
        if(i===earth || scale>.033) next.push('e'+i);
      }
    }
    assets.watch([...new Set(needed.concat(next))],fast);
    composite(useCanvas);
    drawBorders(camera);
    drawBlur();
  }
  function frameArrival(time) {
    const scale=1-(1-fit)*smooth(30.9,32,time);
    if (scale===lastFit) return;
    lastFit=scale;
    if (scale===1) {
      if (ambient) ambient.hidden=true;
      delete world.dataset.edge;
      world.style.removeProperty('--arrival-scale');
      world.style.removeProperty('--feather');
      return;
    }
    // Fill only the extreme edges with soft light sampled from the studio.
    // The original video, its fallback and the paused view share the same fit.
    if (!ambient) {
      ambient=document.createElement('canvas');
      ambient.className='flight-ambient';ambient.setAttribute('aria-hidden','true');
      ambient.width=ambient.height=28;
      ambient.getContext('2d').drawImage(assets.mini('still'),0,0,28,28);
      world.before(ambient);
    }
    ambient.hidden=false;world.dataset.edge=axis;
    world.style.setProperty('--arrival-scale',String(scale));
    world.style.setProperty('--feather',Math.min(12,65*(1-scale))+'%');
  }
  function draw(camera,phase,mode,dragging) {
    const {time}=camera;
    frameArrival(time);
    const fast=(dragging || mode==='move') && Math.abs(time-lastTime)>.027;
    lastTime=time;
    if (time>=29.9) {
      if(!inside) {
        inside=true;frost.hidden=true;mist.hidden=false;outlines.hidden=true;
        removeUnused();assets.watch([],false);
      }
      canvas.hidden=arrival.update(time,mode,dragging,phase,paint);
      return;
    }
    if (inside) {arrival.reset();inside=false;}
    if(time>=26 && mode==='play') arrival.prepare();
    landscape(camera,fast);
  }
  function dispose() {
    frameArrival(0);ambient?.remove();
    arrival.dispose();assets.dispose();removeUnused();
    outlines.remove();small.clear();canvas.width=canvas.height=0;
    frost.hidden=true;mist.hidden=false;
  }
  return {draw,resize,ready,dispose,sleep:arrival.sleep,wake:arrival.wake,get looping(){return arrival.looping;}};
}
