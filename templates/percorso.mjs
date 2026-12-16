export function stepMarkup(){
 const fields=['Cosa vuoi ottenere?','Quando partiamo?','Quanto vuoi investire?']
 return fields.map((f,i)=>`<li class="lead-slot"><article class="lead-card cut-frame mm-tab" aria-labelledby="lead-${i}">
 <div class="lead-ink" aria-hidden="true"></div>
 <h3 id="lead-${i}">${f}</h3>
 <div role="group" aria-labelledby="lead-${i}" class="lead-options"></div>
 </article></li>`).join('')
}
