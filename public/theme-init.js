// Aplica el tema (claro/oscuro) antes de pintar la página, para que no parpadee.
// Va en un archivo propio (no en línea en el HTML) para que la CSP pueda
// prohibir los scripts en línea sin romper esto.
(function () {
  try {
    var t = localStorage.getItem('theme');
    var dark =
      t === 'dark' || ((!t || t === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
