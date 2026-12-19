/* =============================================================
   HERRAMIENTAS · cada tarjeta carga su código la primera vez que se abre,
   así la página no baja todo de golpe. El código de cada herramienta vive en
   js/herramientas/ (fuentes en scripts/herramientas/, ver README).
   ============================================================= */
(() => {
  const cargadas = new Set();
  const cargar = {
    corone: () => new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = 'js/herramientas/corone.js'; s.onload = ok; s.onerror = mal;
      document.body.append(s);
    }),
    papa: () => import('./herramientas/papa.js'),
    'unir-pdf': () => import('./herramientas/unir-pdf.js'),
    'imagen-pdf': () => import('./herramientas/imagen-pdf.js'),
  };

  function alAbrir(d) {
    const id = d.dataset.herramienta;
    if (!d.open || cargadas.has(id)) return;
    cargadas.add(id);
    cargar[id]?.().catch(() => cargadas.delete(id));   // si falla la red, reintenta al volver a abrir
  }
  document.querySelectorAll('details.herramienta').forEach((d) => d.addEventListener('toggle', () => alAbrir(d)));

  // Enlaces directos (herramientas.html#unir-pdf) abren su tarjeta
  function desdeHash() {
    const d = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (d instanceof HTMLDetailsElement && d.classList.contains('herramienta')) { d.open = true; alAbrir(d); }
  }
  addEventListener('hashchange', desdeHash);
  desdeHash();
})();
