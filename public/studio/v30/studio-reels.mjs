import {studioLite} from './studio-quality.mjs';
// The same five studio films as LevelUp, in the order of the columns in
// the small silent preview strip. No YouTube data is sampled by WebGL.
export const films=[
  {project:'food',title:'Memento Food',id:'KG1R-wqIudo'},
  {project:'knives',title:'Memento Knives',id:'y7MlWmVYybM'},
  {project:'footwear-phonk',title:'PHONK',id:'nN6Ejp5H0yA'},
  {project:'via-roma',title:'Pizzeria Via Roma',id:'ZJRsHkCyyec'},
  {project:'studio-velo',title:'Turning a blank canvas into an experience',id:'MudAfTyoa00'}
];
// Centre, width, face direction and film column, shared by both renderers,
// the embedded player and the pointer ray. The displays are twice as tall.
export const reelScreens=[
 [4.76,-.24,-6.25,1.45,0,4], [-5.61,-.22,4.19,1.42,1,2],
 [11.28,-1.03,-.07,1.85,0,3], [-5.79,1.23,8.45,1.71,1,1],
 [-8.52,-2.75,-1.68,.78,0,3], [-1.95,-2.85,-9.61,.74,1,2],
 [1.71,-2.38,-8.35,.8,0,0], [-7.73,-2.94,-4.21,.84,1,4],
 [-12.78,-1.84,3.23,1.14,1,1], [3.08,-1.92,-12.3,1.01,0,3],
 [-5.65,1.84,-5.42,1.41,1,0], [-.29,1.78,-4.8,1.37,0,1]
].map(face=>({...films[face[5]],face}));
export const reelAtlas='./reel-screens.mp4';
export const reelPoster='./reel-screens.webp';
export const reelIndexCount=reelScreens.length*6;
export const youtubeReel=({id})=>
  'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&mute=1&playsinline=1&loop=1&playlist='+id+'&rel=0';

// A single quad per screen. Leave a small guard band to avoid adjacent
// films bleeding into one another in mips on oblique viewing angles.
export function setReelUV(uv, time=0, video=false) {
  let n=0;
  for(let i=0;i<reelScreens.length;i++){
    const col=reelScreens[i].face[5];
    const row=(Math.floor(time*1.35)+i*3+1)%8;
    const top=video ? .012 : (row+.012)/8, bottom=video ? .988 : (row+.988)/8;
    const a=(col+.055)/films.length, b=(col+.945)/films.length;
    uv[n++]=a;uv[n++]=top;uv[n++]=b;uv[n++]=top;
    uv[n++]=b;uv[n++]=bottom;uv[n++]=a;uv[n++]=bottom;
  }
}
export function screensInView(view) {
  if(view.mode!=='outside') return false;
  const dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z;
  for(const {face:[cx,cy,cz,size,side]} of reelScreens) {
    const x=cx-view.eye[0], y=cy-view.eye[1], z=cz-view.eye[2];
    if((side?x:z)>=0) continue;
    const depth=-dot(view.forward,x,y,z);
    if(depth<=0) continue;
    const half=view.opticalBase+view.opticalSlope*depth;
    if(Math.abs(dot(view.right,x,y,z)) < half*view.width/view.height+size*.6 &&
       Math.abs(dot(view.up,x,y,z)) < half+size*1.1) return true;
  }
  return false;
}

