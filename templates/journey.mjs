import {duration,stops} from '../public/start/atlas/data.mjs';
import {url} from '../public/start/atlas/media.mjs';

// The complete first frame is part of the Start document, including the rail.
// The address and the Maps link remain separate from the player controls.
export function journey() {
  const ticks=stops.map((t,i)=>`<i class="flight-tick${i===0?' done':''}" style="left:${(t*100/duration).toFixed(6)}%"></i>`).join('');
  const key = (action,title,paths) => `<button type="button" class="start-key cut-frame flight-${action}" aria-label="${title}" aria-controls="journey-scene"${action==='prev'?' disabled':''}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.72" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>
    </button>`;
  return `<div id="atlante" role="group" aria-label="Dalla Via Lattea a Studio Memento">
    <div class="flight-shell mm-tab" id="journey-scene">
      <div class="flight-visual">
        <img class="flight-cover mm-true-colour" src="${url('cover')}" width="760" height="760" alt="" loading="eager" decoding="async" fetchpriority="low" draggable="false">
        <div class="flight-world" aria-hidden="true"><canvas class="view"></canvas></div>
        <span class="flight-here" aria-hidden="true"></span>
        <div class="flight-mist" aria-hidden="true"><i></i><i></i><i></i></div>
        <span class="flight-label">Via Lattea</span>
      </div>
      <span class="flight-outline cut-frame" aria-hidden="true"></span>
    </div>
    <div class="flight-track">
      <span class="flight-stops" aria-hidden="true">${ticks}</span>
      <input type="range" min="0" max="${duration*1000}" step="1" value="0" aria-label="Tappe del viaggio" aria-valuetext="Via Lattea" aria-controls="journey-scene">
    </div>
    <div class="flight-keys">
      ${key('prev','Tappa precedente','<path d="M15.5 3.8 7.3 12l8.2 8.2"/>')}
      ${key('transport','Riproduci il viaggio','<path class="play" fill="currentColor" stroke="none" d="M5.2 3.58q0-1.6 1.48-.74l14.03 8.24q1.6.92 0 1.84L6.68 21.16q-1.48.86-1.48-.74z"/><path class="pause" stroke-width="3.3" d="M8 5v14M16 5v14"/>')}
      ${key('next','Tappa successiva','<path d="m8.5 3.8 8.2 8.2-8.2 8.2"/>')}
    </div>
  </div>`;
}
