import { experienceFor } from './project-layout.js';

const SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-pointer-lock allow-downloads';
let modelViewer = null;
let webglAvailable;
function supportsModelViewer() {
  if (webglAvailable === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2');
    webglAvailable = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return webglAvailable;
}

export class ExperiencePlayer {
  constructor({ announce = () => {}, onChange = () => {} } = {}) {
    this.announce = announce; this.onChange = onChange;
    this.section = null; this.board = null; this.data = null; this.media = null;
    this.timer = 0; this.generation = 0; this.expanded = false; this.native = false;
    document.addEventListener('fullscreenchange', () => {
      if (this.native && document.fullscreenElement !== this.board) this.collapse(true);
    });
    document.addEventListener('webkitfullscreenchange', () => {
      if (this.native && document.webkitFullscreenElement !== this.board) this.collapse(true);
    });
  }

  /** Binds the section of the project now on screen (any previous media is dropped). */
  attach(section, project) {
    this.detach();
    this.section = section; this.board = section?.querySelector('.experience-board') || null;
    this.data = this.board ? experienceFor(project) : null;
    this.dialog = this.board?.closest('.experience-dialog');
    if (this.dialog) {
      this.dialog.oncancel = event => {event.preventDefault(); event.stopPropagation(); this.collapse();};
      this.dialog.onclose = event => {if (this.expanded && !this.native && event.target===this.dialog && !this.dialog.open) this.collapse(true);};
      this.dialog.onclick = event => {if (event.target===this.dialog) this.collapse();};
    }
  }

  stop() {
    if (this.expanded) this.collapse();
    clearTimeout(this.timer); this.generation++;
    this.media?.remove(); this.media = null;
    if (this.board) {
      this.board.classList.remove('is-live', 'is-ready');
      this.board.removeAttribute('aria-busy');
      this.board.querySelector('.experience-status').hidden = true;
    }
  }

  detach() {
    this.stop();
    this.section = this.board = this.data = this.dialog = null;
  }

  async start(useTurntable = false) {
    const board = this.board, x = this.data;
    if (!board || !x || this.media) return;
    const token = ++this.generation;
    const stage = board.querySelector('.experience-stage'), status = board.querySelector('.experience-status');
    let media;
    if (x.type === 'pdf') {
      status.hidden = false; status.textContent = 'Caricamento del PDF…';
      try { await import('./pdf-player.js'); }
      catch { this.fail(token); return; }
      if (token !== this.generation) return;
      media = document.createElement('memento-pdf');
      media.setAttribute('src', x.src);
      media.setAttribute('aria-label', x.name);
      media.tabIndex = 0;
      media.addEventListener('load', () => this.ready(token), {once:true});
      media.addEventListener('error', () => this.fail(token));
    } else if (x.type === 'model') {
      status.hidden = false; status.textContent = 'Caricamento del modello…';
      if (useTurntable || !supportsModelViewer()) {
        if (!x.turntable) {
          board.classList.add('is-live');
          this.fail(token, 'Per esplorare il modello serve WebGL 2. ');
          return;
        }
        try {
          const {createTurntable} = await import('./turntable.js');
          if (token !== this.generation) return;
          media = createTurntable(x);
        } catch { this.fail(token); return; }
        status.textContent = 'Caricamento della vista a 360°…';
        media.addEventListener('error', () => this.fail(token));
      } else {
        const recover = () => {
          if (token !== this.generation) return;
          if (!x.turntable) {this.fail(token); return;}
          this.media?.remove(); this.media = null;
          board.classList.remove('is-ready');
          this.start(true);
        };
        try {
          if (!modelViewer) modelViewer = import('./vendor/model-viewer.min.js');
          await modelViewer;
          if (token !== this.generation) return;
          media = document.createElement('model-viewer');
          if (!(media instanceof customElements.get('model-viewer'))) {recover(); return;}
        } catch {recover(); return;}
        Object.entries({src:x.src, poster:x.poster, alt:x.name, 'camera-controls':'', 'touch-action':'pan-y',
          'interaction-prompt':'none', 'shadow-intensity':'0.6', exposure:'1'})
          .forEach(([key, value]) => media.setAttribute(key, value));
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          media.setAttribute('auto-rotate', '');
          if (x.autoplay) media.setAttribute('autoplay', '');
        }
        if (x.cameraOrbit) media.setAttribute('camera-orbit', x.cameraOrbit);
        media.addEventListener('error', recover, {once:true});
      }
      media.addEventListener('load', () => this.ready(token), {once:true});
    } else {
      media = document.createElement('iframe');
      media.title = `${x.name} — ${x.kind}`;
      media.allowFullscreen = true;
      media.referrerPolicy = 'strict-origin-when-cross-origin';
      media.allow = 'fullscreen; autoplay; encrypted-media; picture-in-picture; xr-spatial-tracking';
      if (x.type === 'web') media.setAttribute('sandbox', SANDBOX);
      media.addEventListener('load', () => this.ready(token), { once: true });
      media.src = x.embed || x.url;
    }
    media.className = 'experience-media';
    status.hidden = false; status.textContent = x.type === 'web' ? 'Caricamento dell’esperienza…' : status.textContent;
    board.setAttribute('aria-busy', 'true');
    board.classList.add('is-live');
    stage.textContent = ''; stage.append(media); this.media = media;
    clearTimeout(this.timer);
    if (x.type !== 'pdf' && x.type !== 'model') this.timer = setTimeout(() => this.fail(token), 20000);
    this.announce(`${x.name}: ${x.kind.toLowerCase()} avviato`);
    this.onChange(board);
    // keyboard users land inside the experience
    if (x.type !== 'web') media.focus?.({ preventScroll: true });
  }

  ready(token) {
    if (token !== this.generation || !this.board) return;
    clearTimeout(this.timer);
    // two paint opportunities, so the iframe's first blank surface is never shown (LevelUp player)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (token !== this.generation || !this.board) return;
      this.board.classList.add('is-ready');
      this.board.querySelector('.experience-status').hidden = true;
      this.board.setAttribute('aria-busy', 'false');
    }));
  }

  fail(token = this.generation, message = 'Non si carica qui. ') {
    if (token !== this.generation || !this.board) return;
    clearTimeout(this.timer);
    const status = this.board.querySelector('.experience-status');
    status.hidden = false;
    status.innerHTML = '';
    status.append(message);
    const link = document.createElement('a');
    link.href = this.data.link; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = this.data.type === 'model' ? 'Scarica il modello GLB' : 'Apri in una nuova scheda';
    if (this.data.type === 'model') link.download = this.data.src.split('/').pop();
    status.append(link);
    this.board.setAttribute('aria-busy', 'false');
  }

  async expand() {
    const board = this.board;
    if (!board || this.expanded) return;
    if (!this.media) await this.start();
    if (board !== this.board || this.expanded || !board.isConnected) return;
    this.expanded = true;
    for (const control of board.querySelectorAll('[data-expanded-control]')) control.hidden = false;
    document.documentElement.dataset.demoExpanded = 'true';
    document.dispatchEvent(new CustomEvent('memento:overlay-change'));
    const request = board.requestFullscreen || board.webkitRequestFullscreen;
    if (request && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
      try { await request.call(board); }
      catch { /* iOS can use the modal expansion when fullscreen is unavailable. */ }
      if (board !== this.board || !this.expanded) return;
      this.native = (document.fullscreenElement || document.webkitFullscreenElement) === board;
    }
    if (!this.native) {
      this.scroll = window.scrollY;
      this.dialog.setAttribute('role','dialog');
      this.dialog.showModal();
      document.documentElement.classList.add('experience-open');
    }
    board.querySelector('.experience-exit').focus({ preventScroll: true });
    this.onChange(board);
  }

  collapse(fromBrowser = false) {
    const board = this.board;
    if (!this.expanded) return;
    this.expanded = false;
    if (this.native && !fromBrowser) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (document.fullscreenElement || document.webkitFullscreenElement) exit?.call(document);
    }
    if (!this.native && board) {
      if (this.dialog?.open) this.dialog.close();
      this.dialog?.setAttribute('role','group');
      document.documentElement.classList.remove('experience-open');
      window.scrollTo({ top: this.scroll ?? window.scrollY, behavior: 'instant' });
    }
    this.native = false;
    document.documentElement.dataset.demoExpanded = 'false';
    document.dispatchEvent(new CustomEvent('memento:overlay-change'));
    if (board) {
      for (const control of board.querySelectorAll('[data-expanded-control]')) control.hidden = true;
      this.section?.querySelector('[data-action="experience-expand"]')?.focus({ preventScroll: true });
      this.onChange(board);
    }
  }
}
