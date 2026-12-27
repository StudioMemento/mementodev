import {clamp,speed} from './data.mjs';
import {url} from './media.mjs';

// The last 2.1 seconds turn the orthophoto into the view inside the studio.
// While scrubbing or waiting for the two videos, use the matching baked views.
export function studioArrival(world,assets,invalidate) {
  let dive, wave, playing = false, looping = false, lastSeek = -1;
  function shot(name) {
    const v=document.createElement('video');
    v.className='shot mm-true-colour '+name;
    v.muted=v.defaultMuted=v.playsInline=v.disablePictureInPicture=v.disableRemotePlayback=true;
    v.loop=name==='wave';
    v.preload='auto';
    v.style.opacity='0';
    v.setAttribute('aria-hidden','true');
    v.oncanplay=v.onseeked=v.onerror=v.onplaying=v.onloadeddata=invalidate;
    v.src=url(name);
    world.append(v);
    return v;
  }
  function prepare() {
    if (dive || assets.reduced || !document.createElement('video').canPlayType('video/webm; codecs="vp9"')) return;
    dive=shot('angle');
    wave=shot('wave');
  }
  function play(v) {
    if (!v || !v.paused || v.starting || v.blocked || v.error) return;
    v.starting=true;
    v.play().catch(e=>{if(e.name!=='AbortError') v.blocked=true;}).finally(()=>{v.starting=false;invalidate();});
  }
  function hide(v) {
    if (!v) return;
    if (!v.paused) v.pause();
    v.style.opacity='0';
  }
  function sleep() {
    dive?.pause();wave?.pause();playing=looping=false;
  }
  function reset() {
    hide(dive);hide(wave);
    playing=looping=false;lastSeek=-1;
  }
  function update(time,mode,dragging,phase,paint) {
    prepare();
    if (time>=32) {
      hide(dive);playing=false;lastSeek=-1;
      const run=mode==='wave' && !dragging;
      if (run) play(wave);
      else hide(wave);
      looping=!!(run && wave && !wave.paused && wave.readyState>=2 && !wave.seeking && !wave.error);
      if (wave) wave.style.opacity=looping?'1':'0';
      if (!looping) {
        const useFrames=run && (!wave || wave.error || wave.blocked || wave.networkState===3);
        paint(assets.mini(useFrames?'w'+Math.floor(phase*24):'still'));
      }
      return looping;
    }
    hide(wave);looping=false;
    const elapsed=time-29.9, frame=elapsed*60, target=Math.min(126,Math.round(frame))/60;
    const run=mode==='play' && !dragging, ready=dive && !dive.error && dive.readyState>=1;
    if (ready && run) {
      const drift=elapsed-dive.currentTime;
      if ((!playing || (!dive.seeking && dive.readyState>=2 && Math.abs(drift)>.235)) && Math.abs(drift)>.032) {
        dive.currentTime=elapsed;lastSeek=-1;
      }
      const rate=drift > .039 ? 1.07 : drift < -.04 ? .96 : 1;
      if (dive.playbackRate!==rate) dive.playbackRate=rate;
      play(dive);playing=true;
    } else {
      if (dive && !dive.paused) dive.pause();
      playing=false;
      if (ready && !dragging && mode==='pause' && lastSeek!==target) {
        if(Math.abs(dive.currentTime-target)>.006) dive.currentTime=target;
        lastSeek=target;
      }
    }
    const show=ready && dive.readyState>=2 && !dive.seeking && !dragging && mode!=='move' &&
      (run ? !dive.blocked && Math.abs(dive.currentTime-elapsed)<.225 : Math.abs(dive.currentTime-target)<.015);
    if (dive) dive.style.opacity=show?'1':'0';
    if (!show) {
      const step=frame>=20 && frame<24?20:clamp(Math.floor(frame/6)*6,0,126);
      const key=step===0?'landing':step===20?'plan':step===126?'still':'a'+step;
      paint(assets.mini(key),Math.max(1,Math.exp(speed*(frame-step)/60)));
    }
    return !!show;
  }
  function dispose() {
    for(const v of [dive,wave]) if(v) {
      v.oncanplay=v.onseeked=v.onerror=v.onplaying=v.onloadeddata=null;
      v.pause();v.removeAttribute('src');v.load();v.remove();
    }
  }
  return {prepare,update,reset,sleep,dispose,get looping(){return looping;},
    wake(){if(dive) dive.blocked=wave.blocked=false;}};
}
