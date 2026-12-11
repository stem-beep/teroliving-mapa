/* TERO Mapa 3D · cabecera de Inicio. Versión 1.5.0 (11 dic 2026).
   1) El mapa dibujado viejo (SVG y puntos) no se muestra ni se descarga.
   2) De día, mientras carga el 3D, el fondo es claro y liso (sin imagen fija: TJ la vio como mala carga).
   3) Empieza a bajar MapLibre y los datos del mapa desde aquí, para que el módulo del pie los encuentre listos.
      Debe estar fijado al MISMO commit que tero-mapa.js para que las direcciones coincidan.
   4) Las fotos ocultas de Proyectos (img.zw-proj-foto, solo datos) se bajaban todas al abrir la página (unos 53 MB).
      Se cambian por un <span> con los mismos atributos: los scripts siguen leyendo su src y no se descarga nada.
   5) Intro de entrada (TJ, 11 dic 2026: «quiero un efecto cuando se ingresa a la página web»). TJ eligió la A: es la
      predeterminada, una vez por sesión (misma marca teroIntroSeen que la intro vieja #tero-intro, que queda oculta).
      ?intro=a o ?intro=b la muestran siempre; ?intro=x deja la vieja. Conserva el aviso de versión (.zw-ver, lo pone TeroVersionIntro). A: el logo aparece y la pantalla se abre en un círculo
      mientras el logo vuela a su lugar en el menú. B: el título aparece palabra por palabra y la pantalla sube como un telón.
      En los dos, la ciudad entra volando justo cuando se abre (tero-mapa.js espera el evento tero:intro-sale).
   Respaldo y cómo volver atrás: pestaña Respaldos del documento vivo. */
