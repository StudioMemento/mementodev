export function stepMarkup(){
 const art=['orb','threads','silk']
 const fields=['Cosa vuoi ottenere?','Quando partiamo?','Quanto vuoi investire?']
 return fields.map((f,i)=>'<li class="lead-slot"><article class="lead-card'+(i?' locked':'')+'" aria-labelledby="lead-'+i+'">'+
 '<div aria-hidden="true" class="lead-art"><img class="lead-ink" width="832" height="832" src="/levelup/assets/brief/'+art[i]+'.webp" loading="lazy" decoding="async" alt=""></div>'+
 '<h3 id="lead-'+i+'">'+f+'</h3>'+
 '<div role="group" aria-labelledby="lead-'+i+'" class="lead-options"></div>'+
 '</article></li>').join('')
}
