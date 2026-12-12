/* TeroMapa2080Arranque 0.54.0 (12 dic 2026). Solo en Inicio. ?mapa=2080 enciende el modo, ?mapa=0 lo apaga. Carga tero-2080.js (mismo commit y SRI que TeroMapa2080) y adelanta three.js y Dieci. */
(function () {
  var C = '7a961a6b1be62dbdcf2cf83424f40eb4758e1ba4', I = 'sha384-YSsLSVbHycYvod18GNr4auPeNYXEuLBCyrGcqfgCizW15SDmjDp4OqS/FHkj8vVM', B = 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@' + C + '/', K = 'tero2080modo', q = location.search, on = false;
  try {
    if (/[?&]mapa=0\b/.test(q)) { sessionStorage.removeItem(K); return; }
    if (/[?&]mapa=2080\b/.test(q)) { sessionStorage.setItem(K, '1'); on = true; }
    else if (sessionStorage.getItem(K) === '1' && location.pathname === '/') { history.replaceState(history.state, '', '/' + (q ? q + '&' : '?') + 'mapa=2080' + location.hash); on = true; }
  } catch (e) {}
  if (!on) { return; }
  ['bld9.json', 'proyectos.json'].forEach(function (f) { var l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = B + 'data/' + f; document.head.appendChild(l); });
  if (!/[?&]ciudad=0\b/.test(q)) { var noche = false; try { noche = localStorage.getItem('tm3dTema') === 'noche'; } catch (e) {}
    var m = document.createElement('link'); m.rel = 'modulepreload'; m.crossOrigin = 'anonymous'; m.href = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'; document.head.appendChild(m);
    [['dieci-horneado.json', 'fetch'], ['dieci-horneado.bin', 'fetch'], [noche ? 'dieci-tarde.jpg' : 'dieci-dia.jpg', 'image']].forEach(function (f) { var l = document.createElement('link'); l.rel = 'preload'; l.as = f[1]; l.crossOrigin = 'anonymous'; l.setAttribute('fetchpriority', 'low'); l.href = B + 'data/' + f[0]; document.head.appendChild(l); }); }
  var s = document.createElement('script'); s.src = B + 'tero-2080.js'; s.integrity = I; s.crossOrigin = 'anonymous'; document.head.appendChild(s);
})();
