function stepMarkup(){
 const art=['orb','threads','silk']
 const fields=['Cosa vuoi ottenere?','Quando partiamo?','Quanto vuoi investire?']
 return fields.map((f,i)=>'<li class="lead-slot"><article class="lead-card'+(i?' locked':'')+'" aria-labelledby="lead-'+i+'">'+
 '<div aria-hidden="true" class="lead-art"><img class="lead-ink" width="832" height="832" src="/levelup/assets/brief/'+art[i]+'.webp" loading="lazy" decoding="async" alt=""></div>'+
 '<h3 id="lead-'+i+'">'+f+'</h3>'+
 '<div role="group" aria-labelledby="lead-'+i+'" class="lead-options"></div>'+
 '</article></li>').join('')
}

// Shared markup and contact data. The surrounding page owns the content width.
const attribute = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
export function projectBrief(contact, onStart = false) {
  const width = onStart ? 'content-width' : 'page-width';
  const heading = onStart ? 'mm-chapter' : 'gradient-text fitted-heading';
  return `<section id="progetto" data-wa="${attribute(contact.whatsapp)}" data-mail="${attribute(contact.email)}" class="steps-section ${width}" aria-labelledby="steps-title">
      <div class="steps-sticky">
        <header class="section-heading"><h2 id="steps-title" class="${heading} chapter-title mm-type" data-fit><span class="fit-line chapter-phrase"><span>Partiamo dal</span> <span>tuo obiettivo!</span></span></h2></header>
        <div class="lead-visuals"><ol class="steps-grid" id="memento-percorso">${stepMarkup()}</ol></div>
      </div>
    </section>`;
}
