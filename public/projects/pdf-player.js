import { getDocument, GlobalWorkerOptions } from './vendor/pdfjs/pdf.min.mjs';
import { icon } from '../js/interface-icons.mjs';

const vendor = new URL('./vendor/pdfjs/', import.meta.url);
GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', vendor).href;

class MementoPdf extends HTMLElement {
  connectedCallback() {
    this.events = new AbortController();
    const { signal } = this.events;
    this.revision = 0;
    this.pageNumber = 1;
    this.zoom = 1;
    this.loaded = false;
    this.innerHTML = `
      <div class="pdf-scroll"><div class="pdf-paper"></div></div>
      <div class="pdf-controls" role="group" aria-label="Controlli del PDF">
        <button type="button" data-prev aria-label="Pagina precedente">${icon('left')}</button>
        <label class="pdf-page-field"><span class="sr-only">Vai alla pagina</span><select data-page></select><span data-total></span></label>
        <button type="button" data-next aria-label="Pagina successiva">${icon('right')}</button>
        <button type="button" data-zoom aria-label="Ingrandisci la pagina" aria-pressed="false">2×</button>
      </div>
      <span class="sr-only" data-page-status role="status"></span>
      <p class="sr-only" data-page-text></p>`;
    this.viewport = this.querySelector('.pdf-scroll');
    this.paper = this.querySelector('.pdf-paper');
    this.select = this.querySelector('[data-page]');
    this.querySelector('[data-prev]').addEventListener('click', () => this.go(this.pageNumber - 1), {signal});
    this.querySelector('[data-next]').addEventListener('click', () => this.go(this.pageNumber + 1), {signal});
    this.select.addEventListener('change', () => this.go(Number(this.select.value)), {signal});
    this.querySelector('[data-zoom]').addEventListener('click', () => {
      this.zoom = this.zoom === 1 ? 2 : 1;
      this.updateControls();
      this.schedule();
    }, {signal});
    this.addEventListener('keydown', event => {
      if (event.target.closest('select') || event.altKey || event.ctrlKey || event.metaKey) return;
      const destinations = {ArrowLeft:this.pageNumber - 1, ArrowRight:this.pageNumber + 1, Home:1, End:this.pdf?.numPages};
      if (!(event.key in destinations)) return;
      event.preventDefault();
      event.stopPropagation();
      this.go(destinations[event.key]);
    }, {signal});
    let start;
    this.viewport.addEventListener('touchstart', event => {
      const touch = event.touches[0];
      start = event.touches.length === 1 && this.zoom === 1 ? [touch.clientX, touch.clientY] : null;
    }, {signal, passive:true});
    this.viewport.addEventListener('touchcancel', () => {start = null;}, {signal, passive:true});
    this.viewport.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start[0];
      const dy = event.changedTouches[0].clientY - start[1];
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.6) this.go(this.pageNumber + (dx < 0 ? 1 : -1));
    }, {signal, passive:true});
    this.observer = new ResizeObserver(() => this.schedule());
    this.observer.observe(this.viewport);
    this.openDocument(signal);
  }

  async openDocument(signal) {
    try {
      this.loading = getDocument({
        url:this.getAttribute('src'),
        standardFontDataUrl:new URL('standard_fonts/', vendor).href,
        iccUrl:new URL('iccs/', vendor).href,
        wasmUrl:new URL('wasm/', vendor).href,
        canvasMaxAreaInBytes:32 * 1024 * 1024,
        isEvalSupported:false
      });
      const pdf = await this.loading.promise;
      if (signal.aborted) return;
      this.pdf = pdf;
      for (let i = 1; i <= pdf.numPages; i++) this.select.add(new Option(String(i), String(i)));
      this.querySelector('[data-total]').textContent = '/ ' + pdf.numPages;
      this.updateControls();
      this.schedule();
    } catch (error) {
      if (!signal.aborted) this.dispatchEvent(new Event('error'));
    }
  }

  disconnectedCallback() {
    this.events.abort();
    this.observer.disconnect();
    cancelAnimationFrame(this.frame);
    this.revision++;
    this.renderTask?.cancel();
    this.loading?.destroy().catch(() => {});
    const canvas = this.paper.firstElementChild;
    if (canvas) {canvas.width = 0; canvas.height = 0;}
    this.pdf = null;
  }

  go(number) {
    if (!this.pdf || !Number.isInteger(number)) return;
    const next = Math.max(1, Math.min(this.pdf.numPages, number));
    if (next === this.pageNumber) return;
    this.pageNumber = next;
    this.viewport.scrollTo(0, 0);
    this.updateControls();
    this.schedule();
  }

  updateControls() {
    this.select.value = String(this.pageNumber);
    this.querySelector('[data-prev]').disabled = this.pageNumber <= 1;
    this.querySelector('[data-next]').disabled = this.pageNumber >= this.pdf.numPages;
    const button = this.querySelector('[data-zoom]');
    button.setAttribute('aria-pressed', String(this.zoom > 1));
    button.setAttribute('aria-label', this.zoom > 1 ? 'Adatta la pagina' : 'Ingrandisci la pagina');
    button.textContent = this.zoom > 1 ? '1×' : '2×';
  }

  schedule() {
    if (!this.pdf) return;
    const revision = ++this.revision;
    this.renderTask?.cancel();
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.draw(revision));
  }

  async draw(revision) {
    let page, canvas;
    try {
      const width = this.viewport.clientWidth, height = this.viewport.clientHeight;
      if (width < 2 || height < 2) return;
      const number = this.pageNumber;
      page = await this.pdf.getPage(number);
      if (revision !== this.revision) return;
      const original = page.getViewport({scale:1});
      const scale = Math.min(width / original.width, height / original.height) * this.zoom;
      const fitted = page.getViewport({scale});
      const density = Math.min(window.devicePixelRatio || 1, 2.5, 3600 / Math.max(fitted.width, fitted.height));
      canvas = document.createElement('canvas');
      const pixels = page.getViewport({scale:scale * density});
      canvas.width = Math.max(1, Math.floor(pixels.width));
      canvas.height = Math.max(1, Math.floor(pixels.height));
      canvas.style.width = Math.floor(fitted.width) + 'px';
      canvas.style.height = Math.floor(fitted.height) + 'px';
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label', 'Pagina ' + number + ' del PDF');
      this.renderTask = page.render({canvas, viewport:pixels});
      await this.renderTask.promise;
      if (revision !== this.revision) return;
      this.renderTask = null;
      const previous = this.paper.firstElementChild;
      this.paper.replaceChildren(canvas);
      if (previous) {previous.width = 0; previous.height = 0;}
      this.querySelector('[data-page-status]').textContent = 'Pagina ' + number + ' di ' + this.pdf.numPages;
      if (!this.loaded) {
        this.loaded = true;
        this.dispatchEvent(new Event('load'));
      }
      this.querySelector('[data-page-text]').textContent = '';
      const content = await page.getTextContent();
      if (revision === this.revision) this.querySelector('[data-page-text]').textContent = content.items.map(item => item.str || '').join(' ');
    } catch (error) {
      if (revision === this.revision && error.name !== 'RenderingCancelledException') this.dispatchEvent(new Event('error'));
    } finally {
      if (canvas && !canvas.isConnected) {canvas.width = 0; canvas.height = 0;}
      page?.cleanup();
    }
  }
}

customElements.define('memento-pdf', MementoPdf);
