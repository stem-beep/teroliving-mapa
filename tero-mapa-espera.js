/* TERO Mapa 3D · cabecera de Inicio. Versión 1.2.2 (11 dic 2026).
   1) El mapa dibujado viejo (SVG y puntos) no se muestra ni se descarga.
   2) De día, mientras carga el 3D, se ve al instante una imagen liviana de la ciudad (data/poster-dia.jpg, 34 KB).
   3) Empieza a bajar MapLibre y los datos del mapa desde aquí, para que el módulo del pie los encuentre listos.
      Debe estar fijado al MISMO commit que tero-mapa.js para que las direcciones coincidan.
   4) Las fotos ocultas de Proyectos (img.zw-proj-foto, solo datos) se bajaban todas al abrir la página (unos 53 MB).
      Se cambian por un <span> con los mismos atributos: los scripts siguen leyendo su src y no se descarga nada.
   Respaldo y cómo volver atrás: pestaña Respaldos del documento vivo. */
(function () {
  var cs = document.currentScript, base = cs && cs.src ? cs.src.replace(/[^\/]*$/, '') : '';
  var dia = true;
  try { var q = (location.search.match(/[?&]mapa=(dia|noche)/) || [])[1]; dia = (q || localStorage.getItem('tm3dTema') || 'dia') === 'dia'; } catch (e) {}
  var s = document.createElement('style');
  s.textContent = '.zonas-widget .zw-map-stage{visibility:hidden !important;}.zonas-widget .zw-map-zoom{background-image:none !important;}' +
    (dia && base ? '.zonas-widget{background-color:#F3F1EC !important;background-image:url(' + base + 'data/poster-dia.jpg) !important;background-size:cover !important;background-position:center 60% !important;background-repeat:no-repeat !important;}' : '.zonas-widget{background-color:#1E1A1B;}');
  (document.head || document.documentElement).appendChild(s);
  function pre(href, as) {
    var l = document.createElement('link'); l.rel = 'preload'; l.href = href; l.as = as;
    if (as === 'fetch') { l.crossOrigin = 'anonymous'; }
    document.head.appendChild(l);
  }
  if (base && /\/teroliving-mapa@/.test(base) && document.head) {
    pre('https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js', 'script');
    if (dia) { pre(base + 'data/poster-dia.jpg', 'image'); }
    ['zonas.json', 'proyectos.json', 'land.geojson', 'water.geojson', 'roads.geojson', 'bld.json', 'iconos.json'].forEach(function (f) { pre(base + 'data/' + f, 'fetch'); });
  }
  function cambiar(img) {
    if (img.tagName !== 'IMG') { return; }
    var sp = document.createElement('span');
    for (var i = 0; i < img.attributes.length; i++) { sp.setAttribute(img.attributes[i].name, img.attributes[i].value); }
    sp.hidden = true;
    if (img.parentNode) { img.parentNode.replaceChild(sp, img); }
  }
  function barrer(root) { var l = (root.querySelectorAll ? root.querySelectorAll('img.zw-proj-foto') : []); for (var i = 0; i < l.length; i++) { cambiar(l[i]); } }
  if (window.MutationObserver) {
    var mo = new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var a = ms[i].addedNodes; for (var j = 0; j < a.length; j++) { var n = a[j]; if (n.nodeType !== 1) { continue; } if (n.tagName === 'IMG' && n.classList.contains('zw-proj-foto')) { cambiar(n); } else if (n.firstElementChild) { barrer(n); } } }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () { barrer(document); mo.disconnect(); });
  }
})();
