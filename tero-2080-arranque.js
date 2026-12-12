/* TeroMapa2080Arranque 0.27.1 (12 dic 2026). Solo en Inicio. Con ?mapa=2080 recuerda el modo en la pestaña, precarga datos y carga tero-2080.js (mismo commit y SRI que el script TeroMapa2080 del pie: actualizar los dos juntos). ?mapa=0 lo apaga. Al volver a «/» desde otra página con el modo encendido agrega ?mapa=2080. Land, water y roads los precarga TeroMapa3DEspera. */
(function () {
  var C = 'c100499c05544b4b7335dcb2f9653e737f5d69ed', I = 'sha384-QiqXQrb5N6nEGH4MMQYJw8fbop5sO+t4DaxZyyC7YT0Y+O/f/J51eHZUWYNAW3yj', B = 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@' + C + '/', K = 'tero2080modo', q = location.search, on = false;
  try {
    if (/[?&]mapa=0\b/.test(q)) { sessionStorage.removeItem(K); return; }
    if (/[?&]mapa=2080\b/.test(q)) { sessionStorage.setItem(K, '1'); on = true; }
    else if (sessionStorage.getItem(K) === '1' && location.pathname === '/') { history.replaceState(history.state, '', '/' + (q ? q + '&' : '?') + 'mapa=2080' + location.hash); on = true; }
  } catch (e) {}
  if (!on) { return; }
  ['bld9.json', 'proyectos.json'].forEach(function (f) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = B + 'data/' + f; document.head.appendChild(l); });
  var s = document.createElement('script'); s.src = B + 'tero-2080.js'; s.integrity = I; s.crossOrigin = 'anonymous'; document.head.appendChild(s);
})();
