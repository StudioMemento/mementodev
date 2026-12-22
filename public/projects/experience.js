import { t, localPath } from '../js/lang.mjs';
import {documentReader} from './paper.js';

function leaveFullscreen(board) {
  if ((document.fullscreenElement || document.webkitFullscreenElement) !== board) return;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  exit?.call(document)?.catch?.(() => {});
}

export class ExperiencePlayer {
  constructor() {
    this.expanded = false;
    this.generation = 0;
    this.events = new AbortController();
    for (const event of ['fullscreenchange','webkitfullscreenchange']) {
      document.addEventListener(event, () => {
        if (this.native && !(document.fullscreenElement || document.webkitFullscreenElement)) this.collapse(true);
      },{signal:this.events.signal});
    }
  }

  dispose() {
    this.events.abort();
    this.detach();
  }

  attach(section, data) {
    this.detach();
    if (!section || !data) return;
    this.section = section;
    this.data = data;
    this.board = section.querySelector('.experience-board');
    this.dialog = section.querySelector('.experience-dialog');
    if (data.previews?.length) {
      const img = this.board.querySelector('.experience-poster img');
      this.viewport = new ResizeObserver(([entry])=>{
        const {width,height}=entry.contentRect;
        if(!width || !height || !this.board || this.board.classList.contains('is-ready')) return;
        const ratio=width/height;
        const diff=([aspect])=>Math.abs(Math.log(aspect/ratio));
        const [,src]=data.previews.reduce((a,b)=>diff(a)<diff(b)?a:b);
        if (img.getAttribute('src')!==src) img.src=src;
      });
      this.viewport.observe(this.board);
    }
    this.dialog.oncancel = event => {
      event.preventDefault();
      event.stopPropagation();
      this.collapse();
    };
  }

  detach() {
    this.collapse();
    clearTimeout(this.timer);
    clearTimeout(this.reveal);
    this.viewport?.disconnect();
    this.viewport=null;
    this.generation++;
    this.media?.dispose?.();
    this.media?.remove();
    this.media = this.section = this.board = this.dialog = this.data = null;
  }

  start() {
    const data = this.data;
    if (!data || this.media) return;
    const generation = ++this.generation;
    const status = this.board.querySelector('.experience-status');
    const stage = this.board.querySelector('.experience-stage');
    const media = data.type === 'pdf' ? documentReader(data) : document.createElement('iframe');
    const ready = () => {
      if (this.generation !== generation) return;
      clearTimeout(this.timer);
      this.viewport?.disconnect();
      this.board.classList.add('is-ready');
      this.board.removeAttribute('aria-busy');
      status.hidden = true;
    };
    const delayed = () => {
      if (this.generation !== generation) return;
      const link = document.createElement('a');
      link.href = localPath(data.url);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = t('Apri in una nuova scheda');
      status.replaceChildren(t('Caricamento in corso. '), link);
      status.hidden = false;
      this.board.removeAttribute('aria-busy');
    };
    media.classList.add('experience-media');
    media.addEventListener('load',()=>{
      if(this.generation !== generation) return;
      // Give the embedded app time to paint its first frame behind the still.
      if(data.type==='web') this.reveal=setTimeout(ready,data.revealMs ?? 460);
      else ready();
    });
    media.addEventListener('error',delayed);
    if (media instanceof HTMLIFrameElement) {
      media.title = data.label + ' · ' + this.section.dataset.title;
      media.allowFullscreen = true;
      media.referrerPolicy = 'strict-origin-when-cross-origin';
      media.allow = 'fullscreen; autoplay; encrypted-media; picture-in-picture; xr-spatial-tracking';
      if (data.type === 'web') {
        media.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-pointer-lock');
      }
      media.src = localPath(data.embed);
    }
    this.media = media;
    status.textContent = t('Caricamento…');
    status.hidden = false;
    this.board.classList.add('is-live');
    this.board.setAttribute('aria-busy','true');
    this.timer = setTimeout(delayed,18000);
    stage.replaceChildren(media);
    if (media instanceof HTMLIFrameElement) media.focus({preventScroll:true});
  }

  async expand() {
    const board = this.board;
    if (!board || this.expanded) return;
    this.start();
    this.expanded = true;
    for (const control of board.querySelectorAll('[data-expanded-control]')) control.hidden = false;
    document.documentElement.dataset.demoExpanded = 'true';
    const request = board.requestFullscreen || board.webkitRequestFullscreen;
    if (request && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
      try { await request.call(board); } catch { /* The same panel can expand as a modal. */ }
      if (board !== this.board || !this.expanded) {
        leaveFullscreen(board);
        return;
      }
      this.native = (document.fullscreenElement || document.webkitFullscreenElement) === board;
    }
    if (!this.native) {
      this.dialog.setAttribute('role','dialog');
      this.dialog.showModal();
    }
    board.querySelector('.experience-exit').focus({preventScroll:true});
    document.dispatchEvent(new Event('memento:overlay-change'));
  }

  collapse(fromBrowser = false) {
    if (!this.expanded) return;
    this.expanded = false;
    if (!fromBrowser) leaveFullscreen(this.board);
    if (this.dialog.open) this.dialog.close();
    this.dialog.setAttribute('role','group');
    this.native = false;
    delete document.documentElement.dataset.demoExpanded;
    for (const control of this.board.querySelectorAll('[data-expanded-control]')) control.hidden = true;
    this.section.querySelector('[data-action="experience-expand"]').focus({preventScroll:true});
    document.dispatchEvent(new Event('memento:overlay-change'));
  }
}
