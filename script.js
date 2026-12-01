/* Both language versions and their navigation work without JavaScript. */
(() => {
  'use strict';
  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());
  const updateLanguageLinks = () => {
    document.querySelectorAll('.language-switch').forEach(link => {
      const destination = new URL(link.getAttribute('href'), window.location.href);
      destination.hash = window.location.hash;
      link.href = destination.href;
    });
  };
  updateLanguageLinks();
  window.addEventListener('hashchange', updateLanguageLinks);
})();

