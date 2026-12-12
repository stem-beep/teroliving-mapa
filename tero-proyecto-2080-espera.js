/* TeroProyecto2080Espera 0.1.0: oculta la ficha vieja antes de pintar cuando TeroProyecto2080 va a correr */
(function () {
  var q = location.search, on = /[?&](mapa|ficha)=2080\b/.test(q);
  try { if (/[?&]mapa=0\b/.test(q)) { return; } if (!on) { on = sessionStorage.getItem('tero2080modo') === '1'; } } catch (e) {}
  if (!on) { return; }
  var r = document.documentElement; r.classList.add('p2080-espera');
  var s = document.createElement('style'); s.textContent = 'html.p2080-espera body{opacity:0!important}html.p2080-espera{background:#151314}';
  document.head.appendChild(s);
  setTimeout(function () { if (!window.__tero2080p) { r.classList.remove('p2080-espera'); } }, 4000);
})();
