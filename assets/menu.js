const menu = document.querySelector('details');
document.addEventListener('click', event => {
  if (!event.target.closest('summary')) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
