/* TeroMapa2080Arranque 0.46.0 (12 dic 2026). Con ?ciudad=3d también empieza a bajar desde el inicio three.js y el modelo de Dieci con la textura del tema actual (antes empezaban después de los datos y los edificios tardaban en salir). Solo en Inicio. Con ?mapa=2080 recuerda el modo en la pestaña, precarga datos y carga tero-2080.js (mismo commit y SRI que el script TeroMapa2080 del pie: actualizar los dos juntos). ?mapa=0 lo apaga. Al volver a «/» desde otra página con el modo encendido agrega ?mapa=2080. Land, water y roads los precarga TeroMapa3DEspera. */
(function () {
  var C = '2cbbe6642b760d883be0ea5257c3ef2127039e9b', I = 'sha384-ZquUuJHVWox3U9/nJuG3ce5osGHSeQTV/suR2/mARykTh6GrtWPhWsYtRKU4elpN', B = 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@' + C + '/', K = 'tero2080modo', q = location.search, on = false;
  try {
    if (/[?&]mapa=0\b/.test(q)) { sessionStorage.removeItem(K); return; }
    if (/[?&]mapa=2080\b/.test(q)) { sessionStorage.setItem(K, '1'); on = true; }
    else if (sessionStorage.getItem(K) === '1' && location.pathname === '/') { history.replaceState(history.state, '', '/' + (q ? q + '&' : '?') + 'mapa=2080' + location.hash); on = true; }
  } catch (e) {}
  if (!on) { return; }
  ['bld9.json', 'proyectos.json'].forEach(function (f) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = B + 'data/' + f; document.head.appendChild(l); });
  if (/[?&]ciudad=3d\b/.test(q)) { var noche = false; try { noche = localStorage.getItem('tm3dTema') === 'noche'; } catch (e) {}
    var m = document.createElement('link'); m.rel = 'modulepreload'; m.crossOrigin = 'anonymous'; m.href = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'; document.head.appendChild(m);
    [['dieci-horneado.json', 'fetch'], ['dieci-horneado.bin', 'fetch'], [noche ? 'dieci-tarde.jpg' : 'dieci-dia.jpg', 'image']].forEach(function (f) { var l = document.createElement('link'); l.rel = 'preload'; l.as = f[1]; l.crossOrigin = 'anonymous'; l.setAttribute('fetchpriority', 'low'); l.href = B + 'data/' + f[0]; document.head.appendChild(l); }); }
  var s = document.createElement('script'); s.src = B + 'tero-2080.js'; s.integrity = I; s.crossOrigin = 'anonymous'; document.head.appendChild(s);
})();
