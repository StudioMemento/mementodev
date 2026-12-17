export function stepMarkup(){
 const fields=['Cosa vuoi ottenere?','Quando partiamo?','Quanto vuoi investire?']
 return fields.map((f,i)=>'<li class="lead-slot"><article class="lead-card" aria-labelledby="lead-'+i+'">'+
 '<canvas class="lead-ink" width="720" height="280" aria-hidden="true"></canvas>'+
 '<span class="lead-index" aria-hidden="true">0'+(i+1)+'</span>'+
 '<h3 id="lead-'+i+'">'+f+'</h3>'+
 '<div role="group" aria-labelledby="lead-'+i+'" class="lead-options"></div>'+
 '</article></li>').join('')
}