export function reelTexture(gl,redraw) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const controller=new AbortController(), options={signal:controller.signal};
  let video,texture,shown=false,screenTime=-1,hasImage=false,playing=false,disposed=false,blocked=false;
  const sync=()=>{
    const active=shown && !document.hidden && !reduced.matches && !studioLite &&
      !document.documentElement.hasAttribute('data-mm-modal') && !disposed && !blocked;
    if(playing===active) return;
    playing=active;
    if(!active) {video?.pause();return;}
    if(!video) {
      video=document.createElement('video');
      video.defaultMuted=video.muted=video.loop=video.playsInline=true;
      video.setAttribute('muted','');
      video.setAttribute('playsinline','');
      video.disablePictureInPicture=true;
      video.addEventListener('loadeddata',redraw,options);
      video.addEventListener('error',()=>{blocked=true;sync();},options);
      video.src=new URL(reelAtlas,import.meta.url).href;
    }
    video.play()?.catch(error=>{
      if(error.name==='AbortError'||disposed) return;
      blocked=true; sync();
      if(error.name==='NotAllowedError') document.addEventListener('pointerdown',()=>{
        blocked=false; sync();
      },{...options,once:true});
    });
  };
  function visible(value) {
    if(value!==shown) {shown=value; sync();}
  }
  for(const event of ['visibilitychange','memento:modal-visibility']) document.addEventListener(event,sync,options);
  reduced.addEventListener?.('change',()=>{sync();redraw();},options);
  window.addEventListener('pagehide',()=>visible(false),options);
  function bind(camera) {
    visible(screensInView(camera));
    if(!shown) return null;
    if(!playing||!video||video.readyState<2)return null;
    const frame=video,stamp=Math.floor(video.currentTime*15);
    if(texture && hasImage && stamp===screenTime) return texture;
    if(!texture) {
      texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    } else gl.bindTexture(gl.TEXTURE_2D,texture);
    try {
      if(!hasImage) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,frame);
      else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,frame);
      gl.generateMipmap(gl.TEXTURE_2D);
      hasImage=true; screenTime=stamp;
    } catch {
      blocked=true; sync();
      return hasImage?texture:null;
    }
    return texture;
  }
  return {
    visible,bind,
    dispose(){
      disposed=true; controller.abort(); sync();
      if(video){video.removeAttribute('src');video.load();}
      if(texture)gl.deleteTexture(texture);
    }
  };
}

// A full-size YouTube player is only mounted when the user chooses the
// corresponding screen. Closing the dialog destroys playback immediately.
export function reelViewer(surface,pause,camera,hitTest) {
  const clearWall=attachScreens(surface,camera,hitTest);
  const en=document.documentElement.lang.startsWith('en');
  const dialog=document.createElement('dialog');
  dialog.className='studio-film';
  const close=document.createElement('button');
  close.type='button';
  close.className='mm-dismiss';
  close.setAttribute('aria-label',en?'Close reel':'Chiudi reel');
  const stage=document.createElement('div');
  stage.className='studio-film-stage';
  const direct=document.createElement('a');
  direct.target='_blank';direct.rel='noopener noreferrer';
  dialog.append(stage,direct,close);
  surface.parentElement.append(dialog);
  const show=index=>{
    const item=reelScreens[index];
    if(!item||dialog.open)return;
    clearWall();
    const player=playerFor(item);
    direct.href='https://www.youtube.com/shorts/'+item.id;
    direct.textContent=item.title+' · YouTube ↗';
    dialog.setAttribute('aria-label',player.title);
    stage.replaceChildren(player);
    dialog.showModal();
    pause(true);
    close.focus({preventScroll:true});
  };
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{stage.replaceChildren();pause(false);surface.focus({preventScroll:true});});
  const listed=new Set();
  for(const [index,item] of reelScreens.entries()){
    if(listed.has(item.id))continue;
    listed.add(item.id);
    const button=document.createElement('button');
    button.type='button';button.className='facade-launch reel-launch';
    button.setAttribute('aria-haspopup','dialog');
    button.textContent=(en?'Watch ':'Guarda ')+item.title+' · YouTube';
    button.addEventListener('click',()=>show(index));
    surface.after(button);
  }
  return {show,get open(){return dialog.open;}};
}

