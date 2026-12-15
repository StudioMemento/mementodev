export function mountComparisons(grid) {
  for (const range of grid.querySelectorAll('input[type="range"]')) {
    const control = range.parentElement;
    const scene = range.closest('.comparison');
    let pointer = null;

    function paint(value) {
      range.value = value;
      scene.style.setProperty('--split', `${range.value}%`);
      scene.dataset.view = range.value === '0' ? 'after' : range.value === '100' ? 'before' : 'split';
      range.setAttribute('aria-valuetext', `${range.value}% ${scene.dataset.before}, ${100 - range.valueAsNumber}% ${scene.dataset.after}`);
    }
    function paintPosition(event) {
      paint(Math.round(100 * (event.clientX - pointer.left) / pointer.width));
    }
    function move(event) {
      if (pointer?.id !== event.pointerId) return;
      if (pointer.axis === 'pending') {
        const dx = Math.abs(event.clientX - pointer.x), dy = Math.abs(event.clientY - pointer.y);
        if (Math.max(dx,dy) < 5) return;
        pointer.axis = dx > dy ? 'horizontal' : 'vertical';
      }
      if (pointer.axis === 'horizontal') paintPosition(event);
    }
    function finish(event) {
      if (pointer?.id !== event.pointerId) return;
      if (event.type !== 'pointerup') paint(pointer.initial);
      else if (pointer.axis !== 'vertical') paintPosition(event);
      control.removeEventListener('pointermove', move);
      control.removeEventListener('pointerup', finish);
      control.removeEventListener('pointercancel', finish);
      control.removeEventListener('lostpointercapture', finish);
      pointer = null;
      if (control.hasPointerCapture(event.pointerId)) control.releasePointerCapture(event.pointerId);
    }
    control.addEventListener('pointerdown', event => {
      if (pointer || !event.isPrimary || event.button !== 0) return;
      const {left,width} = control.getBoundingClientRect();
      if (!width) return;
      const touch = event.pointerType === 'touch';
      pointer = {id:event.pointerId, x:event.clientX, y:event.clientY, left, width, initial:range.valueAsNumber, axis:touch ? 'pending' : 'horizontal'};
      control.setPointerCapture(event.pointerId);
      if (!touch) {
        event.preventDefault();
        range.focus({preventScroll:true});
        paintPosition(event);
      }
      // A resting card has no move handler. Vertical touch gestures belong to the page.
      control.addEventListener('pointermove', move);
      control.addEventListener('pointerup', finish);
      control.addEventListener('pointercancel', finish);
      control.addEventListener('lostpointercapture', finish);
    });
    range.addEventListener('input', () => paint(range.valueAsNumber));
    paint(range.valueAsNumber);
  }
}
