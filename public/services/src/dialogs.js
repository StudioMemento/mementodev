import { catalogue } from './content.js';
import { detail as renderDetail } from './render.js';

export function createDialogs(bundleCarousel) {
  const $ = selector => document.querySelector(selector);
  const detail = $('#service-detail'), stack = detail.querySelector('.detail-stack');
  const lead = $('#lead-dialog');
  const legal = $('#legal-dialog');
  let legalOpener;
  document.addEventListener('click', event => {
    const trigger = event.target.closest('button[data-legal]');
    if (!trigger || legal.open) return;
    const id = trigger.dataset.legal;
    const title = document.getElementById('legal-title-' + id);
    if (!title) return;
    legalOpener = trigger;
    for (const panel of legal.querySelectorAll('[data-policy-panel]')) panel.hidden = panel.dataset.policyPanel !== id;
    legal.setAttribute('aria-labelledby', title.id);
    legal.showModal();
    legal.scrollTop = 0;
    title.focus({preventScroll:true});
  });
  legal.addEventListener('click', event => {
    if (event.target.closest('[data-legal-close]')) { legal.close(); return; }
    if (event.target !== legal) return;
    const box = legal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) legal.close();
  });
  legal.addEventListener('close', () => legalOpener?.focus({preventScroll:true}));
  const root = document.documentElement, pageTitle = document.title;
  const byId = new Map([...catalogue.services,...catalogue.bundles].map(item=>[item.id,item]));
  const aliases = {stampa:'design',grafica:'design',fotografia:'visual',rd:'design'};
  const categories = new Set(catalogue.categories.map(section=>section.id));
  let renderedHash = null, leadContext = '', draft = '', dismissDirect = false, dismissing = false;
  const state = () => history.state?.mementoServices || {};
  const save = data => history.replaceState({...history.state,mementoServices:data},'');
  const hashOf = item => '#'+(item.kind==='bundle' ? 'bundle/' : 'servizio/')+item.id;
  const goY = y => window.scrollTo({top:y,behavior:'instant'});

  function focusSelector(el) {
    if(!el || el===document.body)return null;
    if(el.id)return '#'+CSS.escape(el.id);
    for(const key of ['component','service','item','medium','dot']) {
      if(el.dataset[key]===undefined)continue;
      const scope=key==='dot' ? el.closest('[id]') : null;
      return (scope ? '#'+CSS.escape(scope.id)+' ' : '')+'[data-'+key+'="'+CSS.escape(el.dataset[key])+'"]';
    }
    return null;
  }
  function remember(el=document.activeElement) {
    if(renderedHash!==location.hash || lead.open) return;
    save({...state(),y:detail.open ? detail.scrollTop : scrollY,focus:focusSelector(el)});
  }
  function restoreFocus(selector, fallback) {
    const target=selector && document.querySelector(selector);
    (target || fallback)?.focus({preventScroll:true});
  }
  function enter(hash,trigger,extra={}) {
    if(location.hash===hash)return;
    remember(trigger);
    const from=state(), nested=detail.open;
    const entry={back:location.hash,internal:true,depth:nested?(from.depth||0)+1:1,
      direct:nested && (from.direct || !from.internal),underY:scrollY,...extra};
    history.pushState({mementoServices:entry},'',hash);route();
  }
  function placeUnderlay(item) {
    if(item.kind==='bundle') {
      bundleCarousel.select(catalogue.bundles.indexOf(item));bundleCarousel.finish();
      $('#bundles').scrollIntoView({behavior:'instant'});return $('#bundle-boards [data-item="'+item.id+'"]');
    }
    const tile=document.querySelector('[data-service="'+item.id+'"]');
    tile?.scrollIntoView({block:'center',behavior:'instant'});
    return tile;
  }
  function replaceWithCatalogue() {
    const from=state(),origin=from.origin || '#catalogo';
    history.replaceState({mementoServices:{y:scrollY,focus:from.originFocus}},'',origin);
    route();
  }
  function dismissDetail() {
    if(dismissing || !detail.open)return;
    const from=state();
    if(!from.depth){replaceWithCatalogue();return;}
    dismissing=true;dismissDirect=!!from.direct;
    history.go(-from.depth);
  }
  function showDetail(item) {
    const from=state();
    if(!detail.open) {
      if(Number.isFinite(from.underY)) {goY(from.underY);}
      else {
        const tile=placeUnderlay(item);
        save({...from,underY:scrollY,originFocus:focusSelector(tile),
          origin:item.kind==='bundle'?'#percorso-'+item.id:'#catalogo'});
      }
    }
    stack.innerHTML=renderDetail(item);
    detail.setAttribute('aria-label','Dettaglio '+item.title);
    document.title=item.title+' — Memento Design Studio';
    root.setAttribute('data-service-detail','');
    if(!detail.open) detail.showModal();
    detail.scrollTop=Number.isFinite(from.y)?from.y:0;
    restoreFocus(from.focus && detail.querySelector(from.focus) ? from.focus : null,detail.querySelector('[data-close-detail]'));
  }
  function hideDetail() {
    if(!detail.open)return;
    detail.close();
    root.removeAttribute('data-service-detail');
    stack.replaceChildren();
    document.title=pageTitle;
  }
  function showCatalogue(prefix) {
    hideDetail();
    const entry=state();
    if(Number.isFinite(entry.y))goY(entry.y);
    else if(prefix.startsWith('percorso-')) {
      const index=catalogue.bundles.findIndex(item=>prefix==='percorso-'+item.id);
      if(index>=0){bundleCarousel.select(index);bundleCarousel.finish();$('#bundles').scrollIntoView({behavior:'instant'});}
    } else document.getElementById(aliases[prefix] || prefix)?.scrollIntoView({behavior:'instant'});
    if(entry.focus)restoreFocus(entry.focus);
  }
  function fitLead() {
    if(!lead.open)return;
    const v=window.visualViewport;
    if(v && Math.abs(v.scale-1)>.01)return;
    const use=v && window===window.top;
    lead.style.setProperty('--dialog-height',Math.round(use?v.height:innerHeight)+'px');
    lead.style.setProperty('--dialog-top',Math.round(use?v.offsetTop:0)+'px');
  }
  function showLead() {
    hideDetail();
    leadContext=state().context || '';
    $('#lead-context').hidden=!leadContext;$('#lead-context').textContent=leadContext?'Ti interessa: '+leadContext:'';
    $('#lead-form').hidden=false;$('#lead-result').hidden=true;
    root.dataset.overlayOpen='true';
    lead.showModal();fitLead();lead.scrollTop=0;$('#lead-goal').focus({preventScroll:true});
  }
  function hideLead() {
    if(!lead.open)return;
    lead.close();delete root.dataset.overlayOpen;
    lead.style.removeProperty('--dialog-height');lead.style.removeProperty('--dialog-top');
  }
  function closeLead() {
    if(state().internal)history.back();
    else replaceWithCatalogue();
  }
  function route() {
    if(renderedHash===location.hash)return;
    dismissing=false;
    if(dismissDirect) {dismissDirect=false;replaceWithCatalogue();return;}
    const [prefix,id]=location.hash.slice(1).split('/'),item=byId.get(id);
    if(item && (prefix==='servizio'||prefix==='bundle'||categories.has(prefix)||aliases[prefix])) {
      const hash=hashOf(item);
      if(hash!==location.hash)history.replaceState(history.state,'',hash);
      renderedHash=hash;hideLead();showDetail(item);
    } else {
      renderedHash=location.hash;
      if(prefix==='levelup'||id==='levelup') {if(!lead.open)showLead();}
      else {hideLead();showCatalogue(prefix);}
    }
    document.dispatchEvent(new Event('memento:overlay-change'));
    document.dispatchEvent(new Event('memento:view-change'));
  }
  function open(item,trigger) {
    if(item)enter(hashOf(item),trigger || document.querySelector('[data-item="'+item.id+'"][data-active="true"]'));
  }
  history.scrollRestoration='manual';
  window.addEventListener('popstate',route);
  window.addEventListener('hashchange',route);
  window.addEventListener('pagehide',()=>remember());
  document.addEventListener('scrollend',event=>{if(event.target===(detail.open?detail:document))remember();},true);
  window.visualViewport?.addEventListener('resize',fitLead,{passive:true});
  window.visualViewport?.addEventListener('scroll',fitLead,{passive:true});
  window.addEventListener('resize',fitLead,{passive:true});

  // Only a deliberate click dismisses the overlay. Native flicks and dragged content can be read freely.
  let down=null, dragged=false;
  detail.addEventListener('pointerdown',e=>{if(e.isPrimary){down={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false;}},{passive:true});
  detail.addEventListener('pointermove',e=>{if(e.pointerId===down?.id && Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)dragged=true;},{passive:true});
  detail.addEventListener('pointercancel',()=>{down=null;dragged=true;},{passive:true});
  detail.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0)return;
    if(event.detail && dragged){event.preventDefault();return;}
    if(event.target.closest('a[href],.mm-scrollbar'))return;
    if(event.target===detail && event.clientX>=detail.clientWidth)return;
    event.preventDefault();dismissDetail();
  });
  detail.addEventListener('cancel',event=>{event.preventDefault();dismissDetail();});
  document.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)return;
    const el=event.target.closest('[data-component],[data-service],[data-bundle],[data-related],[data-action]');
    if(!el)return;
    const item=byId.get(el.dataset.component || el.dataset.service || el.dataset.bundle || el.dataset.related);
    if(item){event.preventDefault();open(item,el);return;}
    if(el.dataset.action==='close-lead'){event.preventDefault();closeLead();return;}
    if(['levelup','project'].includes(el.dataset.action)){event.preventDefault();enter('#levelup',el);}
  });
  lead.addEventListener('cancel',event=>{event.preventDefault();closeLead();});
  lead.addEventListener('click',event=>{
    if(event.target!==lead)return;
    const b=lead.getBoundingClientRect();
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)closeLead();
  });

  $('#lead-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = new FormData(form),
      name = String(values.get('name')).trim(),
      email = String(values.get('email')).trim();
    draft = `Ciao Memento,\n\nsono ${name}.\n\nIl mio obiettivo: ${values.get('goal')}.\n${leadContext ? `Mi interessa: ${leadContext}.\n` : ''}${String(values.get('note')).trim() ? `\n${String(values.get('note')).trim()}\n` : ''}\nPotete rispondermi a ${email}.\n\nGrazie!\n${name}`;
    $('#email-link').href =
      `mailto:${catalogue.config.email}?subject=${encodeURIComponent('LevelUp — ' + (leadContext || values.get('goal')))}&body=${encodeURIComponent(draft)}`;
    $('#request-preview').textContent = draft;
    $('#lead-form').hidden = true;
    $('#lead-result').hidden = false;
    $('#copy-request').textContent = 'Copia richiesta';
    $('#email-link').focus({ preventScroll: true });
  });
  $('#edit-request').addEventListener('click', () => {
    $('#lead-form').hidden = false;
    $('#lead-result').hidden = true;
    $('#lead-goal').focus();
  });
  $('#copy-request').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft);
      $('#copy-request').textContent = 'Richiesta copiata';
    } catch {
      let written=false;
      const supply=event=>{
        if (!event.clipboardData) return;
        event.clipboardData.setData('text/plain',draft);
        event.preventDefault();written=true;
      };
      document.addEventListener('copy',supply,true);
      try {document.execCommand('copy');} catch {} finally {document.removeEventListener('copy',supply,true);}
      $('#copy-request').textContent=written?'Richiesta copiata':'Apri la richiesta con il pulsante email';

    }
  });
  return {open,route};
}
