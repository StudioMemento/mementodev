const dialog = document.querySelector('#legal-dialog');
let opener;
document.querySelector('.legal-row').addEventListener('click', event => {
  const button = event.target.closest('button[data-legal]');
  if (!button) return;
  opener = button;
  for (const section of dialog.querySelectorAll('[data-policy-panel]')) section.hidden = section.dataset.policyPanel !== button.dataset.legal;
  dialog.setAttribute('aria-label', button.textContent);
  dialog.showModal();
  dialog.querySelector('section:not([hidden]) h2').focus({preventScroll:true});
});
dialog.querySelector('[data-legal-close]').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const r = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
});
dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