(function () {
  var cs = document.currentScript, base = cs && cs.src ? cs.src.replace(/[^\/]*$/, '') : '';
  var dia = true;
  try { var q = (location.search.match(/[?&]mapa=(dia|noche)/) || [])[1]; dia = (q || localStorage.getItem('tm3dTema') || 'dia') === 'dia'; } catch (e) {}
  var s = document.createElement('style');
  s.textContent = '.zonas-widget .zw-map-stage{visibility:hidden !important;}.zonas-widget .zw-map-zoom{background-image:none !important;}' +
    (dia && base ? '.zonas-widget{background-color:#F3F1EC !important;}' : '.zonas-widget{background-color:#1E1A1B;}');
  (document.head || document.documentElement).appendChild(s);
  function pre(href, as) {
    var l = document.createElement('link'); l.rel = 'preload'; l.href = href; l.as = as;
    if (as === 'fetch') { l.crossOrigin = 'anonymous'; }
    document.head.appendChild(l);
  }
  if (base && /\/teroliving-mapa@/.test(base) && document.head) {
    pre('https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js', 'script');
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
  /* 5) Intro de entrada */
  var ik = (location.search.match(/[?&]intro=([abx])/) || [])[1] || null;
  if (ik === 'x') { ik = null; } else if (!ik) {
    ik = 'a';
    /* Revisión (11 dic 2026): quien vuelve (comprador que repite) no tiene que esperar la intro. Se ve una vez cada 30 días. */
    try { var vis = +localStorage.getItem('teroIntroVisto') || 0; if (sessionStorage.getItem('teroIntroSeen') || Date.now() - vis < 30 * 864e5) { ik = null; try { sessionStorage.setItem('teroIntroSeen', '1'); } catch (e2) {} (document.head || document.documentElement).appendChild(Object.assign(document.createElement('style'), { textContent: '#tero-intro{display:none !important;}' })); } } catch (e) {}
  }
  if (ik) { try { sessionStorage.setItem('teroIntroSeen', '1'); localStorage.setItem('teroIntroVisto', String(Date.now())); } catch (e) {} }
  var rm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (/[?&]mapa=2080\b/.test(location.search)) { ik = null; }
  if (ik && !rm && base) { try { introStart(ik); } catch (e) {} }
  function introStart(k) {
    var I = window.__teroIntro = { k: k, salio: false };
    var bg = dia ? '#FFFFFF' : '#231F20', ink = dia ? '#231F20' : '#FFFFFF', sub = dia ? '#6F7175' : 'rgba(255,255,255,.72)', acc = dia ? '#2E6B45' : '#54B772';
    var ez = 'cubic-bezier(.76,0,.24,1)';
    var st = document.createElement('style');
    st.textContent = '#tero-intro{display:none !important;}' +
      '.tero-in{position:fixed;inset:0;z-index:10000;overflow:hidden;font-family:"Nunito Sans",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;}' +
      '.tero-in .ti-c{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 28px;}' +
      '.tero-in .ti-ey{font-weight:700;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:' + sub + ';}' +
      /* A: círculo que se abre */
      '.tero-in.a{background:transparent;}' +
      '.tero-in.a .ti-hole{position:absolute;left:50%;top:50%;width:0;height:0;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 160vmax ' + bg + ';transition:width .95s ' + ez + ',height .95s ' + ez + ';}' +
      '.tero-in.a.sale .ti-hole{width:300vmax;height:300vmax;}' +
      '.tero-in.a .ti-logo{width:64px;height:74px;object-fit:contain;opacity:0;transform:scale(.94);transition:opacity .5s ease,transform .7s cubic-bezier(.2,.7,.2,1);}' +
      '.tero-in.a.ve .ti-logo{opacity:1;transform:none;}' +
      '.tero-in.a .ti-logo.vuela{position:fixed;margin:0;transform:none;transition:left .8s ' + ez + ',top .8s ' + ez + ',width .8s ' + ez + ',height .8s ' + ez + ';}' +
      '.tero-in.a .ti-line{width:72px;height:1px;margin:26px 0 16px;background:' + (dia ? 'rgba(35,31,32,.12)' : 'rgba(255,255,255,.18)') + ';overflow:hidden;opacity:0;transition:opacity .4s ease .15s;}' +
      '.tero-in.a .ti-line i{display:block;height:100%;width:100%;background:' + acc + ';transform-origin:left;transform:scaleX(0);transition:transform 1.4s cubic-bezier(.1,.6,.2,1);}' +
      '.tero-in.a.ve .ti-line{opacity:1;}.tero-in.a.ve .ti-line i{transform:scaleX(.8);}.tero-in.a.listo .ti-line i{transform:scaleX(1);transition-duration:.35s;}' +
      '.tero-in.a .ti-ey{opacity:0;transform:translateY(6px);transition:opacity .5s ease .25s,transform .6s cubic-bezier(.2,.7,.2,1) .25s;}' +
      '.tero-in.a.ve .ti-ey{opacity:1;transform:none;}' +
      '.tero-in.a .ti-ver{margin-top:10px;font-size:10px;letter-spacing:.08em;color:' + sub + ';opacity:0;transition:opacity .5s ease .35s;}.tero-in.a.ve .ti-ver{opacity:.7;}' +
      '.tero-in.a.sale .ti-line,.tero-in.a.sale .ti-ey,.tero-in.a.sale .ti-ver{opacity:0;transition:opacity .3s ease;}' +
      /* B: título palabra por palabra y telón que sube */
      '.tero-in.b .ti-panel{position:absolute;inset:0;background:' + bg + ';transition:transform 1.2s ' + ez + ';will-change:transform;}' +
      '.tero-in.b.sale .ti-panel{transform:translateY(-100%);}' +
      '.tero-in.b .ti-panel:after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:' + acc + ';transform:scaleX(0);transform-origin:left;transition:transform 2.4s cubic-bezier(.1,.6,.2,1) .3s;}' +
      '.tero-in.b.ve .ti-panel:after{transform:scaleX(.8);}.tero-in.b.listo .ti-panel:after{transform:scaleX(1);transition-duration:.35s;transition-delay:0s;}' +
      '.tero-in.b .ti-ey{opacity:0;transition:opacity .8s ease .1s;}.tero-in.b.ve .ti-ey{opacity:1;}' +
      '.tero-in.b .ti-h{margin:18px 0 0;max-width:15em;font-family:Fraunces,Georgia,serif;font-weight:300;font-size:clamp(30px,7.4vw,58px);line-height:1.08;letter-spacing:-.01em;color:' + ink + ';}' +
      '.tero-in.b .ti-h em{font-style:italic;color:' + acc + ';}' +
      '.tero-in.b .ti-w{display:inline-block;opacity:0;transform:translateY(.42em);transition:opacity .7s ease,transform .9s cubic-bezier(.2,.7,.2,1);}' +
      '.tero-in.b.ve .ti-w{opacity:1;transform:none;}' +
      '.tero-in.b.sale .ti-c{opacity:0;transform:translateY(calc(-50% - 40px));transition:opacity .6s ease,transform 1s ' + ez + ';}';
    (document.head || document.documentElement).appendChild(st);
    var el = document.createElement('div'); el.className = 'tero-in ' + k; el.setAttribute('aria-hidden', 'true');
    var t0 = Date.now(), MIN = k === 'a' ? 1100 : 2000, MAX = 3200, salido = false, listo = !!window.__tm3dListo;
    if (k === 'a') {
      el.innerHTML = '<div class="ti-hole"></div><div class="ti-c"><img class="ti-logo" alt=""><div class="ti-line"><i></i></div><div class="ti-ey">TERO Living · Panamá</div><div class="zw-ver ti-ver">Versión 1.1</div></div>';
    } else {
      el.innerHTML = '<div class="ti-panel"><div class="ti-c"><div class="ti-ey">Panamá, zona por zona</div><div class="ti-h">Encuentra dónde <em>invertir</em>, no solo dónde vivir</div></div></div>';
    }
    document.documentElement.appendChild(el);
    function palabras() {
      /* El texto sale del título real de la página si ya está; si no, del de hoy (11 dic 2026) */
      var ov = document.querySelector('.zonas-widget .hero-overlay'), h = el.querySelector('.ti-h'), ey = el.querySelector('.ti-ey');
      if (ov) {
        var e1 = ov.querySelector('.hero-eyebrow'), h1 = ov.querySelector('.hero-title');
        if (e1 && e1.textContent.trim()) { ey.textContent = e1.textContent.trim(); }
        if (h1) { var c = h1.cloneNode(true); var x = c.querySelectorAll('span'); for (var j = 0; j < x.length; j++) { x[j].parentNode.removeChild(x[j]); } if (c.textContent.trim()) { h.innerHTML = c.innerHTML; } }
      }
      var n = 0;
      (function wrap(node) {
        var kids = [].slice.call(node.childNodes);
        kids.forEach(function (ch) {
          if (ch.nodeType === 3) {
            var parts = ch.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
            parts.forEach(function (p) {
              if (!p) { return; }
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
              var s = document.createElement('span'); s.className = 'ti-w'; s.textContent = p; s.style.transitionDelay = (0.35 + n++ * 0.11) + 's'; frag.appendChild(s);
            });
            node.replaceChild(frag, ch);
          } else if (ch.nodeType === 1) { wrap(ch); }
        });
      })(h);
    }
    function mostrar() { requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('ve'); }); }); }
    var tries = 0;
    (function prep() {
      if (k === 'a') {
        var nl = document.querySelector('.nav-logo-img'), lg = el.querySelector('.ti-logo');
        if (nl && nl.getAttribute('src')) { lg.src = nl.currentSrc || nl.getAttribute('src'); if (lg.complete) { mostrar(); } else { lg.onload = lg.onerror = mostrar; setTimeout(mostrar, 600); } return; }
        if (++tries > 40) { lg.style.display = 'none'; mostrar(); return; }
      } else {
        if (document.querySelector('.zonas-widget .hero-overlay .hero-title') || ++tries > 12) { palabras(); mostrar(); return; }
      }
      setTimeout(prep, 25);
    })();
    /* El aviso de versión sigue al de la intro vieja si cambia */
    var vt = setInterval(function () { var o = document.querySelector('#tero-intro .zw-ver'), v = el.querySelector('.ti-ver'); if (o && v && o.textContent.trim()) { v.textContent = o.textContent.trim(); } }, 200);
    setTimeout(function () { clearInterval(vt); }, 4000);
    function salir() {
      if (salido) { return; } salido = true; I.salio = true; I.t = Math.round(performance.now());
      el.classList.add('listo');
      setTimeout(function () {
        if (k === 'a') {
          var lg = el.querySelector('.ti-logo'), nl = document.querySelector('.nav-logo-img');
          var to = nl && nl.getBoundingClientRect();
          if (to && to.width && to.height && lg.style.display !== 'none') {
            var fr = lg.getBoundingClientRect();
            /* Se saca del contenedor centrado (tiene transform y desviaría el position:fixed) */
            el.appendChild(lg);
            lg.style.left = fr.left + 'px'; lg.style.top = fr.top + 'px'; lg.style.width = fr.width + 'px'; lg.style.height = fr.height + 'px';
            lg.classList.add('vuela'); void lg.offsetWidth;
            lg.style.left = to.left + 'px'; lg.style.top = to.top + 'px'; lg.style.width = to.width + 'px'; lg.style.height = to.height + 'px';
          } else { lg.style.opacity = '0'; }
        }
        el.classList.add('sale');
        try { document.dispatchEvent(new CustomEvent('tero:intro-sale')); } catch (e) {}
        el.style.pointerEvents = 'none';
        setTimeout(function () { el.style.transition = 'opacity .25s ease'; el.style.opacity = '0'; setTimeout(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, 260); }, 1000);
      }, 120);
    }
    function intentar() { I.tl = Math.round(performance.now()); var w = MIN - (Date.now() - t0); if (w > 0) { setTimeout(salir, w); } else { salir(); } }
    if (listo) { intentar(); } else { document.addEventListener('tm3d:listo', intentar, { once: true }); }
    setTimeout(salir, MAX);
    el.addEventListener('pointerdown', salir);
  }
})();
