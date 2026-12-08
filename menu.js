'use strict';

// Navegação progressivamente aprimorada: sem JS, os links continuam visíveis.
(() => {
  const header = document.querySelector('.topbar');
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('main-menu');
  if (!header || !toggle || !menu) return;

  const desktop = window.matchMedia('(min-width: 1240px)');
  const wideFilters = window.matchMedia('(min-width: 768px)');
  const filters = document.getElementById('filter-disclosure');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  function setOpen(open, restoreFocus = false) {
    const expanded = open && !desktop.matches;
    header.toggleAttribute('data-menu-open', expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    if (!expanded && restoreFocus && !desktop.matches) toggle.focus();
  }

  toggle.hidden = false;
  header.setAttribute('data-menu-ready', '');
  toggle.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('click', event => {
    if (event.target.closest('.toplink')) setOpen(false, menu.contains(document.activeElement));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      setOpen(false, true);
    }
  });
  document.addEventListener('click', event => {
    if (isOpen() && !header.contains(event.target)) setOpen(false, menu.contains(document.activeElement));
  });
  desktop.addEventListener('change', () => setOpen(false));
  if (filters) {
    filters.open = wideFilters.matches;
    wideFilters.addEventListener('change', event => { filters.open = event.matches; });
  }
})();
