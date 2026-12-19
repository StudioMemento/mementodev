import { t } from './lang.mjs';
import { readyChevron } from './interface-icons.mjs';

// Each service opens with two informational panels and a full-card Start link.
export function detailPanels(panels, href) {
  const close = '<button class="detail-close" type="button" data-close-detail aria-label="'+t('Chiudi dettaglio')+'" autofocus><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m1 1 18 18m0-18L1 19"/></svg></button>';
  return panels.map(({question, media, content}, index) => {
    const heading = '<h2 class="detail-question mm-type">'+question+'</h2>';
    const copy = '<div class="answer-copy">'+content+'</div>';
    if (index === panels.length - 1) {
      return '<a class="answer-frame answer-start mm-tab" href="'+href+'"><div class="answer-face">'
        + media + '<header class="detail-heading">'+heading+'</header>'+copy+'</div>'+readyChevron()+'</a>';
    }
    return '<section class="answer-frame mm-tab"><div class="answer-face">'+media
      + '<header class="detail-heading">'+(index === 0 ? close : '')+heading+'</header>'+copy+'</div></section>';
  }).join('');
}

// A drag or native flick should never dismiss the detail on pointer release.
export function bindDetailDismiss(dialog, close) {
  let down, dragged = false;
  dialog.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    down = {id:event.pointerId, x:event.clientX, y:event.clientY};
    dragged = false;
  }, {passive:true});
  dialog.addEventListener('pointermove', event => {
    if (event.pointerId === down?.id && Math.hypot(event.clientX-down.x,event.clientY-down.y) > 8) dragged = true;
  }, {passive:true});
  dialog.addEventListener('pointercancel', () => { down = null; dragged = true; }, {passive:true});
  dialog.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.detail && dragged) { event.preventDefault(); return; }
    if (event.target.closest('a[href],.mm-scrollbar')) return;
    if (event.target === dialog && event.clientX >= dialog.clientWidth) return;
    event.preventDefault();
    close();
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
}
