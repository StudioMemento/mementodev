// Optional hand-off for the host. No cookies, network requests, identifiers,
// browsing history or message text. Nothing is retained by this module.
export function signal(step, source, channel) {
  const size=innerWidth<768?'small':innerWidth<1280?'medium':'large';
  const detail={step,source,size,lang:document.documentElement.lang};
  if(channel)detail.channel=channel;
  document.dispatchEvent(new CustomEvent('memento:funnel',{detail}));
}
export function observeJourney(){
  const page=document.documentElement.dataset.mementoNative;
  const direct=document.documentElement.hasAttribute('data-service-page');
  const source=page==='portfolio'?'project':page==='services'?'service':page;
  if(direct)signal('detail_view',source);
  let context=source;
  if(page==='start'){
    const q=new URLSearchParams(location.search);
    context=q.has('progetto')?'project':(q.has('ref')||q.has('servizio'))?'service':q.get('from')==='levelup'?'levelup':'start';
    signal('contact_view',context);
  }
  let started=false;
  function begin(){
    if(!started){started=true;signal('brief_start','levelup')}
  }
  document.addEventListener('input',e=>{if(e.target.id==='lead-message')begin()});
  document.addEventListener('click',event=>{
    if(event.defaultPrevented)return;
    const target=event.target;
    if(target.closest('.lead-options button'))begin();
    const link=target.closest('a[href]');
    if(!link)return;
    const isMail=link.protocol==='mailto:' || link.closest('.compose-panel');
    const channel=link.protocol==='tel:'?'phone':isMail?'email':link.hostname==='wa.me'?'whatsapp':'';
    if(channel){
      signal('contact_click',context,channel);
    }else if(link.matches('.project-quote a,.project-page-contact a,.answer-start,.home-invitation a,.mm-ready')){
      signal('contact_intent',source);
    }
  });
}