// Orthographic projection maps a wall to an exact parallelogram. Fit a single
// official player only on a settled, unobstructed screen at native CSS size.
// Smaller faces keep the depth-tested low-bandwidth city preview underneath.
export function screenProjection(view,index){
  if(view.mode!=='outside'||!view.opticalBase||view.opticalSlope)return null;
  const [x,y,z,w,side]=reelScreens[index].face;
  const scale=view.height/(2*view.opticalBase);
  const a=x-view.eye[0], b=y-view.eye[1], c=z-view.eye[2];
  const dot=k=>a*k[0]+b*k[1]+c*k[2];
  const dx=w*scale*(side?-view.right[2]:view.right[0]);
  const dy=w*scale*(side?view.up[2]:-view.up[0]);
  const h=2*w*scale*view.up[1];
  if(dx<=0||-dot(view.forward)<.04)return null;
  const cx=view.width/2+scale*dot(view.right);
  const cy=view.height/2-scale*dot(view.up);
  return {x:cx-dx/2,y:cy-(h+dy)/2,dx,dy,h,cx,cy};
}
function playerFor(item){
  const player=document.createElement('iframe');
  player.title=item.title+' · YouTube';
  player.referrerPolicy='strict-origin-when-cross-origin';
  player.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
  player.allowFullscreen=true;
  player.src=youtubeReel(item);
  return player;
}
export function attachScreens(surface,camera,hitTest){
  let pending=0,frame=null,signature='',lastView;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const clear=()=>{
    clearTimeout(pending);pending=0;
    frame?.remove();frame=null;signature='';
  };
  const enabled=()=>!quiet.matches&&!studioLite&&!document.hidden&&
    !document.documentElement.hasAttribute('data-mm-modal')&&camera.mode==='outside'&&
    surface.parentElement.dataset.phase==='ready'&&!surface.dataset.dragging;
  const choose=view=>{
    if(!enabled()||!view||view.mode!=='outside')return;
    const bar=document.querySelector('.studio-controls').getBoundingClientRect();
    let best=null,area=0;
    for(let i=0;i<reelScreens.length;i++){
      const rect=screenProjection(view,i);
      if(!rect)continue;
      const {x,y,dx,dy,h}=rect;
      if(dx<200||h<200||dx*h<=area||x<4||x+dx>view.width-4||
         y+Math.min(0,dy)<92||y+h+Math.max(0,dy)>view.height-85)continue;
      if(x<bar.right&&x+dx>bar.left&&y+h+Math.max(0,dy)>bar.top)continue;
      const samples=[.01,.5,.99];
      if(!samples.every(u=>samples.every(v=>hitTest(x+u*dx,y+u*dy+h*v)==='reel/'+i)))continue;
      area=dx*h;best={...rect,i};
    }
    if(!best||!enabled())return;
    const {x,y,dx,dy,h,i}=best;
    frame=playerFor(reelScreens[i]);
    frame.className='wall-film';
    frame.style.width=dx+'px';frame.style.height=h+'px';
    frame.style.transform='matrix(1,'+dy/dx+',0,1,'+x+','+y+')';
    frame.addEventListener('error',()=>{frame?.remove();frame=null},{once:true});
    surface.parentElement.append(frame);
  };
  function update(view){
    lastView=view;
    if(!enabled()||view.mode!=='outside'||view.height*1.61<400*view.opticalBase){
      if(frame||pending)clear();
      return;
    }
    const key=[view.width,view.height,view.yaw,view.pitch,view.opticalBase,...view.eye].join(',');
    if(key===signature)return;
    clear();signature=key;
    pending=setTimeout(()=>{pending=0;choose(lastView)},700);
  }
  const restart=()=>{clear();if(lastView)update(lastView);};
  camera.wallVideo=update;
  surface.addEventListener('pointerdown',clear);
  surface.addEventListener('pointerup',restart);
  window.addEventListener('pagehide',clear);
  window.addEventListener('resize',clear);
  document.addEventListener('memento:modal-visibility',restart);
  document.addEventListener('visibilitychange',restart);
  quiet.addEventListener?.('change',restart);
  return clear;
}
