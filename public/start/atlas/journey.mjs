import {camera,clamp,duration,names,smooth,stops} from './data.mjs';
import {isEnglish} from '../../js/lang.mjs';

export function mountJourney(host) {
  const find=s=>host.querySelector(s), visual=find('.flight-visual');
  const cover=find('.flight-cover'), label=find('.flight-label'), marker=find('.flight-here');
  const track=find('.flight-track'), input=track.querySelector('input');
  const ticks=[...track.querySelectorAll('.flight-tick')];
  const nearest=t=>stops.reduce((best,value,i)=>Math.abs(t-value)<Math.abs(t-stops[best])?i:best,0);
  let passed=-1,hot=-1;
  function highlight(index) {
    if(hot===index)return;
    ticks[hot]?.classList.remove('hot');
    hot=index;
    ticks[hot]?.classList.add('hot');
  }
  track.addEventListener('pointerleave',()=>highlight(-1));
  const prev=find('.flight-prev'), transport=find('.flight-transport'), next=find('.flight-next');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const saveData=navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');
  const local=(it,en)=>isEnglish?en:it;
  const last=stops.length-1;
  let scene, loading=false, ready=false, error=false, visible=false, near=false;
  let mode='pause', move, drag, time=0, start=0, from=0, frame=0, wasVisible=false;
  let auto=true, autoTimer=0, releaseTimer=0, current=-1, position=-1;
  let pendingPlay=false;
  const active=()=>visible && !document.hidden;
  function refreshButtons() {
    const playing=mode==='play' || pendingPlay;
    transport.toggleAttribute('data-playing',playing);
    const txt=error ? local('Riprova','Try again') :
      playing ? local('Pausa','Pause') :
      time>=duration ? local('Rivedi il viaggio','Replay journey') : local('Riproduci il viaggio','Play journey');
    if(transport.getAttribute('aria-label')!==txt) transport.setAttribute('aria-label',txt);
    prev.disabled=error || time<.001;
    next.disabled=error || time>=duration-.001;
    input.disabled=error;
  }
  function showControls(cam) {
    if (time===position) return;
    position=time;
    const index=Math.round(cam.q);
    input.value=String(Math.round(time*1000));
    const step=Math.floor(cam.q+.000001);
    if(step!==passed) {
      passed=step;
      ticks.forEach((tick,i)=>tick.classList.toggle('done',i<=step));
    }
    track.style.setProperty('--pos',(100*time/duration).toFixed(4)+'%');
    marker.style.opacity=1-smooth(28,29.52,time);
    if (current!==index) {
      const animate=current!==-1 && !drag && !reduce.matches;
      const title=names[index][isEnglish?1:0];
      current=index;
      label.textContent=title;
      label.dataset.len=title.length>=17?'long':title.length>=14?'wide':'short';
      input.setAttribute('aria-valuetext',title);
      if (animate) {
        label.getAnimations?.().forEach(a=>a.cancel());
        label.animate?.([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],
          {duration:195,easing:'cubic-bezier(.15,.55,.3,1)'});
      }
    }
    refreshButtons();
  }
  function schedule() {
    if (!frame && ready && active()) frame=requestAnimationFrame(paint);
  }
  function paint(now) {
    frame=0;
    if (!ready || !active()) return;
    const elapsed=Math.max(0,(now-start)/1000);
    if (mode==='play') {
      time=Math.min(duration,from+elapsed);
      if (time>=duration) settle(time);
    } else if (mode==='move') {
      const fraction=clamp(elapsed/move.length);
      time=from+(move.to-from)*smooth(0,1,fraction);
      if (fraction>=1) settle(move.to);
    }
    const cam=camera(time);
    showControls(cam);
    scene.draw(cam,mode==='wave' ? Math.max(0,now-start)/4000%1 : 0,mode,!!drag?.moved);
    cover.hidden=true;
    if (mode==='play'||mode==='move'||(mode==='wave'&&!scene.looping)) schedule();
  }
  function setMode(value) {
    mode=value;move=null;start=performance.now();from=time;
    refreshButtons();schedule();
  }
  function settle(t) {
    time=clamp(t,0,duration);
    setMode(time===duration && !reduce.matches?'wave':'pause');
  }
  function manual() {
    clearTimeout(autoTimer);auto=false;
    if (!ready && !loading && !error) load();
  }
  function seek(t,instant=false) {
    manual();pendingPlay=false;
    const to=clamp(t,0,duration);
    if (instant || !ready || reduce.matches || Math.abs(to-time)<.04) {
      settle(to);showControls(camera(time));return;
    }
    setMode('move');
    move={to,length:clamp(.19+.26*Math.abs(to-time),.285,1.38)};
  }
  function advance(direction) {
    const q=camera(move?.to??time).q;
    const stop=direction===1?Math.floor(q+.012)+1:Math.ceil(q-.012)-1;
    seek(stops[clamp(stop,0,last)]);
  }
  function play() {
    manual();
    if (error) {load();return;}
    if (!ready) {pendingPlay=true;refreshButtons();return;}
    scene.wake();
    if (time>=duration-.0001) time=0;
    setMode('play');
  }
  function toggle() {
    if (pendingPlay || mode==='play' || mode==='move') {
      manual();pendingPlay=false;setMode('pause');
    } else play();
  }
  function resize() {
    position=-1;
    if (!error) showControls(camera(time));
    const {width:w,height:h}=visual.getBoundingClientRect();
    if (!w || !h) return;
    const pixels=Math.max(w,h)*clamp(devicePixelRatio||1,1.38,3);
    scene?.resize(clamp(Math.ceil(pixels/16)*16,512,1536),w,h);
    schedule();
  }
  function visibility() {
    const shown=active();
    clearTimeout(autoTimer);
    if (!shown) {
      if (wasVisible && mode==='move') settle(move.to);
      cancelAnimationFrame(frame);frame=0;wasVisible=false;
      scene?.sleep();return;
    }
    if (!wasVisible) {from=time;start=performance.now();}
    wasVisible=true;schedule();
    if (auto && ready && !reduce.matches && !saveData) autoTimer=setTimeout(()=>{
      if (active() && auto && !error && !host.contains(document.activeElement)) play();
    },1200);
  }
  function release() {
    if (!scene || !ready || near || active()) return;
    // Keep the chosen time and let the next entry rehydrate that same frame.
    scene.dispose();scene=null;ready=false;
    cover.hidden=false;
  }
  async function load() {
    if (ready || loading) return;
    loading=true;error=false;
    host.setAttribute('aria-busy','true');
    position=-1;resize();refreshButtons();
    try {
      const {renderer}=await import('./render.mjs');
      scene=renderer(host,schedule);
      resize();
      await scene.ready();
      ready=true;
      if(pendingPlay) {pendingPlay=false;play();}
      if(!near) releaseTimer=setTimeout(release,30000);
      visibility();
    } catch {
      scene?.dispose();scene=null;ready=false;error=true;pendingPlay=false;
      clearTimeout(autoTimer);
      current=-1;label.textContent=local('Ricarica il viaggio','Reload the journey');
      refreshButtons();
    } finally {loading=false;host.setAttribute('aria-busy','false');}
  }
  prev.onclick=()=>advance(-1);
  next.onclick=()=>advance(1);
  transport.onclick=toggle;
  // Match the LevelUP range. The 11px thumb travels continuously, with
  // a half-thumb inset. Taps select a stop and drags scrub the whole path.
  const at=(evt,rect)=>duration*clamp((evt.clientX-rect.left-5.5)/Math.max(1,rect.width-11));
  function bindPointer(area,onTrack) {
    area.addEventListener('pointerdown',evt=>{
      if (drag || evt.button!==0 || !evt.isPrimary || error) return;
      manual();
      drag={id:evt.pointerId,area,x:evt.clientX,y:evt.clientY,origin:time,mode,moved:false,
        rect:track.getBoundingClientRect(),width:Math.max(180,area.clientWidth)};
      pendingPlay=false;setMode('pause');
      area.setPointerCapture?.(evt.pointerId);
      if (onTrack) {
        evt.preventDefault();
        if (evt.pointerType==='mouse') input.focus({preventScroll:true});
        highlight(-1);
      }
    });
    area.addEventListener('pointermove',evt=>{
      if (!drag || drag.area!==area || drag.id!==evt.pointerId) {
        if (onTrack && !drag && evt.pointerType==='mouse') highlight(nearest(at(evt,track.getBoundingClientRect())));
        return;
      }
      const dx=evt.clientX-drag.x, dy=evt.clientY-drag.y;
      if (!drag.moved && Math.hypot(dx,dy)<(onTrack?2:6)) return;
      if (!drag.moved) {
        // A finger can always scroll the page vertically over the photograph.
        if (evt.pointerType==='touch' && Math.abs(dy)>Math.abs(dx)) {
          drag.scrolling=true;return;
        }
        if (drag.scrolling) return;
        drag.vertical=Math.abs(dy)>Math.abs(dx);
      }
      drag.moved=true;
      const delta=drag.vertical?dy:dx;
      time=onTrack?at(evt,drag.rect):clamp(drag.origin+delta*9.4/drag.width,0,duration);
      if (!ready) showControls(camera(time));
      schedule();
    });
    function end(evt) {
      if (!drag || drag.area!==area || drag.id!==evt.pointerId) return;
      const last=drag;drag=null;
      if (area.hasPointerCapture?.(evt.pointerId)) area.releasePointerCapture(evt.pointerId);
      if (evt.type!=='pointerup' || last.scrolling) {
        if (!last.moved && last.mode==='play') setMode('play');else settle(time);
      } else if (onTrack) {
        const raw=at(evt,last.rect), mark=stops[nearest(raw)];
        const close=Math.abs(raw-mark)*Math.max(1,last.rect.width-11)/duration < 3.8;
        seek(!last.moved || close ? mark : raw,true);
      } else if (last.moved) settle(time);
      else if (last.mode!=='play' && last.mode!=='move') play();
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture']) area.addEventListener(type,end);
  }
  bindPointer(track,true);bindPointer(visual,false);
  input.addEventListener('input',()=>{if(!drag) seek(+input.value/1000,true);});
  host.addEventListener('keydown',evt=>{
    if (evt.altKey || evt.metaKey || evt.ctrlKey || error) return;
    if (['Enter',' '].includes(evt.key) && evt.target.closest('button')) return;
    if(evt.key==='Home') seek(0,true);
    else if(evt.key==='End') seek(duration,true);
    else if(['ArrowRight','ArrowDown','PageDown'].includes(evt.key)) advance(1);
    else if(['ArrowLeft','ArrowUp','PageUp'].includes(evt.key)) advance(-1);
    else if(['Enter',' '].includes(evt.key)) toggle();
    else return;
    evt.preventDefault();evt.stopPropagation();
  });
  // Only steer by wheel over the rail itself, never hijack scrolling on the scene.
  let wheelAt=-500;
  track.addEventListener('wheel',evt=>{
    if (document.activeElement!==input || evt.ctrlKey || evt.metaKey || !evt.deltaY || error) return;
    if ((time<=0 && evt.deltaY<0) || (time>=duration && evt.deltaY>0)) return;
    evt.preventDefault();
    const now=performance.now();
    if (now-wheelAt>=400) {wheelAt=now;advance(Math.sign(evt.deltaY));}
  },{passive:false});
  new ResizeObserver(resize).observe(visual);
  new IntersectionObserver(([entry])=>{
    near=entry.isIntersecting;clearTimeout(releaseTimer);
    if (near && !error && (!saveData || !auto)) load();
    else if (!near) releaseTimer=setTimeout(release,30000);
  },{rootMargin:'310px 0px'}).observe(visual);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.45;
    if (visible && !error && (!saveData || !auto)) load();
    visibility();
  },{threshold:[0,.45]}).observe(visual);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pageshow',visibility);
  reduce.addEventListener('change',()=>{if (reduce.matches) {auto=false;pendingPlay=false;clearTimeout(autoTimer);setMode('pause');}});
  resize();refreshButtons();
}
