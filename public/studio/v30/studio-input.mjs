// The same gesture owner handles both camera modes. Keep both touches until
// release, so lifting the first finger cannot turn a pinch into a camera drag.
export function studioInput(surface, takeOverview) {
  const pointers = new Map(), pending = [];
  let send, frame=0, pair=null, multi=false, mode='outside';
  const views = document.querySelectorAll('.switch button[data-view]');
  function emit(action,...args) {
    if (send) return send(action,...args);
    if (action==='view' || action==='reset') pending.length=0;
    pending.push([action,...args]);
  }
  function clearGesture() {
    if (frame) cancelAnimationFrame(frame);
    frame=0; pair=null; multi=false;
    const ids=[...pointers.keys()];
    pointers.clear();
    for(const id of ids) if(surface.hasPointerCapture?.(id)) surface.releasePointerCapture(id);
    delete surface.dataset.dragging;
  }
  function setView(view) {
    clearGesture();
    mode=view;
    surface.parentElement.dataset.view=mode;
    for(const button of views) button.setAttribute('aria-pressed',String(button.dataset.view===view));
  }
  const sample=()=>[...pointers.values()].map(({x,y})=>[x,y]);
  const distance=([[x,y],[a,b]])=>Math.hypot(a-x,b-y);
  function pinch() {
    if(frame) cancelAnimationFrame(frame);
    frame=0;
    if (!pair || pointers.size!==2) return;
    const now=sample(), previous=distance(pair), current=distance(now);
    const dx1=now[0][0]-pair[0][0], dx2=now[1][0]-pair[1][0];
    const pan=(dx1+dx2)/2, dy=(now[0][1]+now[1][1]-pair[0][1]-pair[1][1])/2;
    const spread=current-previous;
    if (mode==='inside' && dx1*dx2>0 && Math.abs(pan)>Math.max(Math.abs(dy)*1.25,Math.abs(spread)*1.4)) {
      emit('slide',-pan*3.1/Math.max(320,surface.clientWidth));
    } else if (previous>5 && current>5 && current!==previous) {
      emit(mode==='inside'?'pinch':'zoom',current/previous,mode==='outside');
    }
    pair=now;
  }
  function move(event) {
    const p=pointers.get(event.pointerId);
    if(!p) return;
    const dx=event.clientX-p.x, dy=event.clientY-p.y;
    p.x=event.clientX; p.y=event.clientY;
    if(pointers.size===2) {
      if(!frame) frame=requestAnimationFrame(pinch);
    } else if(pointers.size===1 && !multi && (dx||dy)) {
      const rate=Math.PI/Math.max(330,Math.min(800,surface.clientWidth*.68));
      if(event.shiftKey && mode==='inside') emit('slide',-dx*3.1/Math.max(320,surface.clientWidth));
      else emit('rotate',-dx*rate,(mode==='inside'?-dy:dy)*rate);
    }
  }
  function end(event) {
    const p=pointers.get(event.pointerId);
    if(!p) return;
    if(event.type==='pointerup' && (event.clientX!==p.x || event.clientY!==p.y)) move(event);
    if(pointers.size===2 && event.type==='pointerup') pinch();
    pointers.delete(event.pointerId);
    if(surface.hasPointerCapture?.(event.pointerId)) surface.releasePointerCapture(event.pointerId);
    pair=pointers.size===2?sample():null;
    if(!pointers.size) {clearGesture(); emit('release');}
  }
  surface.addEventListener('pointerdown',event=>{
    if(event.button!==0) return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    surface.setPointerCapture?.(event.pointerId);
    surface.focus({preventScroll:true});
    surface.dataset.dragging='true';
    multi ||= pointers.size>1;
    pair=pointers.size===2?sample():null;
    emit('touch');
  });
  surface.addEventListener('pointermove',move);
  for(const name of ['pointerup','pointercancel','lostpointercapture']) surface.addEventListener(name,end);
  for(const name of ['blur','pagehide']) window.addEventListener(name,clearGesture);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearGesture();});
  for(const name of ['gesturestart','gesturechange','gestureend']) surface.addEventListener(name,e=>e.preventDefault(),{passive:false});
  surface.addEventListener('wheel',e=>{
    e.preventDefault();
    const unit=e.deltaMode===1?16:e.deltaMode===2?surface.clientHeight:1;
    const value=Math.exp(-Math.max(-180,Math.min(180,e.deltaY*unit))*(e.ctrlKey ? .009 : .00155));
    emit(e.ctrlKey && mode==='inside'?'pinch':'zoom',value,mode==='outside');
  },{passive:false});
  surface.addEventListener('keydown',e=>{
    if (e.altKey||e.ctrlKey||e.metaKey) return;
    const step=e.shiftKey ? .16 : .078;
    switch(e.key.toLowerCase()){
      case 'arrowleft': emit('rotate',-step,0);break;
      case 'arrowright':emit('rotate',step,0);break;
      case 'arrowup':emit('rotate',0,step);break;
      case 'arrowdown':emit('rotate',0,-step);break;
      case '+':case '=':emit('zoom',1.2);break;
      case '-':emit('zoom',1/1.2);break;
      case 'home':emit('reset');break;
      default:return;
    }
    e.preventDefault();
  });
  for(const button of views) button.addEventListener('click',()=>{
    const view=button.dataset.view;
    emit(view===mode?'reset':'view',view);
  });
  document.getElementById('studio-retry').addEventListener('click',()=>emit('retry'));
  return {setView,takeOverview,clearGesture,connect(callback){
    send=callback;
    for(const args of pending.splice(0)) send(...args);
  }};
}
