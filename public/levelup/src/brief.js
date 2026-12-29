import { mountBrief as mountProject } from '../../js/brief.mjs';
import { contactUrl } from './content.js';

// Only LevelUP forwards a draft to the contact page.
export function mountBrief(list) {
  const ready = document.querySelector('#contact-link');
  return mountProject(list, {forward(example, message) {
    const url = new URL(contactUrl(example));
    if (message) url.searchParams.set('idea', message);
    else url.searchParams.delete('idea');
    ready.href = url.href;
  }});
}
