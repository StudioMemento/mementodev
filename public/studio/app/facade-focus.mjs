import {onFacade} from './facade.mjs';

// Camera gestures keep ownership of every drag, even if it starts on the display.
export function installFocus(studio, camera, contact, onChange){
  const en=document.documentElement.lang.startsWith('en');
  const label=en?'Studio details and opening hours':'Lo studio e gli orari';
  const launch=document.createElement('button');
  launch.className='facade-launch';
  launch.type='button';
  launch.textContent=label;
  launch.setAttribute('aria-haspopup','dialog');
  studio.after(launch);
  const panel=document.createElement('dialog');
  panel.className='facade-focus';panel.setAttribute('aria-labelledby','screen-title');
  panel.innerHTML=`
    <div class="facade-info">
      <div class="facade-mast">
        <span class="facade-wordmark" role="img" aria-label="Memento"></span>
        <button type="button" aria-label="${en?'Close':'Chiudi'}" autofocus>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14m0-14L5 19"/></svg>
        </button>
      </div>
      <h2 id="screen-title">${en?'The studio':'Lo studio'}</h2>
      <p class="facade-names">Gianluigi Rizzo ${en?'and':'e'} Nuruddin Bahar</p>
      <p>${en?'Visual identities, websites, 3D experiences, photography and video.':'Identità visive, siti web, esperienze 3D, fotografia e video.'}</p>
      <div class="facade-address">
        <p><strong>Piazza Trento 12</strong> · Maniago (PN)</p>
        <p>${en?'Mon – Fri':'Lun – Ven'} &nbsp; <strong>14–18</strong></p>
      </div>
      <a>${en?'Contact and opening hours':'Contatti e orari'} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20 20 4M6 4h14v14"/></svg></a>
    </div>`;
  panel.querySelector('a').href=contact?.href||(en?'/en/start/':'/start/');
  studio.parentElement.append(panel);
  const hit=(e)=>{
    const rect=studio.getBoundingClientRect();
    return studio.parentElement.dataset.phase==='ready'&&onFacade(camera,e.clientX-rect.left,e.clientY-rect.top);
  };
  function open(){
    if(panel.open)return;
    panel.showModal();
    panel.scrollTop=0;onChange(true);
  }
  let tap;
  studio.addEventListener('pointerdown',e=>{
    tap=e.isPrimary && e.button===0 && hit(e)?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  });
  studio.addEventListener('pointermove',e=>{
    if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>5)tap=null;
    if(e.buttons===0&&e.pointerType!=='touch')studio.toggleAttribute('data-screen',hit(e));
  },{passive:true});
  studio.addEventListener('pointerup',e=>{
    if(tap && tap.id===e.pointerId && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=5 && hit(e))open();
    tap=null;
  });
  studio.addEventListener('pointercancel',()=>{tap=null});
  studio.addEventListener('pointerleave',()=>studio.removeAttribute('data-screen'));
  studio.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&camera.mode==='outside'){e.preventDefault();open()}
  });
  launch.addEventListener('click',open);
  panel.querySelector('button').addEventListener('click',()=>panel.close());
  panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
  panel.addEventListener('close',()=>onChange(false));
  return panel;
}
