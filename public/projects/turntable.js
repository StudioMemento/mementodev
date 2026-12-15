import { t } from '../js/lang.mjs';
import { icon } from '../js/interface-icons.mjs';

/** Photographs of the same model at even azimuths, for devices without a WebGL context. */
class ModelTurntable extends HTMLElement {
  connectedCallback() {
    this.events = new AbortController();
    const { signal } = this.events;
    this.frame = 0;
    this.shown = null;
    this.cache = new Map();
    this.innerHTML = `
      <div class="turntable-stage"></div>
      <div class="turntable-controls" role="group" aria-label="${t('Rotazione del modello')}">
        <button type="button" data-rotate="-1" aria-label="${t('Ruota a sinistra')}">${icon('left')}</button>
        <span>${t('Vista a 360°')}</span>
        <button type="button" data-rotate="1" aria-label="${t('Ruota a destra')}">${icon('right')}</button>
      </div>`;
    this.stage = this.querySelector('.turntable-stage');
    this.addEventListener('click', event => {
      const button = event.target.closest('[data-rotate]');
      if (button) this.show(this.frame + Number(button.dataset.rotate));
    }, {signal});
    this.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      this.show(this.frame + (event.key === 'ArrowLeft' ? -1 : 1));
    }, {signal});
    let drag;
    this.stage.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {id:event.pointerId, x:event.clientX, frame:this.frame};
      this.stage.setPointerCapture(event.pointerId);
    }, {signal});
    this.stage.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      const step = Math.round((event.clientX - drag.x) * this.sequence.frames / Math.max(220, this.clientWidth * .85));
      this.show(drag.frame - step);
    }, {signal});
    this.stage.addEventListener('lostpointercapture', () => {drag = null;}, {signal});
    this.show(0);
  }

  disconnectedCallback() {
    this.events.abort();
    this.cache.clear();
  }

  wrap(index) {
    return (index % this.sequence.frames + this.sequence.frames) % this.sequence.frames;
  }

  frameImage(index) {
    if (this.cache.has(index)) return this.cache.get(index);
    const image = new Image();
    image.alt = this.modelName;
    image.draggable = false;
    image.decoding = 'async';
    image.src = this.sequence.directory + '/' + String(index).padStart(2, '0') + '.webp';
    this.cache.set(index, image);
    return image;
  }

  async show(index) {
    const next = this.wrap(index);
    this.frame = next;
    if (this.shown === next) return;
    const image = this.frameImage(next);
    try { await image.decode(); }
    catch {
      if (this.isConnected && this.frame === next) this.dispatchEvent(new Event('error'));
      return;
    }
    if (!this.isConnected || this.frame !== next) return;
    const initial = this.shown === null;
    this.shown = next;
    this.stage.replaceChildren(image);
    const neighbours = [this.wrap(next - 1), next, this.wrap(next + 1)];
    for (const key of this.cache.keys()) if (!neighbours.includes(key)) this.cache.delete(key);
    for (const key of neighbours) this.frameImage(key);
    if (initial) this.dispatchEvent(new Event('load'));
  }
}

customElements.define('memento-turntable', ModelTurntable);

export function createTurntable(data) {
  const view = document.createElement('memento-turntable');
  view.sequence = data.turntable;
  view.modelName = data.name;
  view.tabIndex = 0;
  view.setAttribute('role','region');
  view.setAttribute('aria-label', data.name + ' · ' + t('Vista a 360°'));
  return view;
}
