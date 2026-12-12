/* TeroMapa2080Arranque 0.33.1 (12 dic 2026). Solo en Inicio. Con ?mapa=2080 recuerda el modo en la pestaña, precarga datos y carga tero-2080.js (mismo commit y SRI que el script TeroMapa2080 del pie: actualizar los dos juntos). ?mapa=0 lo apaga. Al volver a «/» desde otra página con el modo encendido agrega ?mapa=2080. Land, water y roads los precarga TeroMapa3DEspera. */
(function () {
  var C = '54ec6a594eed0da4c9022400310e5c748475d740', I = 'sha384-Eps1KixNae2tQeUVBDIJ96vgwAM0NSGub4AUgI/Bi37Wag4e+IcsWMNqLSRePNGZ', B = 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@' + C + '/', K = 'tero2080modo', q = location.search, on = false;
  try {
    if (/[?&]mapa=0\b/.test(q)) { sessionStorage.removeItem(K); return; }
    if (/[?&]mapa=2080\b/.test(q)) { sessionStorage.setItem(K, '1'); on = true; }
    else if (sessionStorage.getItem(K) === '1' && location.pathname === '/') { history.replaceState(history.state, '', '/' + (q ? q + '&' : '?') + 'mapa=2080' + location.hash); on = true; }
  } catch (e) {}
  if (!on) { return; }
  ['bld9.json', 'proyectos.json'].forEach(function (f) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = B + 'data/' + f; document.head.appendChild(l); });
  var s = document.createElement('script'); s.src = B + 'tero-2080.js'; s.integrity = I; s.crossOrigin = 'anonymous'; document.head.appendChild(s);
})();
