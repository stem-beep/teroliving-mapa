/* TeroMapa2080Arranque 0.34.0 (12 dic 2026). Solo en Inicio. Con ?mapa=2080 recuerda el modo en la pestaña, precarga datos y carga tero-2080.js (mismo commit y SRI que el script TeroMapa2080 del pie: actualizar los dos juntos). ?mapa=0 lo apaga. Al volver a «/» desde otra página con el modo encendido agrega ?mapa=2080. Land, water y roads los precarga TeroMapa3DEspera. */
(function () {
  var C = '8e54bc5267a3ae3fbaf745a74f43c783e2ea928c', I = 'sha384-3pLwCrwQMLKSxiXqEBJuo20w9eeakJ4XQTnHxp1TYF8TeC4mjHsF/fsUKd7vzOPq', B = 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@' + C + '/', K = 'tero2080modo', q = location.search, on = false;
  try {
    if (/[?&]mapa=0\b/.test(q)) { sessionStorage.removeItem(K); return; }
    if (/[?&]mapa=2080\b/.test(q)) { sessionStorage.setItem(K, '1'); on = true; }
    else if (sessionStorage.getItem(K) === '1' && location.pathname === '/') { history.replaceState(history.state, '', '/' + (q ? q + '&' : '?') + 'mapa=2080' + location.hash); on = true; }
  } catch (e) {}
  if (!on) { return; }
  ['bld9.json', 'proyectos.json'].forEach(function (f) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = B + 'data/' + f; document.head.appendChild(l); });
  var s = document.createElement('script'); s.src = B + 'tero-2080.js'; s.integrity = I; s.crossOrigin = 'anonymous'; document.head.appendChild(s);
})();
