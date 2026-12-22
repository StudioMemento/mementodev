// The last two faces use one silent video atlas. The same planes, sizes and
// occluders are used for rendering and picking. Coordinates are in metres.
export const reelScreens = [
  {face:[-5.85,2.38,-1.23,1.23,1,1], project:'food', title:'Memento Food', id:'KG1R-wqIudo'},
  {face:[.50,2.35,-6.10,1.23,0,2], project:'knives', title:'Memento Knives', id:'y7MlWmVYybM'}
];
export const reelAtlas = './reel-screens.mp4';
export const reelPoster = './reel-screens.webp';
export const reelIndexCount = reelScreens.length * 8 * 6;
export const youtubeReel = ({id}) =>
  'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&mute=1&playsinline=1&loop=1&playlist='+id+'&rel=0';

// The signage batch consists of four strips, each with a front and back
// rectangle. Freeze the seam at the right edge on the video screens.
export function setReelUV(uv) {
  let index=uv.length-64*reelScreens.length;
  for(let i=0;i<reelScreens.length;i++) {
    for(let strip=0;strip<4;strip++) for(let layer=0;layer<2;layer++) {
      for(let corner=0;corner<4;corner++) {
        const right=layer || corner===1 || corner===2;
        uv[index++]=(i+(right ? .992 : .008))/reelScreens.length;
        uv[index++]=.004+.992*(strip+(corner>=2?1:0))*.25;
      }
    }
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
  const source=new Image();
  let video,texture,shown=false,screenTime=-1,hasImage=false,playing=false,disposed=false,blocked=false;
  source.onload=()=>{if(!disposed) redraw();};
  source.src=new URL(reelPoster,import.meta.url).href;
  const sync=()=>{
    const active=shown && !document.hidden && !reduced.matches && !navigator.connection?.saveData &&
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
    const frame=video && playing && video.readyState>=2 ? video : source;
    if(frame===source && !source.naturalWidth) return null;
    const stamp=frame===video?Math.floor(video.currentTime*15):-2;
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
      source.onload=null;
      if(texture)gl.deleteTexture(texture);
    }
  };
}

// A full-size YouTube player is only mounted when the user chooses the
// corresponding screen. Closing the dialog destroys playback immediately.
export function reelViewer(surface,pause) {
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
    const player=document.createElement('iframe');
    player.title=item.title+' · YouTube';
    player.referrerPolicy='strict-origin-when-cross-origin';
    player.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
    player.allowFullscreen=true;
    player.src=youtubeReel(item);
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
  for(const [index,item] of reelScreens.entries()){
    const button=document.createElement('button');
    button.type='button';button.className='facade-launch reel-launch';
    button.setAttribute('aria-haspopup','dialog');
    button.textContent=(en?'Watch ':'Guarda ')+item.title+' · YouTube';
    button.addEventListener('click',()=>show(index));
    surface.after(button);
  }
  return {show,get open(){return dialog.open;}};
}
