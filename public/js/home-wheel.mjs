// Trackpads deliver the finger stroke and its inertial tail as one stream.
// Preview the movement immediately, then keep the destination through the tail.
export function bindHomeWheel(slider) {
  let burst = null, timer = 0, cadence = 16;
  const quietTime = () => Math.max(190, Math.min(1200,cadence * 2.8));

  function reset() {
    clearTimeout(timer);
    if (burst && !burst.committed && slider.motion === 'wheel') slider.settle(burst.origin, 0, true);
    burst = null;
  }
  function commit(direction) {
    burst.committed = true;
    burst.direction = direction;
    burst.committedAt = performance.now();
    slider.settle(burst.origin + direction, slider.velocity);
  }
  function start(now) {
    return {origin:Math.round(slider.target), total:0, direction:0, peak:0, last:0,
      reversed:0, tail:false, time:now, committed:false, committedAt:0};
  }
  function wheel(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      slider.pointer || slider.suspended || (window.visualViewport?.scale || 1) > 1.01 ||
      document.documentElement.hasAttribute('data-mm-modal') ||
      event.target.closest?.('input,textarea,select,[contenteditable=true]')) return;
    const mode = event.deltaMode;
    const unit = mode === 1 ? 16 : mode === 2 ? slider.room : 1;
    const delta = event.deltaY * unit, magnitude = Math.abs(delta);
    if (!Number.isFinite(delta) || !magnitude || magnitude < Math.abs(event.deltaX * unit) * .83) return;
    if (event.cancelable) event.preventDefault();
    const now = performance.now(), direction = Math.sign(delta);
    const gap = burst ? now - burst.time : Infinity;
    // On a slow compositor the next native sample can arrive after the quiet
    // timer. Keep a decaying tail, or the first small samples of a slow stroke.
    const sameTail = burst?.committed && direction === burst.direction && magnitude < burst.last &&
      gap < Math.max(630,quietTime() * 1.15);
    const slowLead = burst && !burst.committed && Math.sign(burst.total) === direction &&
      burst.last < 16 && magnitude < 60 && gap < 610;
    if (!burst || (gap > quietTime() && !sameTail && !slowLead)) {
      burst = start(now);
      cadence = 16;
    } else if (gap > 1 && gap < 630) cadence += .48 * (gap-cadence);
    if (burst.committed) {
      burst.reversed = direction === burst.direction ? 0 : burst.reversed + magnitude;
      const newNotch = gap >= 65 && (mode !== 0 || (magnitude === burst.last && [100,120].includes(magnitude)));
      const newStroke = burst.tail && now - burst.committedAt > 110 &&
        magnitude > Math.max(5, burst.last * 1.75 + 1, Math.min(20, burst.peak * .24));
      if (burst.reversed >= 10 || newStroke || newNotch) burst = start(now);
    }
    burst.time = now;
    if (burst.committed) {
      if (magnitude < burst.peak * .43) burst.tail = true;
    } else {
      const threshold = Math.min(52, Math.max(30, slider.stride * .13));
      burst.total += delta;
      if (Math.abs(burst.total) >= threshold || mode === 2) {
        commit(Math.sign(burst.total));
      } else {
        slider.target = burst.origin + burst.total / threshold * .5;
        slider.motion = 'wheel';
        slider.requestFrame();
      }
    }
    burst.last = magnitude;
    burst.peak = Math.max(burst.peak, magnitude);
    clearTimeout(timer);
    if (!burst.committed) timer = setTimeout(() => {
      if (Math.abs(burst.total) >= 17) commit(Math.sign(burst.total));
      else if (slider.motion === 'wheel') slider.settle(burst.origin,0,true);
    }, quietTime());
  }
  slider.listen(window, 'wheel', wheel, {passive:false});
  for (const type of ['pointerdown','touchstart','keydown','hashchange','blur','pagehide']) slider.listen(window, type, reset, {capture:true, passive:true});
  slider.controller.signal.addEventListener('abort', reset, {once:true});
}
