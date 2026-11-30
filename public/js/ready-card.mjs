// Used by the static pages and the last card of every service detail.
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chevron = '<svg class="mm-ready-arrow" viewBox="0 0 16 26" fill="none" aria-hidden="true"><path d="m3 2 10.5 11L3 24" stroke="currentColor" stroke-width="1.4" stroke-linejoin="miter"/></svg>';

export function readyCard({href='/start/', id='', copy=[], inDialog=false} = {}) {
  const label = '<span class="mm-type">Ready to start?</span>'+chevron;
  const url = 'href="'+escape(href)+'"';
  const ident = id ? ' id="'+escape(id)+'"' : '';
  const action = inDialog
    ? '<a class="mm-ready-action" '+url+'>'+label+'</a>'
    : '<span class="mm-ready-action">'+label+'</span>';
  const content = '<img class="mm-ready-art" src="/ready-to-start/matrix-r35-1200.webp" srcset="/ready-to-start/matrix-r35-720.webp 720w, /ready-to-start/matrix-r35-1200.webp 1200w, /ready-to-start/matrix-r35-1774.webp 1774w" sizes="(max-width:767px) 80vw,(max-width:1279px) 70vw,(min-width:1600px) and (min-aspect-ratio:21/10) 40vw,60vw" width="1774" height="887" alt="" loading="lazy" decoding="async">'+
    '<p class="mm-ready-copy">'+copy.map(line=>'<span>'+escape(line)+'</span>').join(' ')+'</p>'+action;
  return inDialog
    ? '<section class="mm-ready mm-tab" aria-label="Ready to start?"><div class="mm-ready-face">'+content+'</div></section>'
    : '<a class="mm-ready mm-tab"'+ident+' '+url+'><div class="mm-ready-face">'+content+'</div></a>';
}

