import { t } from '../../js/lang.mjs';
import { MEDIA } from '../../js/media.mjs';
const mount = document.querySelector('#viewer');
const status = document.querySelector('#status');
const id = location.hash.slice(1);
const library = 'https://mementodev.vercel.app/portfolio/vendor/model-viewer.min.js';

async function openModel() {
  if (!/^[a-z0-9-]+$/.test(id)) throw Error('Modello sconosciuto');
  const response = await fetch('../dati/' + id + '.json');
  if (!response.ok) throw Error('Modello sconosciuto');
  const project = await response.json();
  const data = project.players.find(player => player.type === 'model');
  if (!data) throw Error('Modello sconosciuto');
  document.title = project.title + ' · ' + t('Modello 3D') + ' · Memento';
  mount.setAttribute('aria-label',project.title);

  async function turntable() {
    const {createTurntable} = await import('../turntable.js');
    const view = createTurntable({name:project.title, turntable:data.turntable});
    view.addEventListener('load',() => {status.hidden = true;},{once:true});
    view.addEventListener('error',() => {
      const link = document.createElement('a');
      link.href = data.model;
      link.textContent = t('Apri il modello originale');
      status.replaceChildren(t('Modello non disponibile. '),link);
      status.hidden = false;
    });
    mount.replaceChildren(view);
  }

  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) {
      await turntable();
      return;
    }
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    await import(library);
    const viewer = document.createElement('model-viewer');
    viewer.setAttribute('alt',project.title);
    viewer.setAttribute('camera-controls','');
    viewer.setAttribute('touch-action','pan-y');
    viewer.setAttribute('camera-orbit',data.orbit);
    viewer.setAttribute('shadow-intensity','0.6');
    viewer.setAttribute('interaction-prompt','none');
    if (!matchMedia(MEDIA.reducedMotion).matches) viewer.setAttribute('auto-rotate','');
    viewer.poster = project.gallery[0].src;
    viewer.addEventListener('load',() => {status.hidden = true;},{once:true});
    viewer.addEventListener('error',turntable,{once:true});
    viewer.src = data.model;
    mount.append(viewer);
  } catch {
    await turntable();
  }
}
openModel().catch(() => {status.textContent = t('Modello non disponibile.');});
