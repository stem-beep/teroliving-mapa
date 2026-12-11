/*!
 * TERO Living · Mapa 3D de Ciudad de Panamá (v1)
 * Reemplaza SOLO el dibujo del mapa del widget de Zonas de la página de Inicio.
 * Todo lo demás (panel lateral, buscador, fichas de zona y de proyecto, WhatsApp) sigue
 * siendo el código actual del sitio: este módulo solo llama a sus funciones.
 *
 * Cómo funciona
 * 1. Espera a que exista el widget (.zonas-widget) y sus funciones (zwZoneDotClick, ZONES...).
 * 2. Carga MapLibre GL y los datos del mapa (ciudad, agua, calles, edificios) desde jsDelivr.
 * 3. El mapa dibujado viejo ya no se muestra ni se descarga (TJ, 11 dic 2026): lo oculta el script corto
 *    «TeroMapa3DEspera» de la cabecera. Mientras carga el 3D se ve un velo oscuro con barra de carga.
 *    Si algo falla, se reintenta solo con otros servidores y, si aun así falla, el velo ofrece «Reintentar».
 * 4. Cada zona del CMS sale como etiqueta; al tocarla se abre la ficha de zona de siempre.
 * 5. Cuando el sitio entra o sale de una zona (zwState.zone), la cámara vuela a esa zona.
 * 6. Proyectos: solo se marcan los que tengan ubicación CONFIRMADA en data/proyectos.json.
 *    No hay pisos, disponibilidad ni planos de ejemplo.
 * 7. Escape cierra, en orden: galería, ficha de proyecto, ficha de zona, zona elegida.
 * 8. Enlace propio de cada ficha: teroliving.com/?proyecto=slug abre esa ficha al cargar, y al abrir
 *    una ficha la dirección cambia a ese enlace (para copiar y compartir). Funciona aunque el 3D falle.
 *
 * 9. Sin parpadeo: el script corto «TeroMapa3DEspera» (cabecera de Inicio) oculta el mapa viejo desde
 *    el primer instante con la clase html.tm3d-wait. Este módulo la quita al mostrar el 3D o si falla
 *    (entonces vuelve el mapa viejo). Si este módulo no llega, el script corto la quita solo a los 12 s.
 * Para quitarlo: retirar el script "TeroMapa3D" de la página de Inicio en Webflow. El mapa
 * viejo vuelve solo, porque este módulo nunca lo borra.
 * Datos del mapa: © OpenStreetMap contributors · Overture Maps Foundation.
 */
(function () {
  'use strict';
  if (window.__teroMapa3D) { return; }
  window.__teroMapa3D = true;

  var VERSION = '1.24.2';
  var script = document.currentScript;
  var BASE = (script && script.src) ? script.src.replace(/[^\/]*$/, '') : 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@main/';
  var ML = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* Colores del mapa actual (grafito cálido) con el verde TERO como única luz */
  var NOCHE = {
    sea: '#1E1A1B', land: '#3A3536', veg: '#363634', road: '#4A4445', main: '#54B772',
    b0: '#4A4546', b1: '#8B8587', light: 0.36
  };
  /* Día: ciudad blanca tipo maqueta, mar gris azulado, verde TERO como acento (como el modo Día del prototipo) */
  var DIA = {
    sea: '#C9D8DF', land: '#F3F1EC', veg: '#E2E9DA', road: '#FFFFFF', main: '#7DBF91',
    b0: '#E6E2DA', b1: '#FFFFFF', light: 0.5
  };
  /* Modo del mapa: el que eligió la persona (se recuerda) o Día por defecto */
  var TEMA = 'dia';
  try { var tq = (location.search.match(/[?&]mapa=(dia|noche)/) || [])[1]; TEMA = tq || localStorage.getItem('tm3dTema') || 'dia'; } catch (e) {}
  var C = TEMA === 'dia' ? DIA : NOCHE;
  var LUX = TEMA === 'dia';
  document.documentElement.classList.add(LUX ? 'tm3d-dia' : 'tm3d-noche');
  var HOME = { center: [-79.497, 9.0], zoom: 12.8, pitch: 48, bearing: -22 };

  var map = null, wrap = null, data = null, zoneMarkers = {}, projMarkers = [], lastZone = undefined, ready = false;

  function unwait() { document.documentElement.classList.remove('tm3d-wait'); }
  function log(m) { try { console.info('[TeroMapa3D ' + VERSION + '] ' + m); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function phone() { return window.innerWidth <= 760; }
  function webgl() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }
  function loadCss(href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  /* Servidores alternos del mismo archivo (jsDelivr tiene tres puertas de entrada) */
  var HOSTS = ['cdn.jsdelivr.net', 'fastly.jsdelivr.net', 'gcore.jsdelivr.net'];
  function alt(url, i) { return i ? url.replace('cdn.jsdelivr.net', HOSTS[i % HOSTS.length]) : url; }
  function loadJs1(src) {
    return new Promise(function (ok, ko) {
      if (window.maplibregl) { return ok(); }
      var s = document.createElement('script'); s.src = src; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = function () { window.maplibregl ? ok() : ko(new Error('vacío ' + src)); }; s.onerror = function () { ko(new Error('no cargó ' + src)); };
      document.head.appendChild(s);
    });
  }
  function loadJs(src) {
    var list = [alt(src, 0), alt(src, 1), 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js'];
    var i = 0;
    function next() { return loadJs1(list[i]).catch(function (e) { if (++i < list.length) { return next(); } throw e; }); }
    return next();
  }
  function getJson(path) {
    var i = 0;
    function next() {
      return fetch(alt(BASE + path, i)).then(function (r) { if (!r.ok) { throw new Error(path + ' ' + r.status); } return r.json(); })
        .catch(function (e) { if (++i < HOSTS.length) { return new Promise(function (w) { setTimeout(w, 600 * i); }).then(next); } throw e; });
    }
    return next();
  }
  function tick(p) { done++; if (veil) { var b = veil.querySelector('.tm3d-bar i'); if (b) { b.style.width = Math.round(done / total * 90) + '%'; } } return p; }
  var veil = null, done = 0, total = 7, widgetEl = null, stageEl = null, timer = null;
  function veilState(kind) {
    if (!veil) { return; }
    veil.className = 'tm3d-veil ' + kind + (LUX ? ' poster' : '');
    var msg = veil.querySelector('.tm3d-msg');
    if (kind === 'err') { msg.innerHTML = 'No pudimos cargar el mapa.<button type="button" class="tm3d-retry">Reintentar</button>'; msg.querySelector('button').onclick = function () { retry(); }; }
    else if (kind === 'nogl') { msg.textContent = 'Este dispositivo no puede mostrar el mapa 3D. Usa la lista de proyectos.'; }
    else { msg.textContent = 'Cargando la ciudad…'; }
  }
  /* Edificios en formato compacto: [altura, x0, y0, dx1, dy1, ...] en 1e-5 grados */
  function decode(b) {
    var f = [];
    for (var i = 0; i < b.b.length; i++) {
      var r = b.b[i], x = r[1], y = r[2], ring = [[b.x0 + x / b.q, b.y0 + y / b.q]];
      for (var j = 3; j < r.length; j += 2) { x += r[j]; y += r[j + 1]; ring.push([b.x0 + x / b.q, b.y0 + y / b.q]); }
      ring.push(ring[0]);
      f.push({ type: 'Feature', properties: { h: r[0] }, geometry: { type: 'Polygon', coordinates: [ring] } });
    }
    return { type: 'FeatureCollection', features: f };
  }

  /* Margen para que lo importante no quede detrás del panel lateral (computador) o de las tarjetas (teléfono) */
  /* Márgenes de encuadre. Vista general: las etiquetas de zona salen a la derecha del punto (margen derecho ancho).
     Zona: las etiquetas de proyecto van centradas sobre la torre (margen parejo a los lados). */
  function pad(kind) {
    if (!wrap) { return 40; }
    var w = wrap.clientWidth, h = wrap.clientHeight;
    if (phone() && kind !== 'zona') {
      /* Vista general en teléfono: el encuadre usa exactamente el espacio libre entre el título y la hoja de tarjetas */
      var wr = wrap.getBoundingClientRect(), ov = document.querySelector('.zonas-widget .hero-overlay'), sp = document.querySelector('.zonas-widget .zw-side-panel');
      var top = ov ? Math.max(40, ov.getBoundingClientRect().bottom - wr.top + 12) : Math.round(h * 0.14);
      var bot = sp ? Math.max(60, wr.bottom - sp.getBoundingClientRect().top + 12) : Math.round(h * 0.32);
      if (top + bot < h - 160) { return { top: top, bottom: bot, left: 20, right: 60 }; }
    }
    if (phone()) { return kind === 'zona' ? { top: Math.round(h * 0.14), bottom: Math.round(h * 0.32), left: 72, right: 72 } : { top: Math.round(h * 0.14), bottom: Math.round(h * 0.32), left: 24, right: 70 }; }
    var side = document.querySelector('.zonas-widget .zw-side-panel');
    var left = side ? Math.min(w * 0.5, side.getBoundingClientRect().right - wrap.getBoundingClientRect().left + 30) : 40;
    /* Arriba queda el título del mapa; a la derecha, las etiquetas de zona y los botones flotantes de Instagram y WhatsApp */
    return kind === 'zona' ? { top: 110, bottom: 60, left: Math.max(40, left) + 40, right: 150 } : { top: 170, bottom: 60, left: Math.max(40, left) + 20, right: 210 };
  }

  var css = [
    '#teroMapa3d{position:absolute;inset:0;z-index:1;background:' + C.sea + ';}',
    '.tm3d-veil{position:absolute;inset:0;z-index:2;display:flex;align-items:flex-end;justify-content:center;padding-bottom:12%;background:' + C.sea + ';transition:opacity .9s ease,visibility 0s linear .9s;pointer-events:none;}',
    '.tm3d-veil.ok{opacity:0;visibility:hidden;}',
    '.tm3d-veil.err,.tm3d-veil.nogl{pointer-events:auto;}',
    '.tm3d-box{display:flex;flex-direction:column;align-items:center;gap:12px;font:600 13px/1.4 "Nunito Sans",Arial,sans-serif;color:rgba(255,255,255,.7);text-align:center;padding:0 24px;}',
    '.tm3d-bar{width:180px;height:2px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden;}',
    '.tm3d-bar i{display:block;height:100%;width:6%;background:#54B772;transition:width .4s ease;}',
    '.tm3d-veil.err .tm3d-bar,.tm3d-veil.nogl .tm3d-bar{display:none;}',
    '.tm3d-retry{all:unset;cursor:pointer;display:block;margin:12px auto 0;padding:12px 22px;border-radius:999px;background:#54B772;color:#fff;font-weight:800;}',
    '@media (max-width:760px){.tm3d-veil{padding-bottom:45%;}}',
    /* De día el velo de carga es claro y liso (TJ: la imagen fija antes del mapa se veía como una mala carga) */
    '.tm3d-veil.poster{background:#F3F1EC;}',
    '.tm3d-veil.poster .tm3d-box{padding:14px 22px;border-radius:999px;background:rgba(255,255,255,.92);color:#6F7175;box-shadow:0 6px 24px rgba(35,31,32,.12);}',
    '.tm3d-veil.poster .tm3d-bar{background:rgba(35,31,32,.1);}',
    '.zonas-widget.tm3d-on .zw-map-stage{visibility:hidden !important;}',
    '#teroMapa3d .maplibregl-ctrl-attrib{font:11px/1.4 "Nunito Sans",Arial,sans-serif;background:rgba(35,31,32,.6);color:#A3A6AA;}',
    '#teroMapa3d .maplibregl-ctrl-attrib a{color:#C9CBCD;}',
    '#teroMapa3d .maplibregl-ctrl-attrib-button{filter:invert(1);}',
    '.tm3d-zm{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px 0 10px;transform:translateY(-50%);font:700 13px/1 "Nunito Sans","Segoe UI",Arial,sans-serif;letter-spacing:.02em;color:#FFFFFF;white-space:nowrap;-webkit-tap-highlight-color:transparent;}',
    '.tm3d-zm span.t{padding:8px 12px 8px 10px;border-radius:999px;background:rgba(35,31,32,.78);border:1px solid rgba(255,255,255,.14);display:flex;align-items:center;gap:8px;box-shadow:0 6px 18px rgba(0,0,0,.35);transition:background .15s ease,border-color .15s ease;}',
    '.tm3d-zm i{flex:none;width:10px;height:10px;border-radius:50%;background:#54B772;box-shadow:0 0 0 5px rgba(84,183,114,.25);}',
    '.tm3d-zm em{font-style:normal;color:#54B772;}',
    '.tm3d-zm:hover span.t,.tm3d-zm:focus-visible span.t,.tm3d-zm.on span.t{background:#231F20;border-color:#54B772;}',
    '.tm3d-zm.soon{font-weight:600;color:rgba(255,255,255,.72);}',
    '.tm3d-zm.soon i{background:#6F7175;box-shadow:none;}',
    '.tm3d-zm.soon em{color:#A3A6AA;font-weight:600;}',
    '.tm3d-zm.soon:not(:hover):not(:focus-visible):not(.on) span.t{padding:7px;background:rgba(35,31,32,.6);}',
    '.tm3d-zm.soon:not(:hover):not(:focus-visible):not(.on) b{display:none;}',
    '.tm3d-zm.mini:not(:hover):not(:focus-visible):not(.on) b{display:none;}',
    '.tm3d-zm.mini:not(:hover):not(:focus-visible):not(.on) span.t{padding:6px 9px 6px 8px;gap:6px;}',
    '.tm3d-zm.oculto{opacity:0;pointer-events:none;}',
    '.tm3d-zm s{display:none;}',
    '.tm3d-zm.izq span.t{flex-direction:row-reverse;padding:8px 10px 8px 12px;}',
    /* Teléfono, con el mapa en pantalla: Instagram se esconde y WhatsApp sube sobre la hoja para no tapar las tarjetas */
    /* Teléfono, vista general: la hoja muestra una sola llamada a la acción; las tarjetas aparecen al tocarla o al elegir zona */
    '.tm3d-cta{display:none;}',
    '@media (max-width:760px){.zonas-widget.tm3d-compacto:not(.zw-zona-sel) .zw-side-panel:not(.zw-sheet-open) .zw-panel-list{display:none !important;}.zonas-widget.tm3d-compacto:not(.zw-zona-sel) .zw-side-panel:not(.zw-sheet-open) .tm3d-cta{display:flex;}.zonas-widget.tm3d-compacto:not(.zw-zona-sel) .tm3d-zm.soon{display:none;}}',
    '.tm3d-cta{all:unset;display:none;box-sizing:border-box;width:100%;min-height:52px;margin:12px 0 4px;align-items:center;justify-content:center;gap:10px;border-radius:999px;background:#54B772;color:#fff;font:800 15px/1 "Nunito Sans",Arial,sans-serif;letter-spacing:.01em;cursor:pointer;box-shadow:0 8px 24px rgba(84,183,114,.28);-webkit-tap-highlight-color:transparent;}',
    '.tm3d-cta:active{background:#2E6B45;}',
    '.tm3d-cta svg{width:16px;height:16px;}',
    '@media (max-width:760px){body.tm3d-mapa-vista .zw-ig{display:none !important;}body.tm3d-mapa-vista a.tm3d-wa{bottom:var(--tm3d-wa,96px) !important;transition:bottom .25s ease;}}',
    '#teroMapa3d.cerca .tm3d-zm:not(.on){visibility:hidden;}',
    '.tm3d-pm{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;min-width:44px;min-height:44px;visibility:hidden;}',
    '.tm3d-pm.on{visibility:visible;}',
    '.tm3d-pm span{padding:6px 11px;border-radius:999px;background:#FFFFFF;color:#231F20;font:800 12.5px/1 "Nunito Sans",Arial,sans-serif;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.35);}',
    '.tm3d-pm i{width:2px;height:20px;background:#54B772;}',
    '.tm3d-pm.chico span{display:none;}',
    '.tm3d-pm.hl{visibility:visible;z-index:5;}',
    '.tm3d-pm.hl span{display:block;background:#54B772;color:#fff;transform:scale(1.08);}',
    '.tm3d-pm.hl i{width:2px;height:20px;border:0;border-radius:0;margin-top:0;}',
    '.tm3d-pm span{transition:background .15s ease,color .15s ease,transform .15s ease;}',
    '.tm3d-pm.chico i{width:10px;height:10px;border-radius:50%;border:2px solid #fff;box-sizing:border-box;margin-top:30px;}',
    '.tm3d-pm.chico:hover span,.tm3d-pm.chico:focus-visible span{display:block;}',
    '.tm3d-pm.chico:hover i,.tm3d-pm.chico:focus-visible i{width:2px;height:20px;border:0;border-radius:0;margin-top:0;}',
    '@media (max-width:760px){.tm3d-zm{font-size:12px;}.tm3d-zm span.t{padding:7px 10px 7px 9px;}}',
    '@media (prefers-reduced-motion:reduce){#teroMapa3d{transition:none;}}',
    /* Título que se desvanece */
    '.zonas-widget .hero-overlay.tm3d-titulo{transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1),filter .9s ease;}',
    '.zonas-widget .hero-overlay.tm3d-titulo.fuera{opacity:0;transform:translateY(-12px);filter:blur(6px);pointer-events:none;}',
    '@media (prefers-reduced-motion:reduce){.zonas-widget .hero-overlay.tm3d-titulo.fuera{transform:none;filter:none;}}',
    /* Título nítido (opciones a, b, c): sin desenfoque al salir, sin sombra de texto y sin la franja gris de fondo */
    'html.tm3d-tit .zonas-widget .hero-overlay.tm3d-titulo.fuera{filter:none;transform:translateY(-6px);}',
    'html.tm3d-tit .zonas-widget .hero-overlay-bg{display:none !important;}',
    'html.tm3d-tit .zonas-widget .hero-overlay *{text-shadow:none !important;filter:none !important;}',
    'html.tm3d-tit-a .zonas-widget .hero-overlay{position:absolute !important;width:1px !important;height:1px !important;overflow:hidden !important;clip:rect(0 0 0 0) !important;clip-path:inset(50%) !important;}',
    'html.tm3d-tit .zonas-widget .hero-eyebrow{font:700 11px/1.4 "Nunito Sans",Arial,sans-serif !important;letter-spacing:.22em !important;text-transform:uppercase;color:#6F7175 !important;margin-bottom:10px !important;}',
    'html.tm3d-tit .zonas-widget .hero-title{font-family:Fraunces,Georgia,serif !important;font-weight:300 !important;letter-spacing:-.01em;color:#231F20 !important;-webkit-font-smoothing:antialiased;}',
    'html.tm3d-tit .zonas-widget .hero-title em{font-style:italic;color:#2E6B45 !important;}',
    'html.tm3d-noche.tm3d-tit .zonas-widget .hero-title{color:#fff !important;}html.tm3d-noche.tm3d-tit .zonas-widget .hero-title em{color:#54B772 !important;}',
    '.tm3d-tit-sub{margin:10px 0 0;font:600 14px/1.4 "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    'html.tm3d-noche .tm3d-tit-sub{color:rgba(255,255,255,.72);}',
    /* Buscador */
    'html.tm3d-bus-abierto,html.tm3d-bus-abierto body{overflow:hidden;}',
    '.tm3d-activos{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 2px;padding:6px 6px 6px 14px;border-radius:999px;background:rgba(84,183,114,.12);border:1px solid rgba(84,183,114,.35);font:700 13px/1.3 "Nunito Sans",Arial,sans-serif;color:#fff;}',
    '.tm3d-activos span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.tm3d-activos button{all:unset;flex:none;cursor:pointer;min-height:36px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.1);font:800 13px/36px "Nunito Sans",Arial,sans-serif;color:#fff;}',
    '.tm3d-bus-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;margin-left:6px;padding:0 5px;border-radius:999px;background:#54B772;color:#fff;font:800 11px/1 "Nunito Sans",Arial,sans-serif;box-sizing:border-box;}',
    '.tm3d-bus{position:fixed;inset:0;z-index:2147483000;visibility:hidden;font-family:"Nunito Sans",Arial,sans-serif;color:#fff;}',
    '.tm3d-bus.on{visibility:visible;}',
    '.tm3d-bus-fondo{position:absolute;inset:0;background:linear-gradient(90deg,rgba(18,16,17,.55) 0,rgba(18,16,17,.1) 560px,rgba(18,16,17,0) 100%);opacity:0;transition:opacity .35s ease;}',
    '.tm3d-bus.on .tm3d-bus-fondo{opacity:1;}',
    '.tm3d-bus-hoja{position:absolute;left:24px;top:24px;bottom:24px;width:440px;max-width:calc(100vw - 48px);display:flex;flex-direction:column;background:rgba(35,31,32,.97);border:1px solid rgba(255,255,255,.08);border-radius:24px;box-shadow:0 30px 80px rgba(0,0,0,.5);overflow:hidden;transform:translateX(-16px);opacity:0;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .3s ease;}',
    '.tm3d-bus.on .tm3d-bus-hoja{transform:none;opacity:1;}',
    '.tm3d-bus-asa{display:none;}',
    '.tm3d-bus-cab{display:flex;align-items:center;justify-content:space-between;padding:20px 20px 6px 24px;}',
    '.tm3d-bus-cab h2{margin:0;font:400 26px/1.1 Fraunces,Georgia,serif;color:#fff;letter-spacing:-.01em;}',
    '.tm3d-bus button{font-family:inherit;-webkit-tap-highlight-color:transparent;}',
    '.tm3d-bus-x{all:unset;cursor:pointer;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(255,255,255,.06);color:#fff;}',
    '.tm3d-bus-x svg{width:18px;height:18px;}',
    '.tm3d-bus-campo{display:flex;align-items:center;gap:10px;margin:12px 20px 4px;padding:0 6px 0 18px;height:54px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);transition:border-color .2s ease,background .2s ease;}',
    '.tm3d-bus-campo:focus-within{border-color:#54B772;background:rgba(255,255,255,.1);}',
    '.tm3d-bus-campo>svg{flex:none;width:20px;height:20px;color:#A3A6AA;}',
    '.tm3d-bus-campo input{all:unset;flex:1;min-width:0;font:600 16px/1 "Nunito Sans",Arial,sans-serif;color:#fff;}',
    '.tm3d-bus-campo input::placeholder{color:#8E9095;}',
    '.tm3d-bus-campo input::-webkit-search-cancel-button{display:none;}',
    '.tm3d-bus-borrar{all:unset;cursor:pointer;width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#A3A6AA;}',
    '.tm3d-bus-borrar svg{width:16px;height:16px;}',
    '.tm3d-bus-cuerpo{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:4px 0 16px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent;}',
    '.tm3d-bus-cuerpo::-webkit-scrollbar{width:6px;}.tm3d-bus-cuerpo::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:6px;}',
    '.tm3d-bus-guia{padding:2px 24px 6px;font:600 13px/1.4 "Nunito Sans",Arial,sans-serif;color:#8E9095;}',
    '.tm3d-bus-g{padding:12px 0 2px;}',
    '.tm3d-bus-gt{padding:0 24px 8px;font:800 11px/1 "Nunito Sans",Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8E9095;}',
    '.tm3d-bus-chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 20px 4px;}',
    '.tm3d-bus-chips::-webkit-scrollbar{display:none;}',
    '.tm3d-bus-chips button{all:unset;flex:none;cursor:pointer;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.14);font:700 14px/1 "Nunito Sans",Arial,sans-serif;color:#fff;transition:background .2s ease,border-color .2s ease,color .2s ease;white-space:nowrap;}',
    '.tm3d-bus-chips button small{font:700 12px/1 "Nunito Sans",Arial,sans-serif;color:#8E9095;transition:color .2s ease;}',
    '.tm3d-bus-chips button:hover{border-color:rgba(255,255,255,.35);}',
    '.tm3d-bus-chips button.on{background:#fff;border-color:#fff;color:#231F20;}',
    '.tm3d-bus-chips button.on small{color:#2E6B45;}',
    '.tm3d-bus-chips button:disabled{opacity:.3;cursor:default;}',
    '.tm3d-bus-chips button:focus-visible,.tm3d-bus-r:focus-visible,.tm3d-bus-x:focus-visible,.tm3d-bus-ver:focus-visible{outline:2px solid #54B772;outline-offset:2px;}',
    '.tm3d-bus-n{padding:20px 24px 10px;margin-top:8px;border-top:1px solid rgba(255,255,255,.07);font:400 20px/1.1 Fraunces,Georgia,serif;color:#fff;}',
    '.tm3d-bus-lista{display:flex;flex-direction:column;gap:2px;padding:0 12px;}',
    '.tm3d-bus-r{all:unset;cursor:pointer;display:flex;align-items:center;gap:14px;padding:10px 12px;border-radius:16px;transition:background .15s ease;}',
    '.tm3d-bus-r:hover{background:rgba(255,255,255,.06);}',
    '.tm3d-bus-f{flex:none;width:72px;height:72px;border-radius:14px;background:#3A3536 center/cover no-repeat;}',
    '.tm3d-bus-rt{display:flex;flex-direction:column;gap:4px;min-width:0;}',
    '.tm3d-bus-rt b{font:800 15px/1.25 "Nunito Sans",Arial,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.tm3d-bus-rt span{font:600 13px/1.3 "Nunito Sans",Arial,sans-serif;color:#A3A6AA;}',
    '.tm3d-bus-rt em{font:800 13px/1.2 "Nunito Sans",Arial,sans-serif;font-style:normal;color:#7BD093;}',
    '.tm3d-bus-vacio{display:flex;flex-direction:column;gap:6px;padding:24px 12px;font:600 14px/1.4 "Nunito Sans",Arial,sans-serif;color:#A3A6AA;}',
    '.tm3d-bus-vacio b{font:400 18px/1.2 Fraunces,Georgia,serif;color:#fff;}',
    '.tm3d-bus-pie{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px calc(14px + env(safe-area-inset-bottom));border-top:1px solid rgba(255,255,255,.07);background:rgba(35,31,32,.98);}',
    '.tm3d-bus-limpiar{all:unset;cursor:pointer;padding:12px 4px;font:700 15px/1 "Nunito Sans",Arial,sans-serif;color:#fff;text-decoration:underline;text-underline-offset:4px;}',
    '.tm3d-bus-ver{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;border-radius:999px;background:#54B772;color:#fff;font:800 15px/1 "Nunito Sans",Arial,sans-serif;box-shadow:0 8px 24px rgba(84,183,114,.28);transition:background .2s ease;}',
    '.tm3d-bus-ver:active{background:#2E6B45;}',
    '.tm3d-bus-ver:disabled{background:#4A4546;box-shadow:none;cursor:default;}',
    '@media (max-width:760px){.tm3d-bus-fondo{background:rgba(18,16,17,.55);}.tm3d-bus-guia{padding-left:20px;}.tm3d-bus-hoja{left:0;right:0;top:auto;bottom:0;width:auto;max-width:none;height:calc(100% - 44px);height:calc(100svh - 44px);border-radius:24px 24px 0 0;border-width:1px 0 0;transform:translateY(100%);opacity:1;transition:transform .42s cubic-bezier(.2,.8,.2,1);}.tm3d-bus-asa{display:block;width:40px;height:4px;margin:10px auto 0;border-radius:4px;background:rgba(255,255,255,.2);}.tm3d-bus-cab{padding:10px 16px 2px 20px;}.tm3d-bus-campo{margin:10px 16px 4px;}.tm3d-bus-gt{padding-left:20px;}.tm3d-bus-chips{padding:0 16px 4px;}.tm3d-bus-n{padding-left:20px;}.tm3d-bus-lista{padding:0 8px;}.tm3d-bus-pie{padding-left:20px;padding-right:16px;}.tm3d-bus-ver{flex:1;}}',
    /* Día y noche: selector discreto (segmentos en computador, un botón sol/luna en teléfono) */
    '.tm3d-tema{position:absolute;top:72px;right:24px;z-index:4;display:flex;padding:4px;border-radius:999px;background:rgba(255,255,255,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 24px rgba(35,31,32,.16);}',
    '.tm3d-tema button{all:unset;cursor:pointer;min-height:36px;padding:0 16px;border-radius:999px;font:700 13px/36px "Nunito Sans",Arial,sans-serif;color:#6F7175;transition:background .2s ease,color .2s ease;}',
    '.tm3d-tema button[aria-pressed="true"]{background:#231F20;color:#fff;}',
    '.tm3d-tema button:focus-visible,.tm3d-tema-ico:focus-visible{outline:2px solid #54B772;outline-offset:2px;}',
    '.tm3d-tema-ico{all:unset;display:none;cursor:pointer;position:absolute;top:12px;right:12px;z-index:4;width:44px;height:44px;border-radius:50%;align-items:center;justify-content:center;background:rgba(255,255,255,.92);color:#231F20;box-shadow:0 6px 20px rgba(35,31,32,.18);}',
    '.tm3d-tema-ico svg{width:20px;height:20px;}',
    '@media (max-width:760px){.tm3d-tema{display:none;}.tm3d-tema-ico{display:flex;}}',
    '#teroMapa3d{transition:background .4s ease;}',
    /* Día: título en tinta oscura sobre la ciudad blanca */
    'html.tm3d-dia .zonas-widget .hero-overlay{background:none !important;}',
    'html.tm3d-dia .zonas-widget .hero-eyebrow{color:#6F7175 !important;}',
    'html.tm3d-dia .zonas-widget .hero-title{color:#231F20 !important;}',
    'html.tm3d-dia #teroMapa3d .maplibregl-ctrl-attrib{background:rgba(255,255,255,.75);color:#6F7175;}',
    'html.tm3d-dia #teroMapa3d .maplibregl-ctrl-attrib a{color:#6F7175;}',
    'html.tm3d-dia #teroMapa3d .maplibregl-ctrl-attrib-button{filter:none;}',
    /* Blanco: nombres de zona, hoja de proyectos y botones en blanco con tinta oscura (en día y en noche) */
    '.tm3d-zm{color:#231F20;}',
    '.tm3d-zm span.t{background:rgba(255,255,255,.96);border:1px solid rgba(35,31,32,.06);box-shadow:0 6px 18px rgba(35,31,32,.18);}',
    '.tm3d-zm em{color:#2E6B45;}',
    '.tm3d-zm:hover span.t,.tm3d-zm:focus-visible span.t,.tm3d-zm.on span.t{background:#fff;border-color:#54B772;}',
    '.tm3d-zm.soon{color:#6F7175;}',
    '.tm3d-zm.soon:not(:hover):not(:focus-visible):not(.on) span.t{background:rgba(255,255,255,.8);}',
    '.zonas-widget .zw-side-panel{background:#FFFFFF !important;color:#231F20 !important;border-color:rgba(35,31,32,.06) !important;box-shadow:0 -10px 40px rgba(35,31,32,.14) !important;}',
    '.zonas-widget .zw-panel-scroll,.zonas-widget .zw-panel-head{background:transparent !important;color:#231F20;}',
    '.zonas-widget .zw-filter-btn{background:#F5F4F1 !important;color:#231F20 !important;border:1px solid rgba(35,31,32,.1) !important;}',
    '.zonas-widget .zw-filter-btn svg{color:#231F20;}',
    '.zonas-widget .zw-sheet-all{background:#F5F4F1 !important;color:#231F20 !important;border-color:rgba(35,31,32,.1) !important;}',
    '.zonas-widget .zw-sheet-handle{background:rgba(35,31,32,.18) !important;}',
    '.zonas-widget #zwPanelTitle,.zonas-widget .zw-panel-head .zw-eyebrow{color:#231F20 !important;}',
    '.zonas-widget .zw-map-back{background:#fff !important;color:#231F20 !important;box-shadow:0 6px 20px rgba(35,31,32,.18) !important;}',
    '.tm3d-activos{background:#EEF7F1 !important;border-color:rgba(46,107,69,.25) !important;color:#231F20 !important;}',
    '.tm3d-activos button{background:#fff !important;color:#231F20 !important;box-shadow:0 1px 4px rgba(35,31,32,.12);}',
    /* Buscador en blanco */
    '.tm3d-bus{color:#231F20;}',
    '.tm3d-bus-hoja{background:#FFFFFF !important;border-color:rgba(35,31,32,.06) !important;box-shadow:0 30px 80px rgba(35,31,32,.25) !important;}',
    '.tm3d-bus-asa{background:rgba(35,31,32,.18) !important;}',
    '.tm3d-bus-cab h2{color:#231F20 !important;}',
    '.tm3d-bus-x{background:#F5F4F1 !important;color:#231F20 !important;}',
    '.tm3d-bus-campo{background:#F5F4F1 !important;border-color:transparent !important;}',
    '.tm3d-bus-campo:focus-within{background:#fff !important;border-color:#231F20 !important;}',
    '.tm3d-bus-campo>svg,.tm3d-bus-borrar{color:#6F7175 !important;}',
    '.tm3d-bus-campo input{color:#231F20 !important;}',
    '.tm3d-bus-campo input::placeholder{color:#8E9095;}',
    '.tm3d-bus-guia,.tm3d-bus-gt{color:#6F7175 !important;}',
    '.tm3d-bus-chips button{border-color:rgba(35,31,32,.16) !important;color:#231F20 !important;background:#fff;}',
    '.tm3d-bus-chips button small{color:#8E9095 !important;}',
    '.tm3d-bus-chips button:hover{border-color:#231F20 !important;}',
    '.tm3d-bus-chips button.on{background:#231F20 !important;border-color:#231F20 !important;color:#fff !important;}',
    '.tm3d-bus-chips button.on small{color:#7BD093 !important;}',
    '.tm3d-bus-n{color:#231F20 !important;border-top-color:rgba(35,31,32,.08) !important;}',
    '.tm3d-bus-r:hover{background:#F5F4F1 !important;}',
    '.tm3d-bus-f{background-color:#ECE9E4 !important;}',
    '.tm3d-bus-rt b{color:#231F20 !important;}',
    '.tm3d-bus-rt span{color:#6F7175 !important;}',
    '.tm3d-bus-rt em{color:#2E6B45 !important;}',
    '.tm3d-bus-vacio{color:#6F7175 !important;}.tm3d-bus-vacio b{color:#231F20 !important;}',
    '.tm3d-bus-pie{background:#fff !important;border-top-color:rgba(35,31,32,.08) !important;}',
    '.tm3d-bus-limpiar{color:#231F20 !important;}',
    '.tm3d-bus-ver:disabled{background:#D8D5D0 !important;}',
    '.tm3d-bus-cuerpo{scrollbar-color:rgba(35,31,32,.2) transparent !important;}.tm3d-bus-cuerpo::-webkit-scrollbar-thumb{background:rgba(35,31,32,.2) !important;}',
    /* Buscador 1.13: intención, «Entendí», sugerencias, orden y comparador */
    '.tm3d-bus-entendi{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 24px 2px;}',
    '.tm3d-bus-entendi[hidden]{display:none;}',
    '.tm3d-bus-entendi span{font:800 11px/1 "Nunito Sans",Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#2E6B45;margin-right:2px;}',
    '.tm3d-bus-entendi b{display:inline-flex;align-items:center;height:28px;padding:0 11px;border-radius:999px;background:#EEF7F1;color:#231F20;font:700 13px/1 "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-bus-sugl{display:flex;flex-direction:column;padding:4px 12px 6px;}',
    '.tm3d-bus-sugl button{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;min-height:44px;padding:0 12px;border-radius:12px;font:700 15px/1.2 "Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '.tm3d-bus-sugl button:hover,.tm3d-bus-sugl button:focus-visible{background:#F5F4F1;}',
    '.tm3d-bus-sugl i{font-style:normal;flex:none;min-width:64px;font:700 11px/1 "Nunito Sans",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8E9095;}',
    '.tm3d-bus-chips.ideas{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:6px;}',
    '.tm3d-bus-chips.ideas::-webkit-scrollbar{display:none;}',
    '.tm3d-bus-chips.ideas button{background:#F5F4F1;border-color:transparent !important;}',
    '.tm3d-bus-int{padding:12px 0 4px;}',
    '.tm3d-bus-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 20px;}',
    '.tm3d-bus-cards button{all:unset;cursor:pointer;box-sizing:border-box;display:flex;flex-direction:column;gap:3px;min-height:112px;padding:14px 12px 12px;border-radius:18px;border:1px solid rgba(35,31,32,.12);background:#fff;color:#231F20;transition:border-color .2s ease,box-shadow .2s ease,background .2s ease;}',
    '.tm3d-bus-cards button svg{width:24px;height:24px;margin-bottom:6px;color:#2E6B45;}',
    '.tm3d-bus-cards button b{font:800 14px/1.2 "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-bus-cards button span{font:600 12px/1.3 "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    '.tm3d-bus-cards button small{margin-top:auto;padding-top:6px;font:700 11.5px/1 "Nunito Sans",Arial,sans-serif;color:#8E9095;}',
    '.tm3d-bus-cards button:hover{border-color:#231F20;}',
    '.tm3d-bus-cards button.on{border:2px solid #231F20;padding:13px 11px 11px;box-shadow:0 8px 22px rgba(35,31,32,.1);}',
    '.tm3d-bus-cards button:disabled{opacity:.35;cursor:default;}',
    '.tm3d-bus-aviso,.tm3d-bus-nota{margin:10px 24px 0;font:600 12px/1.45 "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    '.tm3d-bus-nota{margin:14px 24px 4px;color:#8E9095;}',
    '.tm3d-bus-resh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;padding:18px 20px 8px 24px;border-top:1px solid rgba(35,31,32,.08);}',
    '.tm3d-bus-resh .tm3d-bus-n{padding:0;margin:0;border:0 !important;}',
    '.tm3d-bus-orden{display:flex;align-items:center;gap:6px;font:700 12px/1 "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    '.tm3d-bus-orden select{-webkit-appearance:none;appearance:none;height:36px;padding:0 30px 0 12px;border-radius:999px;border:1px solid rgba(35,31,32,.14);background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23231F20%27 stroke-width=%272%27%3E%3Cpath d=%27M6 9l6 6 6-6%27/%3E%3C/svg%3E") no-repeat right 10px center/14px;font:700 13px/1 "Nunito Sans",Arial,sans-serif;color:#231F20;cursor:pointer;}',
    '.tm3d-bus-r{position:relative;}',
    '.tm3d-bus-rt{flex:1;}',
    '.tm3d-bus-r.ago .tm3d-bus-f{filter:grayscale(1);opacity:.6;}',
    '.tm3d-bus-r.ago .tm3d-bus-rt em{color:#8E9095 !important;}',
    '.tm3d-bus-c{all:unset;flex:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:56px;min-height:48px;border-radius:12px;color:#6F7175;font:700 10.5px/1 "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-bus-c svg{width:20px;height:20px;padding:4px;border-radius:50%;border:1.5px solid rgba(35,31,32,.25);box-sizing:content-box;}',
    '.tm3d-bus-c.on{color:#231F20;}',
    '.tm3d-bus-c.on svg{background:#231F20;border-color:#231F20;color:#fff;}',
    '.tm3d-bus-comparar{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 20px;border-radius:999px;border:1.5px solid #231F20;color:#231F20;font:800 15px/1 "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-bus-comparar[hidden]{display:none;}',
    '.tm3d-bus-cmp{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:0 0 20px;}',
    '.tm3d-bus-cmp[hidden]{display:none;}',
    '.tm3d-bus.cmp .tm3d-bus-campo,.tm3d-bus.cmp .tm3d-bus-entendi,.tm3d-bus.cmp .tm3d-bus-cuerpo,.tm3d-bus.cmp .tm3d-bus-pie,.tm3d-bus.cmp .tm3d-bus-cab{display:none !important;}',
    '.tm3d-cmp-cab{display:flex;align-items:center;gap:8px;padding:14px 16px 6px;}',
    '.tm3d-cmp-cab button{all:unset;cursor:pointer;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#F5F4F1;color:#231F20;}',
    '.tm3d-cmp-cab svg{width:20px;height:20px;}',
    '.tm3d-cmp-cab h3{margin:0;font:400 24px/1.1 Fraunces,Georgia,serif;color:#231F20;}',
    '.tm3d-cmp-tabla{overflow-x:auto;padding:0 8px;}',
    '.tm3d-cmp-tabla table{border-collapse:collapse;width:100%;min-width:100%;font:600 13px/1.35 "Nunito Sans",Arial,sans-serif;color:#231F20;table-layout:fixed;}',
    '.tm3d-cmp-tabla th{position:sticky;left:0;background:#fff;text-align:left;vertical-align:top;padding:12px 6px 12px 8px;width:64px;font:700 10px/1.3 "Nunito Sans",Arial,sans-serif;letter-spacing:.02em;word-break:break-word;text-transform:uppercase;color:#8E9095;}',
    '.tm3d-cmp-tabla td{vertical-align:top;padding:12px 6px;min-width:88px;border-top:1px solid rgba(35,31,32,.07);}',
    '.tm3d-cmp-tabla thead td{border-top:0;}',
    '.tm3d-cmp-tabla thead .tm3d-bus-f{display:block;width:100%;height:84px;border-radius:12px;margin-bottom:8px;}',
    '.tm3d-cmp-tabla thead b{display:block;font:800 14px/1.25 "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-cmp-tabla strong{font-weight:800;}',
    '.tm3d-cmp-tabla strong.mejor{color:#2E6B45;}',
    '.tm3d-cmp-q,.tm3d-cmp-ficha{all:unset;cursor:pointer;display:inline-block;margin-top:6px;padding:8px 0;font:700 12.5px/1 "Nunito Sans",Arial,sans-serif;color:#6F7175;text-decoration:underline;text-underline-offset:3px;}',
    '.tm3d-cmp-ficha{color:#231F20;}',
    '.tm3d-cmp-wa{display:flex;align-items:center;justify-content:center;margin:16px 20px 0;min-height:52px;border-radius:999px;background:#54B772;color:#fff !important;text-decoration:none;font:800 15px/1 "Nunito Sans",Arial,sans-serif;box-shadow:0 8px 24px rgba(84,183,114,.28);}',
    '@media (max-width:760px){.tm3d-bus-cards{padding:0 16px;gap:6px;}.tm3d-bus-cards button{min-height:118px;padding:12px 10px 10px;}.tm3d-bus-cards button.on{padding:11px 9px 9px;}.tm3d-bus-entendi{padding-left:20px;padding-right:16px;}.tm3d-bus-resh{padding-left:20px;padding-right:16px;}.tm3d-bus-orden span{display:none;}.tm3d-bus-aviso,.tm3d-bus-nota{margin-left:20px;margin-right:16px;}.tm3d-bus-pie{gap:8px;}.tm3d-bus-comparar{padding:0 16px;}}',
    /* 1.14: más simple */
    '.tm3d-bus-int{padding:14px 0 6px;}',
    '.tm3d-bus-cards button{min-height:0 !important;align-items:center;text-align:center;gap:6px;padding:16px 8px 12px !important;}',
    '.tm3d-bus-cards button.on{padding:15px 7px 11px !important;}',
    '.tm3d-bus-cards button svg{margin:0 0 2px !important;width:26px;height:26px;}',
    '.tm3d-bus-cards button b{font:800 14.5px/1.15 "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-bus-cards button small{margin:0 !important;padding:0 !important;font:700 12px/1 "Nunito Sans",Arial,sans-serif;color:#8E9095;}',
    '.tm3d-bus-mas{all:unset;cursor:pointer;display:inline-flex;align-items:center;min-height:44px;margin:6px 24px 0;font:800 14px/1 "Nunito Sans",Arial,sans-serif;color:#231F20;text-decoration:underline;text-underline-offset:4px;}',
    '.tm3d-bus-c{width:44px !important;min-height:44px !important;}',
    '.tm3d-bus-orden select{border-color:transparent !important;background-color:#F5F4F1 !important;}',
    '@media (max-width:760px){.tm3d-bus-mas{margin-left:20px;}}',
    '.tm3d-bus-masres{all:unset;cursor:pointer;display:block;margin:8px auto;padding:12px 20px;border-radius:999px;background:#F5F4F1;font:800 14px/1 "Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '@media (prefers-reduced-motion:reduce){.tm3d-bus-hoja,.tm3d-bus-fondo{transition:none;}}'
  ].join('\n');

  function zoneCount(id) { try { return window.zwProjectsInZone(id).length; } catch (e) { return 0; } }
  function zoneSoon(id) { try { return !!window.zwZoneIsSoon(id); } catch (e) { return false; } }
  function zoneName(z) { return z.name || z.id; }

  /* Precio «desde» de la zona (sin usar: TJ no quiere precios en el mapa, 11 dic 2026) */
  function desdeZona(id, n) {
    var min = Infinity;
    try { window.zwProjectsInZone(id).forEach(function (p) { if (p && p.price > 0 && !agotado(p) && p.price < min) { min = p.price; } }); } catch (e) {}
    if (min === Infinity) { return n + (n === 1 ? ' proyecto' : ' proyectos'); }
    var t = min >= 1e6 ? '$' + (Math.round(min / 1e5) / 10).toString().replace('.', ',') + ' M' : '$' + Math.round(min / 1000) + ' mil';
    return 'Desde ' + t;
  }
  /* Lugares conocidos para orientar a quien no conoce Panamá (TJ, 11 dic 2026). Solo con ?etiquetas=d|e por ahora.
     Texto discreto, no se toca. Coordenadas ESTIMADO (aprox. de mapas públicos); revisar antes de publicar. */
  var HITOS = [
    { t: 'Casco Antiguo', ll: [-79.5352, 8.9523] },
    { t: 'Calzada de Amador', ll: [-79.5338, 8.9160] },
    { t: 'Puente de las Américas', ll: [-79.5600, 8.9390] },
    { t: 'Canal de Panamá', ll: [-79.5900, 8.9980] },
    { t: 'Aeropuerto de Tocumen', ll: [-79.3835, 9.0714] }
  ];
  var hitoEls = [];
  function hitos() {
    if (!document.documentElement.classList.contains('tm3d-air')) { return; }
    HITOS.forEach(function (h) {
      var el = document.createElement('div'); el.className = 'tm3d-hito'; el.textContent = h.t; el.setAttribute('aria-hidden', 'true'); hitoEls.push(el);
      new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(h.ll).addTo(map);
    });
  }
  function addZoneMarkers() {
    (window.ZONES || []).forEach(function (z) {
      var ll = data.zonas[z.id];
      if (!ll || ll.length !== 2) { log('zona sin centro: ' + z.id); return; }
      var n = zoneCount(z.id), soon = zoneSoon(z.id) || !n;
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'tm3d-zm' + (soon ? ' soon' : '');
      el.innerHTML = '<span class="t"><i></i><b style="font-weight:inherit">' + esc(zoneName(z)) + (soon ? ' <em>Próximamente</em>' : '') + '</b>' + (soon ? '' : ' <em>' + n + '</em>') +
        (soon ? '' : '<s class="tm3d-pz">' + desdeZona(z.id, n) + '</s><s class="tm3d-pc">' + n + (n === 1 ? ' proyecto' : ' proyectos') + '</s>') + '</span>';
      el.setAttribute('aria-label', zoneName(z) + (soon ? ', próximamente' : ', ' + n + (n === 1 ? ' proyecto' : ' proyectos')));
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        try { if (typeof window.zwZoneDotClick === 'function') { window.zwZoneDotClick(z.id); } else { window.zwSelectZone(z.id); } } catch (err) { log(err.message); }
      });
      zoneMarkers[z.id] = { el: el, ll: ll, soon: soon, m: new maplibregl.Marker({ element: el, anchor: 'left' }).setLngLat(ll).addTo(map) };
    });
  }

  /* Solo proyectos con ubicación confirmada (data/proyectos.json → ubicaciones) */
  function ubic(id) {
    var u = (data.proyectos && data.proyectos.ubicaciones) || {}, v = u[id];
    if (!v) { return null; }
    if (v.length === 2) { return { ll: v }; }
    return (v.ll && v.ll.length === 2) ? v : null;
  }
  function inRing(pt, ring) {
    var x = pt[0], y = pt[1], inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) { inside = !inside; }
    }
    return inside;
  }
  /* Torres de los proyectos con pisos conocidos (data/proyectos.json). Altura = pisos x 3,25 m (ESTIMADO).
     Si el punto cae en un edificio de los datos públicos se usa su huella (y se quita de la capa general);
     si no, una huella cuadrada de 32 m (ESTIMADO). */
  /* Edificios emblemáticos con su forma (data/iconos.json): se dibujan por tajadas apiladas.
     Cada tajada es un polígono con su base y su techo. Quitan de la capa general el edificio que tapan. */
  function iconSlices(bld) {
    var out = [], kx = 111320 * Math.cos(9 * Math.PI / 180), ky = 110570;
    function ll(c, x, y) { return [c[0] + x / kx, c[1] + y / ky]; }
    function rot(x, y, a) { var r = a * Math.PI / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; }
    function slice(id, ring, b, t) { ring.push(ring[0]); out.push({ type: 'Feature', properties: { b: Math.round(b * 10) / 10, h: Math.round(t * 10) / 10, id: id }, geometry: { type: 'Polygon', coordinates: [ring] } }); }
    /* Planta de un piso: rectángulo o elipse de largo × fondo (m), girada «a» grados, escalada «e» */
    function planta(ic, a, e) {
      var L = (ic.largo || ic.lado) * e / 2, D = (ic.fondo || ic.lado) * e / 2, ring = [], k;
      if (ic.forma === 'elipse') {
        for (k = 0; k < 20; k++) { var th = 2 * Math.PI * k / 20, p = rot(L * Math.cos(th), D * Math.sin(th), a); ring.push(ll(ic.centro, p[0], p[1])); }
      } else {
        [[-L, -D], [L, -D], [L, D], [-L, D]].forEach(function (q) { var r2 = rot(q[0], q[1], a); ring.push(ll(ic.centro, r2[0], r2[1])); });
      }
      return ring;
    }
    /* Alturas corregidas de la fuente oficial (CTBUH) sobre la huella de Overture que contiene el punto */
    (data.alturas || []).forEach(function (c) {
      for (var i = 0; i < bld.features.length; i++) { if (inRing(c.centro, bld.features[i].geometry.coordinates[0]) && bld.features[i].properties.h > 40) { bld.features[i].properties.h = c.alto; break; } }
    });
    (data.iconos || []).forEach(function (ic) {
      for (var i = bld.features.length - 1; i >= 0; i--) {
        if (inRing(ic.centro, bld.features[i].geometry.coordinates[0]) && bld.features[i].properties.h > 40) {
          if (ic.podio) { bld.features[i].properties.h = ic.podio; } else { bld.features.splice(i, 1); }
        }
      }
      var base = ic.tipo === 'vela' ? 0 : (ic.podio || 0);
      if (ic.tipo === 'giro') {
        /* Cuerpo que gira piso a piso; arriba, una corona que se afila hasta la punta y una antena */
        var top = ic.cuerpo || ic.alto, n = ic.pisos, hh = (top - base) / n, giroPiso = ic.giro / n;
        for (var k = 0; k < n; k++) { slice(ic.id, planta(ic, ic.angulo0 + giroPiso * k, 1), base + k * hh, base + (k + 1) * hh); }
        if (ic.cuerpo && ic.alto > ic.cuerpo) {
          var m = 14, ch = (ic.alto - ic.cuerpo) / m;
          for (var c = 0; c < m; c++) { var f = c / m; slice(ic.id, planta(ic, ic.angulo0 + ic.giro + giroPiso * (c + 1), 1 - f * (1 - (ic.punta || 0.15))), ic.cuerpo + c * ch, ic.cuerpo + (c + 1) * ch); }
        }
        if (ic.antena && ic.antena > ic.alto) { slice(ic.id, planta({ centro: ic.centro, lado: 1.6 }, 0, 1), ic.alto, ic.antena); }
      } else if (ic.tipo === 'escalonado') {
        /* Torre en escalones: cada tramo [hasta qué altura, escala de la planta] */
        var b0 = base;
        ic.tramos.forEach(function (t) { slice(ic.id, planta(ic, ic.angulo0 || 0, t[1]), b0, t[0]); b0 = t[0]; });
      } else if (ic.tipo === 'vela') {
        var v = ic.vela, steps = 24, span = ic.alto - ic.podio;
        for (var k2 = 0; k2 < steps; k2++) {
          var f2 = k2 / steps, L2 = v.largo0 + (v.largo1 - v.largo0) * f2, D2 = v.fondo0 + (v.fondo1 - v.fondo0) * f2, ring2 = [];
          /* media elipse: lado recto al este, curva hacia el oeste */
          for (var j = 0; j <= 12; j++) { var th2 = Math.PI / 2 + Math.PI * j / 12; var r3 = rot(D2 * Math.cos(th2) + v.dx, (L2 / 2) * Math.sin(th2) + v.dy, v.angulo); ring2.push(ll(ic.centro, r3[0], r3[1])); }
          slice(ic.id, ring2, ic.podio + span * f2, ic.podio + span * (k2 + 1) / steps);
        }
      }
    });
    return { type: 'FeatureCollection', features: out };
  }
  function ringArea(r) {
    var kx = 111320 * Math.cos(9 * Math.PI / 180), ky = 110570, a = 0;
    for (var i = 0, j = r.length - 1; i < r.length; j = i++) { a += (r[j][0] * kx) * (r[i][1] * ky) - (r[i][0] * kx) * (r[j][1] * ky); }
    return Math.abs(a / 2);
  }
  function projTowers(bld) {
    var out = [], kx = 1 / (111320 * Math.cos(9 * Math.PI / 180)), ky = 1 / 110570, half = 16;
    (window.PROJECTS || []).forEach(function (p) {
      var v = ubic(p.id); if (!v || !v.pisos) { return; }
      var ring = null;
      for (var i = 0; i < bld.features.length; i++) {
        var r = bld.features[i].geometry.coordinates[0];
        if (inRing(v.ll, r) && ringArea(r) > 300 && ringArea(r) < 2500) { ring = r; bld.features.splice(i, 1); break; }
      }
      if (!ring) {
        var x = v.ll[0], y = v.ll[1], dx = half * kx, dy = half * ky;
        ring = [[x - dx, y - dy], [x + dx, y - dy], [x + dx, y + dy], [x - dx, y + dy], [x - dx, y - dy]];
      }
      out.push({ type: 'Feature', properties: { h: Math.round(v.alto || v.pisos * 3.25), z: p.zone, id: p.id }, geometry: { type: 'Polygon', coordinates: [ring] } });
    });
    return { type: 'FeatureCollection', features: out };
  }
  function addProjectMarkers() {
    (window.PROJECTS || []).forEach(function (p) {
      var v = ubic(p.id), ll = v && v.ll;
      if (!ll) { return; }
      var el = document.createElement('button');
      el.type = 'button'; el.className = 'tm3d-pm'; el.dataset.z = p.zone;
      el.innerHTML = '<span>' + esc(p.name) + '</span><i></i>';
      el.setAttribute('aria-label', 'Ver ' + p.name);
      el.addEventListener('click', function (e) { e.stopPropagation(); try { window.zwOpenProjectFicha(p.id); } catch (err) { log(err.message); } });
      el.dataset.id = p.id;
      projMarkers.push({ id: p.id, el: el, z: p.zone, ll: ll, m: new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(ll).addTo(map) });
    });
  }

  /* Nombres sin encimarse (como Airbnb y Google Maps): primero las zonas con más proyectos muestran su nombre;
     las que chocan quedan como punto con el número (el nombre aparece al pasar el cursor o al tocar), y las
     zonas «Próximamente» que chocan se ocultan. Luego los nombres de proyecto. Se recalcula al terminar cada movimiento. */
  function overlaps(r, boxes, g) { return boxes.some(function (b) { return r.left < b.right + g && r.right > b.left - g && r.top < b.bottom + g && r.bottom > b.top - g; }); }
  function declutter() {
    var boxes = [], sel = currentZone(), W = wrap.getBoundingClientRect();
    /* Un nombre que se sale del mapa cuenta como choque */
    function bad(r) { return r.left < W.left + 6 || r.right > W.right - 6 || overlaps(r, boxes, 4); }
    Object.keys(zoneMarkers).map(function (id) { return { id: id, z: zoneMarkers[id] }; })
      .sort(function (a, b) { return (b.id === sel) - (a.id === sel) || (a.z.soon - b.z.soon) || (zoneCount(b.id) - zoneCount(a.id)); })
      .forEach(function (o) {
        var el = o.z.el, t = el.querySelector('span.t'), nb = el.querySelector('b'); el.classList.remove('mini', 'oculto', 'izq', 'vert'); t.style.transform = ''; if (nb) { nb.style.transform = ''; }
        var r = t.getBoundingClientRect();
        if (!r.width) { return; }
        if (!bad(r)) { boxes.push(r); return; }
        if (o.z.soon) { el.classList.add('oculto'); return; }
        /* Segundo intento: el nombre a la izquierda del punto (el punto no se mueve) */
        el.classList.add('izq'); t.style.transform = 'translateX(' + (30 - t.offsetWidth) + 'px)';
        r = t.getBoundingClientRect();
        if (!bad(r)) { boxes.push(r); return; }
        el.classList.remove('izq'); t.style.transform = '';
        /* Nombres como texto del mapa: tercer intento, el nombre centrado arriba o abajo del punto */
        if (nb && document.documentElement.classList.contains('tm3d-air')) {
          var di = el.querySelector('i').getBoundingClientRect(), br = nb.getBoundingClientRect();
          var cx = (di.left + di.width / 2) - (br.left + br.width / 2), sx = di.left - br.left, ex = di.right - br.right;
          var ops = [[cx, -15], [cx, 15], [sx, -15], [sx, 15], [ex, -15], [ex, 15]];
          var ok = ops.some(function (op) {
            nb.style.transform = 'translate(' + op[0] + 'px,' + op[1] + 'px)';
            var rb = nb.getBoundingClientRect();
            if (bad(rb)) { return false; }
            boxes.push(rb, di); el.classList.add('vert'); return true;
          });
          if (ok) { return; }
          nb.style.transform = '';
        }
        el.classList.add('mini'); boxes.push(t.getBoundingClientRect());
      });
    /* Lugares conocidos: se esconden si se salen del mapa o tapan un nombre de zona */
    hitoEls.forEach(function (h) { h.style.visibility = ''; var r = h.getBoundingClientRect(); if (!r.width) { return; } if (bad(r)) { h.style.visibility = 'hidden'; } else { boxes.push(r); } });
    projMarkers.forEach(function (p) {
      p.el.classList.remove('chico');
      if (!p.el.classList.contains('on')) { return; }
      var r = p.el.querySelector('span').getBoundingClientRect();
      var hit = overlaps(r, boxes, 4);
      if (hit) { p.el.classList.add('chico'); } else { boxes.push(r); }
    });
  }
  var hlId = null;
  function towerPaint() {
    if (!map || !map.getLayer('proj')) { return; }
    var z = currentZone() || '__ninguna__';
    map.setPaintProperty('proj', 'fill-extrusion-color', ['case', ['==', ['get', 'id'], hlId || '__ninguno__'], LUX ? '#2E6B45' : '#7BD093', ['in', ['get', 'id'], ['literal', matchIds || []]], '#54B772', ['==', ['get', 'z'], z], LUX ? '#54B772' : '#5E9E70', LUX ? '#D8D3CB' : '#9C9698']);
  }
  function highlight(id) {
    if (id === hlId) { return; }
    hlId = id;
    projMarkers.forEach(function (p) { p.el.classList.toggle('hl', p.id === id); });
    towerPaint();
  }
  function cardSync() {
    function idOf(e) {
      var c = e.target && e.target.closest ? e.target.closest('.zw-pcard') : null;
      var m = c && (c.getAttribute('onclick') || '').match(/zwOpenProjectFicha\('([^']+)'\)/);
      return m ? m[1] : null;
    }
    document.addEventListener('mouseover', function (e) { var id = idOf(e); if (id) { highlight(id); } }, { passive: true });
    document.addEventListener('mouseout', function (e) { if (idOf(e) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.zw-pcard'))) { highlight(null); } }, { passive: true });
    /* Teléfono (patrón de Airbnb y Zillow): al deslizar las tarjetas, se ilumina en el mapa la que queda al centro;
       al tocar una tarjeta, también. */
    var t = null;
    function centered(box) {
      var r = box.getBoundingClientRect(), mid = r.left + r.width / 2, best = null, d = 1e9;
      box.querySelectorAll('.zw-pcard').forEach(function (c) {
        var q = c.getBoundingClientRect(); if (!q.width) { return; }
        var k = Math.abs(q.left + q.width / 2 - mid); if (k < d) { d = k; best = c; }
      });
      return best ? idOf({ target: best }) : null;
    }
    document.addEventListener('scroll', function (e) {
      if (!phone()) { return; }
      var box = e.target && e.target.querySelector ? e.target : null;
      if (!box || !box.querySelector('.zw-pcard')) { return; }
      clearTimeout(t); t = setTimeout(function () { var id = centered(box); if (id) { highlight(id); } }, 90);
    }, { passive: true, capture: true });
    document.addEventListener('touchstart', function (e) { var id = idOf(e); if (id) { highlight(id); } }, { passive: true });
  }
  function currentZone() { try { return (window.zwState && window.zwState.zone) || null; } catch (e) { return null; } }

  /* Vista general: encuadra todas las zonas con proyectos, inclinada pero sin mostrar el borde de los datos */
  function homeCam() {
    var b = new maplibregl.LngLatBounds(), k = 0;
    Object.keys(zoneMarkers).forEach(function (id) { if (!zoneMarkers[id].soon) { b.extend(zoneMarkers[id].ll); k++; } });
    if (!k) { return { center: HOME.center, zoom: HOME.zoom, pitch: HOME.pitch, bearing: HOME.bearing }; }
    var cam = map.cameraForBounds(b, { padding: pad(), bearing: HOME.bearing, maxZoom: 14 }) || {};
    return { center: cam.center || HOME.center, zoom: Math.max(phone() ? 10.3 : 11.3, Math.min(13.4, (cam.zoom || HOME.zoom) - 0.2)), pitch: phone() ? 40 : HOME.pitch, bearing: HOME.bearing };
  }
  /* La vista inicial se calcula una vez (con el panel como está al cargar) y «Regresar» vuelve exactamente a ella */
  var homeView = null;
  function home() { if (!homeView) { homeView = homeCam(); } return { center: homeView.center, zoom: homeView.zoom, pitch: homeView.pitch, bearing: homeView.bearing }; }
  function goHome(instant) {
    var o = home(); o.essential = true; o.padding = 0;
    if (instant || RM) { map.jumpTo(o); } else { o.duration = 1600; o.easing = function (t) { return 1 - Math.pow(1 - t, 3); }; map.easeTo(o); }
  }
  /* Límites para recorrer: el área de las zonas y proyectos que existen (sale de los datos), con margen de unos 3 km.
     Al sumar zonas o proyectos, el área crece sola. Zoom mínimo: un poco más lejos que la vista inicial. */
  function limits() {
    var b = new maplibregl.LngLatBounds(), k = 0;
    Object.keys(zoneMarkers).forEach(function (id) { b.extend(zoneMarkers[id].ll); k++; });
    projMarkers.forEach(function (p) { b.extend(p.ll); k++; });
    if (!k) { return; }
    /* El límite incluye lo que se ve en la vista inicial (con la inclinación) más un margen del 25 %,
       para que en teléfono el límite nunca obligue a acercar la cámara */
    try { var v = map.getBounds(); b.extend(v.getSouthWest()); b.extend(v.getNorthEast()); } catch (e) {}
    var sw = b.getSouthWest(), ne = b.getNorthEast();
    var mx = Math.max(0.02, (ne.lng - sw.lng) * 0.25), my = Math.max(0.02, (ne.lat - sw.lat) * 0.25);
    try { map.setMaxBounds([[sw.lng - mx, sw.lat - my], [ne.lng + mx, ne.lat + my]]); } catch (e) {}
    map.setMinZoom(Math.max(10.5, home().zoom - 0.6));
  }
  function goZone(id) {
    var zm = zoneMarkers[id]; if (!zm) { return; }
    var pts = projMarkers.filter(function (p) { return p.z === id; });
    /* Se encuadra el grupo principal: un proyecto suelto a más de 1,2 km de la mediana no aleja la cámara */
    if (pts.length > 2) {
      var med = function (k) { var a = pts.map(function (p) { return p.ll[k]; }).sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; };
      var mx = med(0), my = med(1), kx = 111320 * Math.cos(9 * Math.PI / 180), ky = 110570;
      var core = pts.filter(function (p) { return Math.hypot((p.ll[0] - mx) * kx, (p.ll[1] - my) * ky) < 1200; });
      if (core.length >= 2) { pts = core; }
    }
    /* cameraForBounds devuelve el centro real con el margen ya aplicado: se vuela con margen 0 para no desplazarlo
       dos veces (antes las torres quedaban corridas a un lado). Con un solo proyecto se encuadra un cuadro pequeño. */
    var b = new maplibregl.LngLatBounds(), one = pts.length < 2, br = map.getBearing() - 20;
    if (one) { var c0 = pts.length ? pts[0].ll : zm.ll; b.extend([c0[0] - 0.002, c0[1] - 0.002]); b.extend([c0[0] + 0.002, c0[1] + 0.002]); }
    else { pts.forEach(function (p) { b.extend(p.ll); }); }
    var cam = map.cameraForBounds(b, { padding: pad('zona'), maxZoom: one ? (phone() ? 13.9 : 14.4) : 15.4, bearing: br }) || {};
    var o = { center: cam.center || b.getCenter(), padding: 0 };
    o.zoom = Math.max(phone() ? 13.2 : 14.2, Math.min(cam.zoom || 15, 15.4));
    o.pitch = 58; o.bearing = br; o.essential = true;
    if (RM) { map.jumpTo(o); } else { o.duration = 2400; map.flyTo(o); }
  }
  function cta() {
    var widget = document.querySelector('.zonas-widget'), head = document.querySelector('.zonas-widget .zw-panel-head-top');
    if (!widget || !head || document.querySelector('.tm3d-cta')) { return; }
    var n = (window.PROJECTS || []).length, btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'tm3d-cta';
    btn.innerHTML = 'Ver los ' + n + ' proyectos <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>';
    btn.addEventListener('click', function () { var t = document.querySelector('.zonas-widget .zw-sheet-all'); if (t) { t.click(); } });
    head.parentNode.insertBefore(btn, head.nextSibling);
    widget.classList.add('tm3d-compacto');
  }
  function floaters() {
    var widget = document.querySelector('.zonas-widget');
    var wa = [].slice.call(document.querySelectorAll('a[href*="wa.me"]')).filter(function (a) { return getComputedStyle(a).position === 'fixed'; })[0];
    if (!widget || !wa) { return; }
    wa.classList.add('tm3d-wa');
    function upd() {
      var r = widget.getBoundingClientRect(), side = document.querySelector('.zonas-widget .zw-side-panel');
      var on = phone() && r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.6;
      document.body.classList.toggle('tm3d-mapa-vista', on);
      if (on && side) { document.body.style.setProperty('--tm3d-wa', Math.max(16, Math.round(window.innerHeight - side.getBoundingClientRect().top + 12)) + 'px'); }
    }
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
    new MutationObserver(upd).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    setInterval(upd, 1500); upd();
  }
  /* Ciudad viva (TJ, 11 dic 2026: «que el mapa se mueva»): después de la entrada la cámara gira muy despacio
     alrededor de las zonas. Se detiene al tocar, arrastrar o hacer rueda, al elegir una zona y con la pestaña oculta;
     una vez tocado no vuelve a girar solo (revisión 11 dic 2026). Tramos largos con easeTo (un solo moveend por tramo). */
  var orbita = (function () {
    var on = false, tramo = null, espera = null, oyentes = false, tocado = false, GRADOS = 18, MS = 15000;
    function sigue() {
      if (!on || !map || currentZone() || document.hidden) { return; }
      var b = map.getBearing() + GRADOS; tramo = b;
      map.easeTo({ bearing: b, duration: MS, easing: function (t) { return t; }, essential: false });
    }
    function fin() {
      if (tramo === null) { return; }
      var d = Math.abs(((map.getBearing() - tramo) % 360 + 540) % 360 - 180); tramo = null;
      if (on && d < 0.6) { sigue(); } else { pausa(); }
    }
    function pausa() {
      on = false; clearTimeout(espera);
      if (tramo !== null) { tramo = null; try { map.stop(); } catch (e) {} }
      /* Revisión (11 dic 2026): una vez que la persona toca el mapa, no vuelve a girar solo (moverle el mapa a quien
         está leyendo confunde). Solo se reanuda si se fue a otra pestaña sin haberlo tocado. */
      if (!tocado) { espera = setTimeout(function () { if (!currentZone() && !document.hidden) { empezar(); } }, 4000); }
    }
    function toque() { tocado = true; clearTimeout(espera); if (on || tramo !== null) { pausa(); } }
    function empezar() {
      if (RM || !map || on || currentZone()) { return; }
      if (!oyentes) {
        oyentes = true;
        var c = map.getContainer();
        ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) { c.addEventListener(ev, toque, { passive: true }); });
        if (widgetEl) { widgetEl.addEventListener('pointerdown', function (e) { if (!c.contains(e.target)) { toque(); } }, { passive: true }); }
        map.on('moveend', fin);
        document.addEventListener('visibilitychange', function () { if (document.hidden) { pausa(); } else if (!tocado && !on) { clearTimeout(espera); espera = setTimeout(function () { if (!currentZone()) { empezar(); } }, 1500); } });
      }
      on = true; sigue();
    }
    return { empezar: empezar, pausa: pausa };
  })();

  function syncZone() {
    if (!ready) { return; }
    var z = currentZone();
    if (z === lastZone) { return; }
    lastZone = z;
    Object.keys(zoneMarkers).forEach(function (k) { zoneMarkers[k].el.classList.toggle('on', k === z); });
    var wd = document.querySelector('.zonas-widget'); if (wd) { wd.classList.toggle('zw-zona-sel', !!z); }
    projMarkers.forEach(function (p) { p.el.classList.toggle('on', p.z === z); });
    try { towerPaint(); } catch (e) {}
    if (z) { goZone(z); } else { goHome(false); }
  }
  /* En teléfono, con el mapa a pantalla completa (zona elegida o modo explorar) se mueve con un dedo;
     en la página normal hacen falta dos dedos para que el dedo siga desplazando la página. */
  function gestures() {
    if (!map || !map.cooperativeGestures) { return; }
    var full = phone() && /\b(zw-zoomed|zw-explora)\b/.test(document.body.className);
    try { if (full) { map.cooperativeGestures.disable(); } else { map.cooperativeGestures.enable(); } } catch (e) {}
  }
  function nearClass() { if (wrap && map) { wrap.classList.toggle('cerca', map.getZoom() >= 14 && !!currentZone()); } }

  /* El sitio redibuja el mapa en zwRenderMap: después de eso movemos la cámara */
  function hookRender() {
    if (typeof window.zwRenderMap !== 'function' || window.zwRenderMap.__tm3d) { return; }
    var orig = window.zwRenderMap;
    var w = function () { var r = orig.apply(this, arguments); try { syncZone(); } catch (e) {} return r; };
    w.__tm3d = true;
    window.zwRenderMap = w;
  }

  /* Escape (revisión A4): galería → ficha de proyecto → ficha de zona → zona elegida */
  function shown(id) { var el = document.getElementById(id); return !!el && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden'; }
  function onKey(e) {
    if (e.key !== 'Escape' || e.defaultPrevented) { return; }
    try {
      var lb = document.getElementById('zwLightbox');
      if (lb && lb.offsetParent !== null && getComputedStyle(lb).visibility !== 'hidden' && getComputedStyle(lb).opacity !== '0') { window.zwCloseLightbox && window.zwCloseLightbox(); return; }
      var fs = window.zwFichaState || {};
      if (fs.openProjectId && shown('zw-project-ficha-overlay') && window.zwCloseProjectFicha) { window.zwCloseProjectFicha(); return; }
      /* El widget no borra openZoneId al cerrar la ficha de zona: se mira si la ficha se ve de verdad. */
      if (fs.openZoneId && shown('zw-zone-ficha-overlay') && window.zwCloseZoneFicha) { window.zwCloseZoneFicha(); return; }
      if (currentZone() && window.zwClearZone) { window.zwClearZone(); }
    } catch (err) {}
  }


  /* Enlace propio de cada ficha (?proyecto=slug). No depende del mapa 3D. */
  function deepLinks() {
    if (window.__tm3dLinks) { return; }
    if (typeof window.zwOpenProjectFicha !== 'function' || typeof window.zwCloseProjectFicha !== 'function') { return; }
    window.__tm3dLinks = true;
    function setParam(id) {
      try {
        var u = new URL(location.href);
        if (id) { u.searchParams.set('proyecto', id); } else { u.searchParams.delete('proyecto'); }
        if (u.href !== location.href) { history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
      } catch (e) {}
    }
    var oOpen = window.zwOpenProjectFicha;
    window.zwOpenProjectFicha = function (id) { var r = oOpen.apply(this, arguments); setParam(id); return r; };
    var oClose = window.zwCloseProjectFicha;
    window.zwCloseProjectFicha = function () { var r = oClose.apply(this, arguments); setParam(null); return r; };
    try {
      var want = new URL(location.href).searchParams.get('proyecto');
      var ok = want && (window.PROJECTS || []).some(function (p) { return p.id === want; });
      if (ok) { setTimeout(function () { try { window.zwOpenProjectFicha(want); } catch (e) {} }, 300); }
      else if (want) { setParam(null); }
    } catch (e) {}
  }

  /* ───────── Día y noche ─────────
     Selector discreto sobre el mapa. Cambia solo los colores; la cámara y los datos quedan igual. */
  function pintar() {
    C = TEMA === 'dia' ? DIA : NOCHE; LUX = TEMA === 'dia';
    var h = document.documentElement; h.classList.toggle('tm3d-dia', LUX); h.classList.toggle('tm3d-noche', !LUX);
    if (wrap) { wrap.style.background = C.sea; }
    if (veil) { veil.style.backgroundColor = LUX ? C.land : C.sea; veil.classList.toggle('poster', LUX); }
    document.querySelectorAll('.tm3d-tema button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.t === TEMA)); });
    var ic = document.querySelector('.tm3d-tema-ico'); if (ic) { ic.innerHTML = LUX ? ICO_T.luna : ICO_T.sol; ic.setAttribute('aria-label', LUX ? 'Ver el mapa de noche' : 'Ver el mapa de día'); }
    if (!map || !map.getLayer('land')) { return; }
    map.setPaintProperty('bg', 'background-color', C.sea);
    map.setPaintProperty('land', 'fill-color', ['match', ['get', 's'], ['forest', 'tree', 'grass', 'shrub', 'wetland'], C.veg, C.land]);
    map.setPaintProperty('water', 'fill-color', C.sea);
    map.setPaintProperty('roads', 'line-color', ['match', ['get', 'c'], ['motorway', 'trunk'], C.main, C.road]);
    map.setPaintProperty('bld', 'fill-extrusion-color', ['interpolate', ['linear'], ['get', 'h'], 0, C.b0, 160, C.b1]);
    map.setPaintProperty('icon', 'fill-extrusion-color', C.b1);
    map.setLight({ anchor: 'map', position: [1.4, 210, 35], color: '#ffffff', intensity: C.light });
    towerPaint();
  }
  var ICO_T = {
    sol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    luna: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'
  };
  function setTema(t) { if (t === TEMA) { return; } TEMA = t; try { localStorage.setItem('tm3dTema', t); } catch (e) {} pintar(); medir('tero_mapa_tema', { tema: t }); }
  function selectorTema() {
    if (!wrap || wrap.querySelector('.tm3d-tema')) { return; }
    var seg = document.createElement('div');
    seg.className = 'tm3d-tema'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Luz del mapa');
    seg.innerHTML = '<button type="button" data-t="dia">Día</button><button type="button" data-t="noche">Noche</button>';
    seg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { setTema(b.dataset.t); } });
    var ic = document.createElement('button');
    ic.type = 'button'; ic.className = 'tm3d-tema-ico';
    ic.addEventListener('click', function () { setTema(TEMA === 'dia' ? 'noche' : 'dia'); });
    wrap.appendChild(seg); wrap.appendChild(ic);
    pintar();
  }

  /* ───────── Buscador (1.13.0) ─────────
     Pensado para que se entienda sin explicación:
     1) Empieza por la intención (vivir, invertir, residencia por inversión).
     2) Se escribe como se habla: «2 recámaras frente al mar hasta 400 mil». Lo que se entiende se muestra en «Entendí».
     3) Filtros visibles con el número de proyectos en cada opción; las opciones sin resultados se apagan.
     4) Resultados en vivo en la lista y en el mapa, con orden y comparador de hasta 3 proyectos.
     Datos: PROJECTS y ZONES del widget (CMS); agotados según __zwEstado (sin precio y al final). */
  var WA_NUM = '50765584478';
  var QIV_MIN = 300000; /* PENDIENTE DE CONFIRMAR con abogado: fuentes de sep 2026 hablan de cambios en el monto */
  var MAR = ['cinta-costera', 'costa-del-este', 'punta-pacifica', 'coco-del-mar', 'ocean-reef-islands', 'causeway-de-amador', 'bella-vista-marbella'];
  function S0() { return { q: '', zona: null, precio: null, rec: null, entrega: null, tipo: null, qiv: null, lujo: null, orden: 'reco', cmp: [] }; }
  var LIM = 24, busFirma = '';
  var S = S0(), NL = {}, LIBRE = '', busEl = null, busOn = false, matchIds = null, cmpOn = false, masOn = false;
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function agotado(p) { try { return /agotado/i.test((window.__zwEstado || {})[p.id] || ''); } catch (e) { return false; } }
  function zn(id) { try { return window.zwZoneName ? window.zwZoneName(id) : id; } catch (e) { return id; } }
  function recRange(p) {
    var t = norm(p.habitaciones); if (!t) { return null; }
    var n = (t.match(/\d+/g) || []).map(Number); if (/estudio/.test(t)) { n.unshift(0); }
    return n.length ? [Math.min.apply(null, n), Math.max.apply(null, n)] : null;
  }
  function k$(n) { return n >= 1000000 ? '$' + (n / 1000000).toLocaleString('es-PA', { maximumFractionDigits: 1 }) + ' M' : '$' + Math.round(n / 1000) + ' mil'; }
  var GRUPOS = [
    { k: 'zona', t: 'Zona', ops: function () { return [{ v: 'mar', l: 'Frente al mar' }].concat((window.ZONES || []).filter(function (z) { return !zoneSoon(z.id); }).map(function (z) { return { v: z.id, l: z.name }; })); }, ok: function (p, v) { return v === 'mar' ? MAR.indexOf(p.zone) >= 0 : p.zone === v; } },
    { k: 'precio', t: 'Presupuesto', ops: function () { return (window.ZW_PRICE_RANGES || []).filter(function (r) { return r.id !== 'todos'; }).map(function (r) { return { v: r.id, l: r.label }; }); }, ok: function (p, v) { try { return window.zwPriceInRange(p.price, v); } catch (e) { return true; } } },
    { k: 'rec', t: 'Recámaras', ops: function () { return [{ v: 0, l: 'Estudio' }, { v: 1, l: '1' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4 o más' }]; }, ok: function (p, v) { var r = recRange(p); return !!r && (v === 4 ? r[1] >= 4 : r[0] <= v && r[1] >= v); } },
    { k: 'entrega', t: 'Entrega', ops: function () { return [{ v: 'Entrega inmediata', l: 'Lista para entrar' }, { v: 'Entrega futura', l: 'En construcción' }]; }, ok: function (p, v) { return p.entrega === v; } }
  ];
  /* Intención: tres opciones de una palabra. Nombres A (por defecto) o B (?nombres=b) para que TJ elija */
  var LUJO_MIN = 1000000;
  var NOMB_B = /[?&]nombres=b/.test(location.search);
  /* Etiquetas combinables del CMS (colección «Categorías», campo multirreferencia en Proyectos).
     Cada proyecto lleva <span class="zw-cat" data-cat="slug"> dentro de su ítem. Si un proyecto no
     tiene etiquetas, se usa la regla vieja (categoría / precio) como respaldo. */
  var TAGS = null;
  function tagsDe(p) {
    if (!TAGS) {
      TAGS = {};
      [].forEach.call(document.querySelectorAll('.zw-cat[data-cat]'), function (el) {
        var item = el.closest('.w-dyn-item'); item = item && item.parentElement && item.parentElement.closest('.w-dyn-item');
        var d = item && item.querySelector('[data-slug]'); var sl = d && d.getAttribute('data-slug');
        var c = norm(el.getAttribute('data-cat') || '').trim();
        if (sl && c) { (TAGS[sl] = TAGS[sl] || []).push(c); }
      });
    }
    return TAGS[p.id] || null;
  }
  function esTipo(p, v) { var t = tagsDe(p); return t ? t.indexOf(norm(v).trim()) >= 0 : p.category === v; }
  function esLujo(p) { var t = tagsDe(p); return t ? t.indexOf('lujo') >= 0 : p.price >= LUJO_MIN; }
  var INTENCION = [
    { k: 'tipo', v: 'Residencial', t: NOMB_B ? 'Para vivir' : 'Residencial', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>' },
    { k: 'tipo', v: 'Inversión', t: NOMB_B ? 'Para invertir' : 'Inversión', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16"/><path d="M6 15l4-4 3 3 5-6"/><path d="M15 8h3v3"/></svg>' },
    { k: 'lujo', v: true, t: NOMB_B ? 'Alto lujo' : 'Lujo', ico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16M15 4l-3 16"/></svg>' }
  ];
  var IDEAS = ['Lista para entrar', 'Hasta 300 mil', '2 recámaras frente al mar', 'Para invertir en Cinta Costera', '3 recámaras en Santa María'];
  var ORDENES = [{ v: 'reco', l: 'Recomendados' }, { v: 'barato', l: 'Menor precio' }, { v: 'caro', l: 'Mayor precio' }, { v: 'm2', l: 'Menor precio por m²' }];
  var STOP = 'de del la las el los en con y o a al un una unos unas que para por mi me quiero busco buscando apartamento apartamentos apto aptos proyecto proyectos cerca zona sector algo tipo dolares usd'.split(' ');

  /* Lenguaje natural: convierte la frase en filtros. Lo que no se entiende se busca como texto libre. */
  function parse(txt) {
    var t = ' ' + norm(txt).replace(/[,$]/g, ' ').replace(/\s+/g, ' ') + ' ', o = {};
    function cut(re) { t = t.replace(re, ' '); }
    function num(n, u) { n = parseFloat(String(n).replace(/\.(?=\d{3}\b)/g, '')); if (!u && n < 10) { u = 'm'; } if (/^(m|millon|millones)$/.test(u || '')) { return n * 1000000; } if (/^(mil|k)$/.test(u || '') || n < 10000) { return n * 1000; } return n; }
    var m;
    if ((m = t.match(/ (?:hasta|menos de|maximo|max|bajo|tope|no mas de) (\d[\d.]*) ?(mil|k|m|millon|millones)? /))) { o.max = num(m[1], m[2]); cut(m[0]); }
    if ((m = t.match(/ (?:desde|mas de|minimo|arriba de|sobre) (\d[\d.]*) ?(mil|k|m|millon|millones)? /))) { o.min = num(m[1], m[2]); cut(m[0]); }
    if ((m = t.match(/ (\d) ?(?:recamaras?|habitacion(?:es)?|cuartos?|dormitorios?|rec|hab)\b/))) { o.rec = Math.min(4, +m[1]); cut(m[0]); }
    if (/ (estudio|monoambiente|loft) /.test(t)) { o.rec = 0; cut(/ (estudio|monoambiente|loft) /); }
    if (o.max === undefined && (m = t.match(/ (\d[\d.]*) ?(mil|k|millon|millones) /))) { o.max = num(m[1], m[2]); cut(m[0]); }
    if (/ (inmediata|lista|listo|listos|listas|terminado|ya) /.test(t)) { o.entrega = 'Entrega inmediata'; cut(/ (entrega )?(inmediata|lista|listo|listos|listas|terminado|ya)( para entrar| para mudarse)? /); }
    if (/ (construccion|preventa|planos|futura|en obra) /.test(t)) { o.entrega = 'Entrega futura'; cut(/ (en )?(construccion|preventa|planos|futura|obra) /); }
    if (/ (invertir|inversion|inversionista|renta|rentar|alquiler|airbnb|hotelera) /.test(t)) { o.tipo = 'Inversión'; cut(/ (para )?(invertir|inversion|inversionista|renta|rentar|alquiler|airbnb|licencia hotelera|hotelera) /); }
    if (/ (vivir|familia|hogar|casa|residencial|mudarme) /.test(t)) { o.tipo = 'Residencial'; cut(/ (para )?(vivir|familia|hogar|casa|residencial|mudarme) /); }
    if (/ (lujo|lujoso|lujosa|exclusivo|premium|penthouse) /.test(t)) { o.lujo = true; cut(/ (de )?(lujo|lujoso|lujosa|exclusivo|premium|penthouse) /); }
    if (/ (qiv|residencia|visa|inversionista calificado) /.test(t)) { o.qiv = true; cut(/ (qiv|residencia|visa|inversionista calificado) /); }
    if (/ (mar|playa|oceano|frente al mar|vista al mar|costa) /.test(t) && !/costa del este/.test(t)) { o.zona = 'mar'; cut(/ (frente al |vista al |cerca del |junto al )?(mar|playa|oceano|costa) /); }
    (window.ZONES || []).forEach(function (z) { var n = norm(z.name).replace(/[·]/g, ' ').replace(/\s+/g, ' ').trim(); var short = n.split(' ')[0]; if (t.indexOf(' ' + n + ' ') >= 0) { o.zona = z.id; t = t.replace(' ' + n + ' ', ' '); } else if (short.length > 4 && ['santa', 'costa', 'punta', 'cinta', 'bella', 'ocean', 'coco'].indexOf(short) < 0 && t.indexOf(' ' + short + ' ') >= 0) { o.zona = z.id; t = t.replace(' ' + short + ' ', ' '); } });
    var libre = t.split(' ').filter(function (w) { return w && STOP.indexOf(w) < 0; }).join(' ');
    return { f: o, libre: libre };
  }
  function val(k) { return S[k] !== null && S[k] !== undefined ? S[k] : (NL[k] !== undefined ? NL[k] : null); }
  function textOk(p) {
    if (!LIBRE) { return true; }
    var hay = norm([p.name, p.promotora, p.category, p.entrega, zn(p.zone)].join(' '));
    return LIBRE.split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function results(skip) {
    var list = (window.PROJECTS || []).filter(function (p) {
      if (!textOk(p)) { return false; }
      if (!GRUPOS.every(function (g) { var v = val(g.k); return g.k === skip || v === null || g.ok(p, v); })) { return false; }
      if (skip !== 'tipo' && val('tipo') !== null && !esTipo(p, val('tipo'))) { return false; }
      if (skip !== 'qiv' && val('qiv') && (agotado(p) || !(p.price >= QIV_MIN))) { return false; }
      if (skip !== 'lujo' && val('lujo') && !esLujo(p)) { return false; }
      if (NL.max !== undefined && skip !== 'precio' && !(p.price <= NL.max)) { return false; }
      if (NL.min !== undefined && skip !== 'precio' && !(p.price >= NL.min)) { return false; }
      return true;
    });
    if (skip === null) { list = ordenar(list); }
    return list;
  }
  function ordenar(list) {
    var o = S.orden, idx = {}; (window.PROJECTS || []).forEach(function (p, i) { idx[p.id] = i; });
    function m2(p) { return p.price && p.m2Min ? p.price / p.m2Min : Infinity; }
    return list.slice().sort(function (a, b) {
      var ag = agotado(a) - agotado(b); if (ag) { return ag; }
      if (o === 'barato') { return (a.price || Infinity) - (b.price || Infinity); }
      if (o === 'caro') { return (b.price || 0) - (a.price || 0); }
      if (o === 'm2') { return m2(a) - m2(b); }
      return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || idx[a.id] - idx[b.id];
    });
  }
  function activos() {
    var n = (LIBRE ? 1 : 0) + Object.keys(NL).length;
    ['zona', 'precio', 'rec', 'entrega', 'tipo', 'qiv', 'lujo'].forEach(function (k) { if (S[k] !== null && NL[k] === undefined) { n++; } });
    return n;
  }
  function money(n) { try { return window.zwUsd ? window.zwUsd(n) : '$' + Math.round(n).toLocaleString('en-US'); } catch (e) { return '$' + n; } }
  function entendi() {
    var a = [];
    if (NL.tipo) { a.push(NL.tipo === 'Inversión' ? 'para invertir' : 'para vivir'); }
    if (NL.qiv) { a.push('residencia por inversión'); }
    if (NL.lujo) { a.push('lujo'); }
    if (NL.rec !== undefined) { a.push(NL.rec === 0 ? 'estudio' : NL.rec === 4 ? '4 o más recámaras' : NL.rec + (NL.rec === 1 ? ' recámara' : ' recámaras')); }
    if (NL.zona) { a.push(NL.zona === 'mar' ? 'frente al mar' : 'en ' + zn(NL.zona)); }
    if (NL.entrega) { a.push(NL.entrega === 'Entrega inmediata' ? 'lista para entrar' : 'en construcción'); }
    if (NL.min !== undefined) { a.push('desde ' + k$(NL.min)); }
    if (NL.max !== undefined) { a.push('hasta ' + k$(NL.max)); }
    if (LIBRE) { a.push('«' + LIBRE + '»'); }
    return a;
  }
  var ICO = {
    lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    mas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 6v12M6 12h12"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    atras: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'
  };
  function busBuild() {
    busEl = document.createElement('div');
    busEl.className = 'tm3d-bus'; busEl.setAttribute('role', 'dialog'); busEl.setAttribute('aria-modal', 'true'); busEl.setAttribute('aria-label', 'Buscar proyectos');
    busEl.innerHTML = '<div class="tm3d-bus-fondo"></div><div class="tm3d-bus-hoja"><div class="tm3d-bus-asa"></div>' +
      '<div class="tm3d-bus-cab"><h2>Buscar</h2><button type="button" class="tm3d-bus-x" aria-label="Cerrar">' + ICO.x + '</button></div>' +
      '<label class="tm3d-bus-campo">' + ICO.lupa + '<input type="search" enterkeyhint="search" autocomplete="off" placeholder="Zona, proyecto o «2 recámaras»" aria-label="Escribe lo que buscas"><button type="button" class="tm3d-bus-borrar" aria-label="Borrar texto">' + ICO.x + '</button></label>' +
      '<div class="tm3d-bus-entendi" aria-live="polite"></div>' +
      '<div class="tm3d-bus-cuerpo"><div class="tm3d-bus-sug"></div><div class="tm3d-bus-int"></div><div class="tm3d-bus-grupos"></div>' +
      '<div class="tm3d-bus-resh"><div class="tm3d-bus-n" aria-live="polite"></div><label class="tm3d-bus-orden"><span>Ordenar</span><select aria-label="Ordenar resultados">' + ORDENES.map(function (o) { return '<option value="' + o.v + '">' + o.l + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="tm3d-bus-lista"></div></div>' +
      '<div class="tm3d-bus-cmp" hidden></div>' +
      '<div class="tm3d-bus-pie"><button type="button" class="tm3d-bus-limpiar">Limpiar</button><button type="button" class="tm3d-bus-comparar" hidden></button><button type="button" class="tm3d-bus-ver"></button></div></div>';
    document.body.appendChild(busEl);
    var inp = busEl.querySelector('input');
    inp.addEventListener('input', function () { S.q = inp.value.trim(); var r = parse(S.q); NL = r.f; LIBRE = r.libre; busPaint(); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); medir('tero_busqueda_texto', { texto: S.q.slice(0, 60), entendido: Object.keys(NL).join(','), resultados: results(null).length }); } });
    busEl.querySelector('.tm3d-bus-borrar').addEventListener('click', function () { setQ(''); inp.focus(); });
    busEl.querySelector('.tm3d-bus-x').addEventListener('click', function () { busClose(false); });
    busEl.querySelector('.tm3d-bus-fondo').addEventListener('click', function () { busClose(false); });
    busEl.querySelector('.tm3d-bus-limpiar').addEventListener('click', function () { busReset(); busPaint(); });
    busEl.querySelector('.tm3d-bus-ver').addEventListener('click', function () { busClose(true); });
    busEl.querySelector('.tm3d-bus-comparar').addEventListener('click', function () { cmpShow(true); });
    busEl.querySelector('select').addEventListener('change', function (e) { S.orden = e.target.value; busPaint(); medir('tero_busqueda_orden', { orden: S.orden }); });
    busEl.querySelector('.tm3d-bus-cuerpo').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      if (b.dataset.mas !== undefined) { masOn = !masOn; busPaint(); return; }
      if (b.dataset.masres !== undefined) { LIM += 24; busPaint(); return; }
      if (b.dataset.idea) { setQ(b.dataset.idea); medir('tero_busqueda_idea', { idea: b.dataset.idea }); return; }
      if (b.dataset.sz) { setQ(''); S.zona = b.dataset.sz; busPaint(); return; }
      if (b.dataset.sp) { abrir(b.dataset.sp); return; }
      if (b.dataset.cmp) { cmpToggle(b.dataset.cmp); return; }
      var k = b.dataset.k; if (!k || b.disabled) { return; }
      var v = k === 'rec' ? Number(b.dataset.v) : (k === 'qiv' || k === 'lujo') ? true : b.dataset.v;
      var cur = val(k);
      if (NL[k] !== undefined) { delete NL[k]; S[k] = cur === v ? null : v; } else { S[k] = S[k] === v ? null : v; }
      if (k === 'precio') { delete NL.max; delete NL.min; }
      busPaint(); medir('tero_busqueda_filtro', { filtro: k, valor: String(v), activo: val(k) !== null, resultados: results(null).length });
    });
    var lista = busEl.querySelector('.tm3d-bus-lista');
    lista.addEventListener('click', function (e) {
      if (e.target.closest('[data-cmp]')) { return; }
      var r = e.target.closest('[data-id]'); if (r) { abrir(r.dataset.id); }
    });
    lista.addEventListener('mouseover', function (e) { var r = e.target.closest('[data-id]'); if (r) { try { highlight(r.dataset.id); } catch (err) {} } });
    lista.addEventListener('mouseleave', function () { try { highlight(null); } catch (err) {} });
    busEl.querySelector('.tm3d-bus-cmp').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      if (b.dataset.volver !== undefined) { cmpShow(false); }
      else if (b.dataset.quitar) { cmpToggle(b.dataset.quitar); if (S.cmp.length < 2) { cmpShow(false); } else { cmpShow(true); } }
      else if (b.dataset.ficha) { abrir(b.dataset.ficha); }
    });
    busEl.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (cmpOn) { cmpShow(false); } else { busClose(false); } } });
  }
  function setQ(q) { var inp = busEl.querySelector('input'); inp.value = q; S.q = q.trim(); var r = parse(S.q); NL = r.f; LIBRE = r.libre; busPaint(); }
  function abrir(id) { medir('tero_busqueda_resultado', { proyecto: id, resultados: results(null).length }); busClose(true); setTimeout(function () { try { window.zwOpenProjectFicha(id); } catch (err) {} }, 60); }
  function chip(k, o, base) {
    var g = GRUPOS.filter(function (x) { return x.k === k; })[0];
    var c = base.filter(function (p) { return g.ok(p, o.v); }).length, on = val(k) === o.v;
    return '<button type="button" data-k="' + k + '" data-v="' + esc(o.v) + '" aria-pressed="' + on + '"' + (c || on ? '' : ' disabled') + ' class="' + (on ? 'on' : '') + '">' + esc(o.l) + '<small>' + c + '</small></button>';
  }
  function busPaint() {
    if (!busEl) { return; }
    var res = results(null), n = res.length;
    busEl.querySelector('.tm3d-bus-borrar').style.visibility = S.q ? 'visible' : 'hidden';
    /* Entendí: lo que la frase convirtió en filtros */
    var en = S.q ? entendi() : [];
    var ent = busEl.querySelector('.tm3d-bus-entendi');
    ent.innerHTML = en.length ? '<span>Entendí</span>' + en.map(function (x) { return '<b>' + esc(x) + '</b>'; }).join('') : '';
    ent.hidden = !en.length;
    /* Sugerencias mientras escribe, o ideas para empezar */
    var sug = busEl.querySelector('.tm3d-bus-sug'), h = '';
    if (S.q.length >= 2) {
      var qn = norm(S.q), items = [];
      (window.ZONES || []).filter(function (z) { return !zoneSoon(z.id) && norm(z.name).indexOf(qn) >= 0; }).slice(0, 2).forEach(function (z) { items.push('<button type="button" data-sz="' + esc(z.id) + '"><i>Zona</i>' + esc(z.name) + '</button>'); });
      (window.PROJECTS || []).filter(function (p) { return norm(p.name).indexOf(qn) >= 0 || norm(p.promotora).indexOf(qn) >= 0; }).slice(0, 4).forEach(function (p) { items.push('<button type="button" data-sp="' + esc(p.id) + '"><i>' + (norm(p.name).indexOf(qn) >= 0 ? 'Proyecto' : esc(p.promotora)) + '</i>' + esc(p.name) + '</button>'); });
      if (items.length) { h = '<div class="tm3d-bus-sugl">' + items.join('') + '</div>'; }
    }
    sug.innerHTML = h;
    /* Intención: tres tarjetas de una palabra */
    var intBase = { tipo: results('tipo'), lujo: results('lujo') };
    busEl.querySelector('.tm3d-bus-int').innerHTML = '<div class="tm3d-bus-cards">' + INTENCION.map(function (i) {
      var on = val(i.k) === i.v, c = intBase[i.k].filter(function (p) { return i.k === 'lujo' ? esLujo(p) : esTipo(p, i.v); }).length;
      return '<button type="button" data-k="' + i.k + '" data-v="' + esc(i.v) + '" aria-pressed="' + on + '" class="' + (on ? 'on' : '') + '"' + (c || on ? '' : ' disabled') + '>' + i.ico + '<b>' + i.t + '</b><small>' + c + '</small></button>';
    }).join('') + '</div>' + (val('qiv') ? '<p class="tm3d-bus-aviso">Desde $300 mil, monto de referencia para la residencia por inversión. Se confirma con un asesor.</p>' : '');
    /* Filtros: zona y presupuesto a la vista; recámaras y entrega en «Más filtros» */
    var extra = GRUPOS.slice(2).some(function (g) { return val(g.k) !== null; });
    busEl.querySelector('.tm3d-bus-grupos').innerHTML = GRUPOS.map(function (g, gi) {
      if (gi >= 2 && !masOn && !extra) { return ''; }
      var base = results(g.k);
      return '<div class="tm3d-bus-g"><div class="tm3d-bus-gt">' + g.t + '</div><div class="tm3d-bus-chips">' + g.ops().map(function (o) { return chip(g.k, o, base); }).join('') + '</div></div>';
    }).join('') + (extra ? '' : '<button type="button" class="tm3d-bus-mas" data-mas aria-expanded="' + masOn + '">' + (masOn ? 'Menos filtros' : 'Más filtros') + '</button>');
    busEl.querySelector('.tm3d-bus-n').textContent = n === 1 ? '1 proyecto' : n + ' proyectos';
    busEl.querySelector('select').value = S.orden;
    /* Carga progresiva: 24 a la vez (pensado para catálogos de cientos o miles de proyectos) */
    var firma = JSON.stringify([S.zona, S.precio, S.rec, S.entrega, S.tipo, S.qiv, S.lujo, S.orden, NL, LIBRE]);
    if (firma !== busFirma) { busFirma = firma; LIM = 24; }
    var vis = res.slice(0, LIM);
    busEl.querySelector('.tm3d-bus-lista').innerHTML = n ? vis.map(function (p) {
      var ag = agotado(p), en = S.cmp.indexOf(p.id) >= 0;
      var sub = [zn(p.zone), p.habitaciones ? p.habitaciones + (/estudio|oficina/i.test(p.habitaciones) ? '' : ' rec.') : '', p.entrega === 'Entrega inmediata' ? 'Lista para entrar' : (p.entrega ? 'En construcción' : '')].filter(Boolean).join(' · ');
      return '<div class="tm3d-bus-r' + (ag ? ' ago' : '') + '" data-id="' + esc(p.id) + '" role="button" tabindex="0"><span class="tm3d-bus-f"' + (p.foto ? ' style="background-image:url(\'' + esc(p.foto) + '\')"' : '') + '></span><span class="tm3d-bus-rt"><b>' + esc(p.name) + '</b><span>' + esc(sub) + '</span><em>' + (ag ? 'Agotado' : p.price ? 'Desde ' + money(p.price) : 'Consultar') + '</em></span>' +
        (ag ? '' : '<button type="button" class="tm3d-bus-c' + (en ? ' on' : '') + '" data-cmp="' + esc(p.id) + '" aria-pressed="' + en + '" aria-label="Comparar ' + esc(p.name) + '">' + (en ? ICO.ok : ICO.mas) + '</button>') + '</div>';
    }).join('') + (n > LIM ? '<button type="button" class="tm3d-bus-masres" data-masres>Ver más (' + (n - LIM) + ')</button>' : '') : '<div class="tm3d-bus-vacio"><b>Sin proyectos con esta búsqueda</b><span>Prueba quitando un filtro o escribiendo menos palabras.</span></div>';
    var mr = busEl.querySelector('.tm3d-bus-masres');
    if (mr && 'IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); LIM += 24; busPaint(); } }, { root: busEl.querySelector('.tm3d-bus-cuerpo'), rootMargin: '200px' }); io.observe(mr); }
    var ver = busEl.querySelector('.tm3d-bus-ver');
    ver.textContent = n ? (n === 1 ? 'Ver 1 en el mapa' : 'Ver ' + n + ' en el mapa') : 'Sin resultados';
    ver.disabled = !n;
    var cb = busEl.querySelector('.tm3d-bus-comparar');
    cb.hidden = S.cmp.length < 2; cb.textContent = 'Comparar ' + S.cmp.length;
    busEl.querySelector('.tm3d-bus-limpiar').style.display = activos() && S.cmp.length < 2 ? '' : 'none';
    matchIds = activos() ? res.map(function (p) { return p.id; }) : null;
    try { towerPaint(); } catch (e) {}
  }
  /* Comparador: hasta 3 proyectos lado a lado, con los datos que más pesan al decidir */
  function cmpToggle(id) {
    var i = S.cmp.indexOf(id);
    if (i >= 0) { S.cmp.splice(i, 1); } else { if (S.cmp.length >= 3) { S.cmp.shift(); } S.cmp.push(id); medir('tero_comparar_agregar', { proyecto: id, total: S.cmp.length }); }
    busPaint();
  }
  function cmpShow(on) {
    cmpOn = on && S.cmp.length >= 2;
    var box = busEl.querySelector('.tm3d-bus-cmp'); box.hidden = !cmpOn;
    busEl.classList.toggle('cmp', cmpOn);
    if (!cmpOn) { busPaint(); return; }
    medir('tero_comparar_ver', { proyectos: S.cmp.join(',') });
    var ps = S.cmp.map(function (id) { return (window.PROJECTS || []).filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
    function row(t, f) { return '<tr><th>' + t + '</th>' + ps.map(function (p) { return '<td>' + f(p) + '</td>'; }).join('') + '</tr>'; }
    function m2(p) { return p.m2Min ? (p.m2Max && p.m2Max !== p.m2Min ? p.m2Min + '–' + p.m2Max : p.m2Min) + ' m²' : '—'; }
    var precios = ps.map(function (p) { return p.price || Infinity; }), minP = Math.min.apply(null, precios);
    var txt = 'Hola TERO, quiero comparar ' + ps.map(function (p) { return p.name; }).join(', ').replace(/, ([^,]*)$/, ' y $1') + '. ¿Me ayudan a decidir?';
    box.innerHTML = '<div class="tm3d-cmp-cab"><button type="button" data-volver aria-label="Volver a los resultados">' + ICO.atras + '</button><h3>Comparar</h3></div>' +
      '<div class="tm3d-cmp-tabla"><table><thead><tr><th></th>' + ps.map(function (p) { return '<td><span class="tm3d-bus-f" style="background-image:url(\'' + esc(p.foto || '') + '\')"></span><b>' + esc(p.name) + '</b><button type="button" class="tm3d-cmp-q" data-quitar="' + esc(p.id) + '">Quitar</button></td>'; }).join('') + '</tr></thead><tbody>' +
      row('Precio desde', function (p) { return p.price ? '<strong' + (p.price === minP ? ' class="mejor"' : '') + '>' + money(p.price) + '</strong>' : 'Consultar'; }) +
      row('Zona', function (p) { return esc(zn(p.zone)); }) +
      row('Tamaño', function (p) { return m2(p); }) +
      row('Precio por m²', function (p) { return p.price && p.m2Min ? money(Math.round(p.price / p.m2Min)) : '—'; }) +
      row('Recámaras', function (p) { return esc(p.habitaciones || '—'); }) +
      row('Baños', function (p) { return esc(p.banos || '—'); }) +
      row('Entrega', function (p) { return p.entrega === 'Entrega inmediata' ? 'Lista para entrar' : 'En construcción'; }) +
      row('Tipo', function (p) { return p.category === 'Inversión' ? 'Para invertir' : 'Para vivir'; }) +
      row('Promotora', function (p) { return esc(p.promotora || '—'); }) +
      row('', function (p) { return '<button type="button" class="tm3d-cmp-ficha" data-ficha="' + esc(p.id) + '">Ver ficha</button>'; }) +
      '</tbody></table></div><p class="tm3d-bus-nota">Precio por m²: precio desde ÷ tamaño menor (ESTIMADO). Precios referenciales y sujetos a cambio de la promotora.</p>' +
      '<a class="tm3d-cmp-wa" target="_blank" rel="noopener" href="https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(txt) + '">Preguntar a un asesor por WhatsApp</a>';
  }
  function busReset() { S = S0(); NL = {}; LIBRE = ''; cmpOn = false; if (busEl) { busEl.querySelector('input').value = ''; busEl.classList.remove('cmp'); busEl.querySelector('.tm3d-bus-cmp').hidden = true; } }
  function busOpen() {
    if (!/[?&]buscador=viejo/.test(location.search)) { conOpen('c'); return; }
    if (!busEl) { busBuild(); }
    busOn = true; busPaint(); medir('tero_busqueda_abrir');
    document.documentElement.classList.add('tm3d-bus-abierto');
    busEl.classList.add('on');
    if (!phone()) { setTimeout(function () { busEl.querySelector('input').focus(); }, 80); }
  }
  function busClose(apply) {
    if (!busEl) { return; }
    busOn = false; busEl.classList.remove('on');
    if (apply) { medir('tero_busqueda_aplicar', { texto: S.q.slice(0, 60), filtros: activos(), resultados: results(null).length }); }
    document.documentElement.classList.remove('tm3d-bus-abierto');
    if (cmpOn) { cmpShow(false); }
    busApply();
  }
  function busApply() {
    var act = activos() > 0, z = val('zona');
    try {
      if (act && window.zwState) { window.zwState.reco = 'todos'; }
      if (z && z !== 'mar' && window.zwState && window.zwState.zone !== z) { window.zwSelectZone(z); }
      else if (window.zwRenderAll) { window.zwRenderAll(); }
    } catch (e) {}
    busBadge();
    if (act && (!z || z === 'mar')) { fitResults(); }
  }
  function fitResults() {
    if (!map || !ready || !matchIds || !matchIds.length) { return; }
    var b = null;
    matchIds.forEach(function (id) { var u = ubic(id); if (u && u.ll) { if (!b) { b = new maplibregl.LngLatBounds(u.ll, u.ll); } else { b.extend(u.ll); } } });
    if (!b) { return; }
    projMarkers.forEach(function (p) { p.el.classList.toggle('on', matchIds.indexOf(p.id) >= 0 || p.z === currentZone()); });
    var cam = map.cameraForBounds(b, { padding: pad('zona'), bearing: HOME.bearing, maxZoom: 15 });
    if (!cam) { return; }
    var o = { center: cam.center, zoom: Math.max(phone() ? 11.5 : 12.3, Math.min(cam.zoom - 0.3, 15)), pitch: 52, bearing: HOME.bearing, essential: true, padding: 0 };
    if (RM) { map.jumpTo(o); } else { o.duration = 1800; map.flyTo(o); }
    setTimeout(declutter, RM ? 50 : 1900);
  }

  /* Medición: si el sitio tiene Google Analytics (gtag) o dataLayer, se envían eventos sin datos personales */
  function medir(ev, d) {
    try { d = d || {}; d.tm3d_version = VERSION; if (typeof window.gtag === 'function') { window.gtag('event', ev, d); } else if (window.dataLayer && window.dataLayer.push) { d.event = ev; window.dataLayer.push(d); } } catch (e) {}
  }
  function busLimpiar() {
    busReset(); matchIds = null;
    try { towerPaint(); } catch (e) {}
    projMarkers.forEach(function (p) { p.el.classList.toggle('on', p.z === currentZone()); });
    try { window.zwRenderAll(); } catch (e) {}
    busBadge();
    if (!currentZone()) { try { goHome(false); } catch (e) {} }
    medir('tero_busqueda_limpiar');
  }
  function busBadge() {
    var n = activos();
    document.querySelectorAll('.tm3d-bus-badge').forEach(function (b) { b.textContent = n; b.style.display = n ? '' : 'none'; });
    var c = document.querySelector('.tm3d-cta');
    if (c) {
      var k = n ? results(null).length : (window.PROJECTS || []).length;
      c.firstChild.nodeValue = n ? (k === 1 ? 'Ver 1 proyecto ' : 'Ver ' + k + ' proyectos ') : 'Ver los ' + k + ' proyectos ';
    }
    var w = document.querySelector('.zonas-widget'); if (w) { w.classList.toggle('tm3d-filtrado', n > 0); }
    /* Resumen visible de la búsqueda activa, con un toque para quitarla */
    var head = document.querySelector('.zonas-widget .zw-panel-head-top'), r = document.querySelector('.tm3d-activos');
    if (n && head) {
      if (!r) { r = document.createElement('div'); r.className = 'tm3d-activos'; head.parentNode.insertBefore(r, head.nextSibling); r.addEventListener('click', function (e) { if (e.target.closest('button')) { busLimpiar(); } }); }
      var etiquetas = entendi().filter(function (x) { return x.charAt(0) !== '«'; });
      if (LIBRE) { etiquetas.unshift('«' + LIBRE + '»'); }
      GRUPOS.forEach(function (g) { if (S[g.k] !== null && NL[g.k] === undefined) { var o = g.ops().filter(function (x) { return x.v === S[g.k]; })[0]; if (o) { etiquetas.push(g.k === 'rec' ? o.l + ' rec.' : o.l); } } });
      if (S.tipo && NL.tipo === undefined) { etiquetas.push(S.tipo === 'Inversión' ? 'Para invertir' : 'Para vivir'); }
      if (S.qiv && NL.qiv === undefined) { etiquetas.push('Residencia'); }
      if (S.lujo && NL.lujo === undefined) { etiquetas.push('Lujo'); }
      var k = results(null).length;
      r.innerHTML = '<span>' + (k === 1 ? '1 proyecto' : k + ' proyectos') + ' · ' + esc(etiquetas.join(', ')) + '</span><button type="button">Quitar</button>';
    } else if (r) { r.parentNode.removeChild(r); }
    try { chipsPaint(); } catch (e) {}
  }
  function buscador() {
    if (typeof window.zwBaseList !== 'function' || window.zwBaseList.__tm3d) { return; }
    /* La lista del widget respeta la búsqueda cuando hay algo activo */
    var orig = window.zwBaseList;
    var w = function () {
      if (!activos()) { return orig.apply(this, arguments); }
      var z = window.zwState && window.zwState.zone, r = results(null);
      return z ? r.filter(function (p) { return p.zone === z; }) : r;
    };
    w.__tm3d = true; window.zwBaseList = w;
    /* Si alguien limpia los filtros del widget (o vuelve a la vista general), la búsqueda también se limpia */
    if (typeof window.zwClearAllFilters === 'function') { var oc = window.zwClearAllFilters; window.zwClearAllFilters = function () { busReset(); matchIds = null; try { towerPaint(); } catch (e) {} busBadge(); return oc.apply(this, arguments); }; }
    function bind() {
      document.querySelectorAll('[onclick*="zwToggleFilters"]').forEach(function (b) {
        if (b.__tm3dBus) { return; }
        b.__tm3dBus = true; b.removeAttribute('onclick');
        b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); busOpen(); });
        if (!b.querySelector('.tm3d-bus-badge')) { var s = document.createElement('span'); s.className = 'tm3d-bus-badge'; s.style.display = 'none'; b.appendChild(s); }
      });
    }
    bind(); new MutationObserver(bind).observe(document.querySelector('.zonas-widget') || document.body, { childList: true, subtree: true });
    /* El botón verde del teléfono abre todos los proyectos (antes abría solo los recomendados) */
    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('.tm3d-cta')) { return; }
      try { if (!activos() && window.zwState && window.zwState.reco !== 'todos') { window.zwState.reco = 'todos'; window.zwRenderAll(); } } catch (err) {}
    }, true);
    /* Contacto: clic a WhatsApp con el proyecto abierto y si venía de una búsqueda (para medir búsqueda → contacto) */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="wa.me"],a[href*="whatsapp"]'); if (!a) { return; }
      var fs = window.zwFichaState || {};
      medir('tero_whatsapp_clic', { proyecto: fs.openProjectId || '', zona: currentZone() || '', con_busqueda: activos() > 0 });
    }, true);
    busBadge();
  }


  /* ───────── Botones sobre el mapa + «Ayúdame a elegir» (1.16.0, opción C que eligió TJ) ─────────
     Botones: Residencial · Inversión · Lujo · Precio · Zona. Cambian el mapa y la lista al instante.
     «Ayúdame a elegir»: tres preguntas, una a la vez (para qué, cuánto, dónde), con el número de proyectos en cada opción.
     Usan el mismo estado que el buscador completo (S), así todo queda sincronizado. */
  var chipsEl = null, chipMenu = null, guiaEl = null;
  var CHIP_CSS = [
    '.tm3d-chips{position:absolute;z-index:5;top:72px;left:440px;right:200px;display:flex;gap:8px;overflow-x:auto;padding:6px 4px 10px;scrollbar-width:none;opacity:0;pointer-events:none;transition:opacity .5s ease;}',
    '.tm3d-chips::-webkit-scrollbar{display:none;}',
    'html.tm3d-sin-titulo .tm3d-chips{opacity:1;pointer-events:auto;}',
    '.tm3d-chip{all:unset;box-sizing:border-box;flex:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 15px;border-radius:999px;background:#fff;color:#231F20;border:1px solid #E6E2DA;font:700 14px/1 "Nunito Sans",Arial,sans-serif;box-shadow:0 6px 18px rgba(35,31,32,.14);-webkit-tap-highlight-color:transparent;white-space:nowrap;}',
    '.tm3d-chip.on{background:#231F20;color:#fff;border-color:#231F20;}',
    '.tm3d-chip.guia{background:#54B772;color:#fff;border-color:#54B772;}',
    '.tm3d-chip svg{width:12px;height:12px;}',
    '.tm3d-chip:focus-visible,.tm3d-chm button:focus-visible,.tm3d-guia button:focus-visible{outline:2px solid #54B772;outline-offset:2px;}',
    '.tm3d-chm{position:absolute;z-index:6;min-width:230px;max-height:320px;overflow:auto;padding:6px;border-radius:18px;background:#fff;box-shadow:0 18px 40px rgba(35,31,32,.22);}',
    '.tm3d-chm button{all:unset;box-sizing:border-box;display:flex;width:100%;justify-content:space-between;gap:16px;min-height:44px;padding:0 14px;border-radius:12px;cursor:pointer;font:700 14px/1 "Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '.tm3d-chm button:hover,.tm3d-chm button.on{background:#F3F1EC;}.tm3d-chm button small{font:600 13px/1 "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    '.tm3d-chm button[disabled]{opacity:.35;cursor:default;}',
    '.tm3d-guia{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(35,31,32,.35);opacity:0;pointer-events:none;transition:opacity .25s ease;}',
    '.tm3d-guia.on{opacity:1;pointer-events:auto;}',
    '.tm3d-guia-c{box-sizing:border-box;width:min(440px,100%);max-height:min(680px,100svh);display:flex;flex-direction:column;padding:22px 20px calc(18px + env(safe-area-inset-bottom));border-radius:28px;background:#fff;color:#231F20;font:15px/1.45 "Nunito Sans",Arial,sans-serif;box-shadow:0 30px 70px rgba(35,31,32,.3);transform:translateY(16px);transition:transform .3s ease;}',
    '.tm3d-guia.on .tm3d-guia-c{transform:none;}',
    '.tm3d-guia-h{display:flex;align-items:center;justify-content:space-between;min-height:44px;}',
    '.tm3d-guia-d{display:flex;gap:6px;}.tm3d-guia-d i{width:24px;height:4px;border-radius:9px;background:#E6E2DA;}.tm3d-guia-d i.on{background:#54B772;}',
    '.tm3d-guia-x{all:unset;cursor:pointer;width:44px;height:44px;border-radius:50%;background:#F3F1EC;display:flex;align-items:center;justify-content:center;font-size:18px;}',
    '.tm3d-guia h3{margin:16px 0 4px;font:500 27px/1.1 Fraunces,Georgia,serif;color:#231F20;}',
    '.tm3d-guia p{margin:0 0 16px;color:#6F7175;font-size:14px;}',
    '.tm3d-guia-o{display:grid;gap:10px;overflow:auto;}',
    '.tm3d-guia-o button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;min-height:58px;padding:12px 14px;border-radius:16px;border:1px solid #E6E2DA;font:700 16px/1.2 "Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '.tm3d-guia-o button small{display:block;margin-top:2px;font:600 13px/1.3 "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    '.tm3d-guia-o button .n{margin-left:auto;font:700 13px/1 "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    '.tm3d-guia-o button.on{border-color:#231F20;box-shadow:inset 0 0 0 1px #231F20;}',
    '.tm3d-guia-o button[disabled]{opacity:.38;cursor:default;}',
    '.tm3d-guia-o svg{flex:none;width:26px;height:26px;color:#2E6B45;}',
    '.tm3d-guia-f{display:flex;align-items:center;gap:10px;margin-top:auto;padding-top:14px;}',
    '.tm3d-guia-f .at{all:unset;cursor:pointer;min-height:44px;font:700 15px/44px "Nunito Sans",Arial,sans-serif;text-decoration:underline;}',
    '.tm3d-guia-f .sg{all:unset;cursor:pointer;margin-left:auto;min-height:50px;padding:0 22px;border-radius:999px;background:#54B772;color:#fff;font:800 15px/50px "Nunito Sans",Arial,sans-serif;}',
    '@media (max-width:760px){.tm3d-chips{top:10px;left:10px;right:62px;transform:none;max-width:none;}.tm3d-guia{align-items:flex-end;}.tm3d-guia-c{border-radius:28px 28px 0 0;max-height:92svh;}}',
    /* Parte de arriba en teléfono (TJ, 11 dic 2026: la fila de botones con la luna se veía saturada).
       A = mapa limpio arriba; B = un solo botón «Ayúdame a elegir». Día/Noche queda arriba a la derecha (TJ lo prefiere ahí). */
    /* TJ (11 dic 2026): la fila «Ayúdame a elegir · Residencial · Inversión · Lujo» tampoco va en computador; las opciones siguen en «Buscar» */
    'html.tm3d-cab-a .tm3d-chips{display:none !important;}',
    '@media (max-width:760px){',
    'html.tm3d-cab-b .tm3d-chips{right:auto !important;overflow:visible;}html.tm3d-cab-b .tm3d-chip:not(.guia){display:none;}',
    'html.tm3d-cab-b .tm3d-chip.guia{background:rgba(255,255,255,.94) !important;color:#231F20 !important;box-shadow:0 6px 20px rgba(35,31,32,.14);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);}',
    'html.tm3d-cab-b .tm3d-chip.guia:before{content:"";display:inline-block;width:8px;height:8px;margin-right:8px;border-radius:50%;background:#54B772;vertical-align:1px;}',
    '}',
    /* De día, cuando el título ya se desvaneció, también se va la sombra oscura que tenía detrás */
    'html.tm3d-dia.tm3d-sin-titulo .zonas-widget .hero-overlay-bg{opacity:0;transition:opacity .5s ease;pointer-events:none;}',
    '@media (prefers-reduced-motion:reduce){.tm3d-chips,.tm3d-guia,.tm3d-guia-c{transition:none;}}'
  ].join('\n');
  var FLECHA = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 4.5l3 3 3-3"/></svg>';
  function contar(cambios) {
    var copia = {}; Object.keys(cambios).forEach(function (k) { copia[k] = S[k]; S[k] = cambios[k]; });
    var n = results(null).length;
    Object.keys(copia).forEach(function (k) { S[k] = copia[k]; });
    return n;
  }
  function chipsAplicar(fuente) {
    if (!activos()) { busLimpiar(); return; }
    var res = results(null); matchIds = res.map(function (p) { return p.id; });
    try { towerPaint(); } catch (e) {}
    if ((!S.zona || S.zona === 'mar') && currentZone() && typeof window.zwClearZone === 'function') { try { window.zwClearZone(); } catch (e) {} }
    busApply();
    medir('tero_busqueda_' + (fuente || 'boton'), { filtros: activos(), resultados: res.length });
  }
  function precios() { return (window.ZW_PRICE_RANGES || []).filter(function (r) { return r.id !== 'todos'; }); }
  function zonasActivas() { return (window.ZONES || []).filter(function (z) { return !zoneSoon(z.id); }); }
  function chipsPaint() {
    if (!chipsEl) { return; }
    var pr = precios().filter(function (r) { return r.id === S.precio; })[0];
    chipsEl.innerHTML =
      '<button type="button" class="tm3d-chip guia" data-a="guia">Ayúdame a elegir</button>' +
      [['Residencial', 'Residencial'], ['Inversión', 'Inversión']].map(function (t) { return '<button type="button" class="tm3d-chip' + (S.tipo === t[0] ? ' on' : '') + '" data-a="tipo" data-v="' + t[0] + '" aria-pressed="' + (S.tipo === t[0]) + '">' + t[1] + '</button>'; }).join('') +
      '<button type="button" class="tm3d-chip' + (S.lujo ? ' on' : '') + '" data-a="lujo" aria-pressed="' + !!S.lujo + '">Lujo</button>' +
      '<button type="button" class="tm3d-chip' + (S.precio ? ' on' : '') + '" data-a="m" data-v="precio" aria-expanded="' + (chipMenu === 'precio') + '">' + esc(pr ? pr.label : 'Precio') + FLECHA + '</button>' +
      '<button type="button" class="tm3d-chip' + (S.zona ? ' on' : '') + '" data-a="m" data-v="zona" aria-expanded="' + (chipMenu === 'zona') + '">' + esc(S.zona ? (S.zona === 'mar' ? 'Frente al mar' : zn(S.zona)) : 'Zona') + FLECHA + '</button>';
    var m = wrap && wrap.querySelector('.tm3d-chm');
    if (!chipMenu) { if (m) { m.parentNode.removeChild(m); } return; }
    if (!m) { m = document.createElement('div'); m.className = 'tm3d-chm'; m.setAttribute('role', 'menu'); wrap.appendChild(m); m.addEventListener('click', chipMenuClick); }
    var k = chipMenu, ops = k === 'precio'
      ? [{ v: '', l: 'Cualquier precio' }].concat(precios().map(function (r) { return { v: r.id, l: r.label }; }))
      : [{ v: '', l: 'Todas las zonas' }, { v: 'mar', l: 'Frente al mar' }].concat(zonasActivas().map(function (z) { return { v: z.id, l: z.name }; }));
    m.innerHTML = ops.map(function (o) {
      var c = {}; c[k] = o.v || null; var n = contar(c), on = (S[k] || '') === o.v;
      return '<button type="button" role="menuitem" data-v="' + esc(o.v) + '" class="' + (on ? 'on' : '') + '"' + (n || on ? '' : ' disabled') + '>' + esc(o.l) + '<small>' + n + '</small></button>';
    }).join('');
    var b = chipsEl.querySelector('[data-v="' + k + '"]'), wr = wrap.getBoundingClientRect(), br = b.getBoundingClientRect();
    m.style.top = (br.bottom - wr.top + 6) + 'px';
    m.style.left = Math.max(8, Math.min(br.left - wr.left, wr.width - 246)) + 'px';
  }
  function chipMenuClick(e) {
    var b = e.target.closest('button'); if (!b || b.disabled) { return; }
    S[chipMenu] = b.dataset.v || null; chipMenu = null; chipsAplicar('boton'); chipsPaint();
  }
  /* Estilos de los nombres de zona para que TJ elija (11 dic 2026: no le convencen las píldoras). ?etiquetas=a|b|c.
     a: fino estilo Apple Maps (sin píldora, punto y nombre con halo; el número aparece al pasar o elegir).
     b: mayúsculas espaciadas con línea fina hacia el punto (estilo Pininfarina); número pequeño en verde.
     c: nombre en Fraunces sobre cristal suave; número discreto. Sin parámetro, las píldoras de hoy. */
  function etiquetas() {
    /* Revisión completa (TJ delegó la decisión, 11 dic 2026): E es la predeterminada. Carbón y no gris: el gris #7A7C80 sobre
       el mapa claro queda bajo el contraste mínimo de lectura (WCAG 4.5:1); el carbón se lee bien y sigue siendo discreto.
       ?etiquetas=x muestra las píldoras viejas. */
    var k = (location.search.match(/[?&]etiquetas=([abcdex])/) || [])[1] || 'e'; if (k === 'x') { return; }
    document.documentElement.classList.add(k === 'd' || k === 'e' ? 'tm3d-air' : 'tm3d-et', 'tm3d-et-' + k);
    var H = 'html.tm3d-et ', D = 'html.tm3d-et.tm3d-dia ';
    var css = [
      H + '.tm3d-zm span.t{background:none !important;border:0 !important;box-shadow:none !important;padding:6px 4px !important;}',
      H + '.tm3d-zm{color:#fff;}', D + '.tm3d-zm{color:#231F20;}',
      H + '.tm3d-zm b{text-shadow:0 0 2px rgba(20,18,19,.9),0 0 8px rgba(20,18,19,.6);}',
      D + '.tm3d-zm b{text-shadow:0 0 2px #fff,0 0 3px #fff,0 0 10px rgba(255,255,255,.95);}',
      H + '.tm3d-zm em{text-shadow:none;}',
      /* A */
      'html.tm3d-et-a .tm3d-zm{font:600 13px/1 "Nunito Sans",system-ui,sans-serif;letter-spacing:0;}',
      'html.tm3d-et-a .tm3d-zm i{width:9px;height:9px;background:#54B772;box-shadow:0 0 0 2px #fff,0 1px 4px rgba(0,0,0,.35);}',
      'html.tm3d-et-a .tm3d-zm > span > em{display:none;}',
      'html.tm3d-et-a .tm3d-zm:hover > span > em,html.tm3d-et-a .tm3d-zm.on > span > em,html.tm3d-et-a .tm3d-zm:focus-visible > span > em{display:inline;font-weight:600;color:#6F7175;}',
      'html.tm3d-et-a .tm3d-zm.on b{color:#2E6B45;}html.tm3d-et-a.tm3d-noche .tm3d-zm.on b{color:#54B772;}',
      /* B */
      'html.tm3d-et-b .tm3d-zm{font:700 10.5px/1 "Nunito Sans",system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;}',
      'html.tm3d-et-b .tm3d-zm span.t{gap:0 !important;}',
      'html.tm3d-et-b .tm3d-zm i{width:7px;height:7px;background:#54B772;box-shadow:0 0 0 1.5px #fff;margin-right:0;}',
      'html.tm3d-et-b .tm3d-zm i:after{content:"";display:block;position:relative;left:7px;top:3px;width:22px;height:1px;background:currentColor;opacity:.55;}',
      'html.tm3d-et-b .tm3d-zm b{margin-left:28px;}',
      'html.tm3d-et-b .tm3d-zm.izq i:after{left:-22px;}html.tm3d-et-b .tm3d-zm.izq b{margin-left:0;margin-right:28px;}',
      'html.tm3d-et-b .tm3d-zm > span > em{font-size:9.5px;letter-spacing:.06em;margin-left:7px;color:#2E6B45;vertical-align:super;}',
      'html.tm3d-et-b.tm3d-noche .tm3d-zm > span > em{color:#54B772;}',
      'html.tm3d-et-b .tm3d-zm.izq > span > em{margin-left:0;margin-right:7px;}',
      'html.tm3d-et-b .tm3d-zm.mini:not(:hover):not(:focus-visible):not(.on) i:after{display:none;}html.tm3d-et-b .tm3d-zm.mini:not(:hover):not(:focus-visible):not(.on) > span > em{margin:0 0 0 6px;vertical-align:baseline;}',
      'html.tm3d-et-b .tm3d-zm.on b{color:#2E6B45;}html.tm3d-et-b.tm3d-noche .tm3d-zm.on b{color:#54B772;}',
      /* C */
      'html.tm3d-et-c .tm3d-zm{font:400 15px/1 Fraunces,Georgia,serif;letter-spacing:-.005em;}',
      'html.tm3d-et-c .tm3d-zm span.t{padding:7px 12px 7px 9px !important;border-radius:999px;background:rgba(255,255,255,.5) !important;-webkit-backdrop-filter:blur(10px) saturate(1.4);backdrop-filter:blur(10px) saturate(1.4);border:1px solid rgba(255,255,255,.7) !important;}',
      'html.tm3d-et-c.tm3d-noche .tm3d-zm span.t{background:rgba(35,31,32,.42) !important;border-color:rgba(255,255,255,.16) !important;}',
      'html.tm3d-et-c .tm3d-zm b{text-shadow:none !important;}',
      'html.tm3d-et-c .tm3d-zm i{width:7px;height:7px;box-shadow:none;}',
      'html.tm3d-et-c .tm3d-zm > span > em{font:600 11px/1 "Nunito Sans",system-ui,sans-serif;color:#6F7175;padding-left:8px;border-left:1px solid rgba(35,31,32,.15);}',
      'html.tm3d-et-c.tm3d-noche .tm3d-zm > span > em{color:rgba(255,255,255,.7);border-left-color:rgba(255,255,255,.2);}',
      'html.tm3d-et-c .tm3d-zm.on span.t{border-color:#54B772 !important;}',
      '@media (max-width:760px){html.tm3d-et-a .tm3d-zm{font-size:12.5px;}html.tm3d-et-c .tm3d-zm{font-size:14px;}}',
      /* D y E, idea de TJ (mapa de Airbnb, 11 dic 2026): solo los nombres, como texto del mapa: mayúsculas espaciadas,
         sin fondo ni píldora, sin precios ni números. Un punto verde pequeño marca dónde tocar.
         D: gris (como el texto del mapa). E: carbón de la marca, un poco más presente. */
      'html.tm3d-air .tm3d-zm span.t{gap:7px !important;padding:6px 4px !important;background:none !important;border:0 !important;box-shadow:none !important;}',
      'html.tm3d-air .tm3d-zm > span > em,html.tm3d-air .tm3d-zm b em,html.tm3d-air .tm3d-zm s{display:none !important;}',
      'html.tm3d-air .tm3d-zm i{width:7px;height:7px;background:#54B772;box-shadow:0 0 0 2px #fff;}',
      'html.tm3d-air .tm3d-zm b{font:700 11px/1 "Nunito Sans",system-ui,sans-serif;letter-spacing:.17em;text-transform:uppercase;text-shadow:0 0 2px #fff,0 0 3px #fff,0 0 8px rgba(255,255,255,.95);transition:color .15s ease;}',
      'html.tm3d-et-d .tm3d-zm b{color:#7A7C80;}html.tm3d-et-e .tm3d-zm b{color:#231F20;letter-spacing:.2em;}',
      'html.tm3d-air.tm3d-noche .tm3d-zm b{color:#C9CBCE;text-shadow:0 0 2px #1E1A1B,0 0 6px rgba(30,26,27,.9);}',
      'html.tm3d-air .tm3d-zm:hover b,html.tm3d-air .tm3d-zm.on b,html.tm3d-air .tm3d-zm:focus-visible b{color:#2E6B45;}',
      'html.tm3d-air.tm3d-noche .tm3d-zm:hover b,html.tm3d-air.tm3d-noche .tm3d-zm.on b{color:#54B772;}',
      'html.tm3d-air .tm3d-zm.soon b{opacity:.6;}',
      '.tm3d-hito{pointer-events:none;font:italic 600 11px/1.15 "Nunito Sans",system-ui,sans-serif;color:#8E9094;letter-spacing:.01em;white-space:nowrap;text-shadow:0 0 2px #fff,0 0 3px #fff,0 0 8px rgba(255,255,255,.95);transition:opacity .3s ease;}',
      'html.tm3d-noche .tm3d-hito{color:#A3A6AA;text-shadow:0 0 2px #1E1A1B,0 0 6px rgba(30,26,27,.9);}',
      '#teroMapa3d.cerca .tm3d-hito,.zonas-widget.zw-zona-sel .tm3d-hito{opacity:0;}',
      '@media (max-width:760px){html.tm3d-air .tm3d-zm b{font-size:10px;letter-spacing:.12em !important;}html.tm3d-air .tm3d-zm span.t{gap:5px !important;}.tm3d-hito{font-size:10px;}}'
    ].join('\n');
    var st = document.createElement('style'); st.id = 'tm3dEtiquetas'; st.textContent = css; document.head.appendChild(st);
  }

  function chips() {
    if (!wrap || chipsEl) { return; }
    var cab = (location.search.match(/[?&]cabecera=([abc])/) || [])[1] || 'a';
    if (cab !== 'c') { document.documentElement.classList.add('tm3d-cab-' + cab); }
    var st = document.createElement('style'); st.textContent = CHIP_CSS; document.head.appendChild(st);
    chipsEl = document.createElement('div'); chipsEl.className = 'tm3d-chips'; chipsEl.setAttribute('role', 'toolbar'); chipsEl.setAttribute('aria-label', 'Filtrar proyectos');
    wrap.appendChild(chipsEl);
    /* En teléfono «Regresar» (.zw-map-back.show) aparece arriba a la derecha al entrar a una zona: la fila de botones termina antes para no quedar debajo */
    var atras = document.querySelector('.zonas-widget .zw-map-back');
    function chipsTope() {
      if (!atras || !window.matchMedia('(max-width:760px)').matches || !atras.classList.contains('show')) { chipsEl.style.right = ''; return; }
      var ra = atras.getBoundingClientRect(), rw = wrap.getBoundingClientRect();
      chipsEl.style.right = ra.width ? Math.round(rw.right - ra.left + 8) + 'px' : '';
    }
    if (atras && window.MutationObserver) { new MutationObserver(chipsTope).observe(atras, { attributes: true, attributeFilter: ['class'] }); }
    window.addEventListener('resize', chipsTope, { passive: true });
    chipsTope();
    if (!document.querySelector('.zonas-widget .hero-overlay')) { document.documentElement.classList.add('tm3d-sin-titulo'); }
    chipsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      var a = b.dataset.a;
      if (a === 'guia') { chipMenu = null; chipsPaint(); conOpen('c'); return; }
      if (a === 'm') { chipMenu = chipMenu === b.dataset.v ? null : b.dataset.v; chipsPaint(); return; }
      chipMenu = null;
      if (a === 'tipo') { S.tipo = S.tipo === b.dataset.v ? null : b.dataset.v; }
      if (a === 'lujo') { S.lujo = S.lujo ? null : true; }
      chipsAplicar('boton'); chipsPaint();
    });
    document.addEventListener('click', function (e) { if (!chipMenu) { return; } var path = e.composedPath ? e.composedPath() : []; if (path.indexOf(chipsEl) < 0 && !path.some(function (n) { return n.classList && n.classList.contains('tm3d-chm'); })) { chipMenu = null; chipsPaint(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (chipMenu) { chipMenu = null; chipsPaint(); } if (guiaEl && guiaEl.classList.contains('on')) { guiaClose(); } } });
    chipsEl.addEventListener('scroll', function () { if (chipMenu) { chipMenu = null; chipsPaint(); } }, { passive: true });
    chipsPaint();
  }
  /* Guía de 3 pasos */
  var G = { paso: 0, tipo: null, lujo: null, precio: null };
  function guiaOpen() {
    if (!guiaEl) {
      guiaEl = document.createElement('div'); guiaEl.className = 'tm3d-guia'; guiaEl.setAttribute('role', 'dialog'); guiaEl.setAttribute('aria-modal', 'true'); guiaEl.setAttribute('aria-label', 'Te ayudo a elegir');
      document.body.appendChild(guiaEl);
      guiaEl.addEventListener('click', guiaClick);
    }
    G = { paso: 0, tipo: null, lujo: null, precio: null };
    guiaPaint(); guiaEl.classList.add('on'); medir('tero_guia_abrir');
    setTimeout(function () { var b = guiaEl.querySelector('.tm3d-guia-o button'); if (b) { b.focus(); } }, 60);
  }
  function guiaClose() { if (guiaEl) { guiaEl.classList.remove('on'); } }
  function gc(extra) {
    var base = { tipo: G.tipo, lujo: G.lujo, precio: G.precio, zona: null, rec: null, entrega: null, qiv: null };
    Object.keys(extra || {}).forEach(function (k) { base[k] = extra[k]; });
    var guardado = { NL: NL, LIBRE: LIBRE }; NL = {}; LIBRE = '';
    var n = contar(base); NL = guardado.NL; LIBRE = guardado.LIBRE; return n;
  }
  function guiaPaint() {
    var p = G.paso, h, sub, ops;
    if (p === 0) {
      h = '¿Para qué buscas?'; sub = 'Elige una. Lujo se puede sumar.';
      ops = INTENCION.map(function (i) {
        var on = i.k === 'lujo' ? !!G.lujo : G.tipo === i.v, c = {}; if (i.k === 'lujo') { c.lujo = true; } else { c.tipo = i.v; }
        var d = i.k === 'lujo' ? 'Santa María, Costa del Este y marcas de diseño' : i.v === 'Inversión' ? 'Licencia hotelera y proyectos para rentar' : 'Para vivir con tu familia';
        return { k: i.k, v: i.v, l: i.t, s: d, ic: i.ico, on: on, n: gc(c) };
      });
    } else if (p === 1) {
      h = '¿Cuánto quieres invertir?'; sub = 'Precios desde, en dólares.';
      ops = precios().map(function (r) { return { k: 'precio', v: r.id, l: r.label, on: G.precio === r.id, n: gc({ precio: r.id }) }; });
      ops.push({ k: 'precio', v: '', l: 'Aún no lo sé', on: false, n: gc({ precio: null }) });
    } else {
      h = '¿Dónde te gustaría?'; sub = 'O mira todo lo que encaja contigo.';
      ops = [{ k: 'zona', v: '', l: 'Me da igual, muéstrame todo', n: gc({ zona: null }) }, { k: 'zona', v: 'mar', l: 'Frente al mar', n: gc({ zona: 'mar' }) }]
        .concat(zonasActivas().map(function (z) { return { k: 'zona', v: z.id, l: z.name, n: gc({ zona: z.id }) }; }).filter(function (o) { return o.n > 0; }));
    }
    guiaEl.innerHTML = '<div class="tm3d-guia-c"><div class="tm3d-guia-h"><div class="tm3d-guia-d">' + [0, 1, 2].map(function (i) { return '<i class="' + (i <= p ? 'on' : '') + '"></i>'; }).join('') + '</div><button type="button" class="tm3d-guia-x" data-a="x" aria-label="Cerrar">✕</button></div>' +
      '<h3>' + h + '</h3><p>' + sub + '</p><div class="tm3d-guia-o">' + ops.map(function (o) {
        return '<button type="button" data-k="' + o.k + '" data-v="' + esc(o.v) + '" class="' + (o.on ? 'on' : '') + '" aria-pressed="' + !!o.on + '"' + (o.n || o.on ? '' : ' disabled') + '>' + (o.ic || '') + '<span>' + esc(o.l) + (o.s ? '<small>' + esc(o.s) + '</small>' : '') + '</span><span class="n">' + o.n + '</span></button>';
      }).join('') + '</div><div class="tm3d-guia-f">' + (p ? '<button type="button" class="at" data-a="atras">Atrás</button>' : '') +
      (p === 0 ? '<button type="button" class="sg" data-a="sig">' + (G.tipo || G.lujo ? 'Siguiente' : 'Saltar') + '</button>' : '') + '</div></div>';
  }
  function guiaClick(e) {
    if (e.target === guiaEl) { guiaClose(); return; }
    var b = e.target.closest('button'); if (!b || b.disabled) { return; }
    var a = b.dataset.a, k = b.dataset.k, v = b.dataset.v;
    if (a === 'x') { guiaClose(); return; }
    if (a === 'atras') { G.paso--; guiaPaint(); return; }
    if (a === 'sig') { G.paso = 1; guiaPaint(); return; }
    if (k === 'tipo') { G.tipo = G.tipo === v ? null : v; guiaPaint(); return; }
    if (k === 'lujo') { G.lujo = G.lujo ? null : true; guiaPaint(); return; }
    if (k === 'precio') { G.precio = v || null; G.paso = 2; guiaPaint(); return; }
    if (k === 'zona') {
      busReset(); S.tipo = G.tipo; S.lujo = G.lujo; S.precio = G.precio; S.zona = v || null;
      guiaClose(); chipsAplicar('guia');
    }
  }


  /* ───────── Concierge TERO (1.17.0): «Conversar | Elegir» en una sola pantalla ─────────
     Conversar: escribes (o dictas) como hablas; responde con proyectos reales, foto, y por qué encajan.
       Hoy entiende frases con reglas (parse) y redacta con plantillas usando SOLO datos del CMS.
       Una IA real (con servidor propio y costo mensual) se conecta después, con el sí de TJ.
     Elegir: Para qué · Presupuesto · Zona (+ Recámaras y Entrega), con el número de proyectos en cada opción.
     Las dos formas comparten el mismo estado (S + NL) y mueven el mismo mapa. */
  var conEl = null, conModo = 'c', conMas = false, conLim = 12;
  var CON_CSS = [
    '.tm3d-con{position:fixed;inset:0;z-index:2147483000;visibility:hidden;font-family:"Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '.tm3d-con.on{visibility:visible;}',
    '.tm3d-con-fondo{position:absolute;inset:0;background:linear-gradient(90deg,rgba(35,31,32,.28),rgba(35,31,32,0) 60%);opacity:0;transition:opacity .3s;}',
    '.tm3d-con.on .tm3d-con-fondo{opacity:1;}',
    '.tm3d-con-hoja{position:absolute;top:16px;bottom:16px;left:16px;width:440px;display:flex;flex-direction:column;background:#fff;border-radius:28px;box-shadow:0 30px 70px rgba(35,31,32,.28);transform:translateX(-24px);opacity:0;transition:transform .35s ease,opacity .35s ease;overflow:hidden;}',
    '.tm3d-con.on .tm3d-con-hoja{transform:none;opacity:1;}',
    '.tm3d-con-cab{flex:none;display:flex;align-items:center;gap:10px;padding:16px 16px 0 20px;}',
    '.tm3d-con-cab h2{margin:0;flex:1;font:500 24px/1.1 Fraunces,Georgia,serif;color:#231F20;}',
    '.tm3d-con-x{all:unset;cursor:pointer;width:44px;height:44px;border-radius:50%;background:#F3F1EC;display:flex;align-items:center;justify-content:center;}',
    '.tm3d-con-x svg{width:18px;height:18px;}',
    '.tm3d-con-modo{flex:none;display:flex;gap:4px;margin:12px 16px 0;padding:4px;border-radius:999px;background:#F3F1EC;}',
    '.tm3d-con-modo button{all:unset;flex:1;text-align:center;cursor:pointer;min-height:40px;border-radius:999px;font:800 14px/40px "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    '.tm3d-con-modo button[aria-pressed="true"]{background:#fff;color:#231F20;box-shadow:0 2px 8px rgba(35,31,32,.12);}',
    '.tm3d-con-cuerpo{flex:1;overflow:auto;padding:14px 18px 8px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;}',
    '.tm3d-con-hi{margin:4px 0 6px;font:400 25px/1.15 Fraunces,Georgia,serif;}',
    '.tm3d-con-sub{margin:0 0 12px;font-size:14px;color:#6F7175;}',
    '.tm3d-con-ej{display:grid;gap:8px;}',
    '.tm3d-con-ej button,.tm3d-con-sig button{all:unset;cursor:pointer;box-sizing:border-box;border:1px solid #E6E2DA;border-radius:16px;padding:11px 14px;min-height:46px;font:700 15px/1.3 "Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '.tm3d-con-sig{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 16px;}.tm3d-con-sig button{border-radius:999px;padding:9px 14px;min-height:40px;font-size:14px;}',
    '.tm3d-con-yo{margin:16px 0 10px auto;max-width:84%;width:fit-content;background:#231F20;color:#fff;border-radius:20px 20px 6px 20px;padding:10px 14px;font-weight:600;font-size:15px;}',
    '.tm3d-con-bot{margin:6px 0 12px;font:400 19px/1.35 Fraunces,Georgia,serif;}',
    '.tm3d-con-ent{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 12px;}.tm3d-con-ent span{background:#EEF7F1;color:#2E6B45;border-radius:999px;padding:4px 10px;font:700 12px/1.4 "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-con-card{border-radius:22px;overflow:hidden;background:#fff;border:1px solid #EEEAE3;box-shadow:0 10px 30px -18px rgba(35,31,32,.4);margin:0 0 14px;cursor:pointer;}',
    '.tm3d-con-foto{position:relative;aspect-ratio:3/2;background:#E6E2DA;overflow:hidden;}',
    '.tm3d-con-foto img{width:100%;height:100%;object-fit:cover;display:block;}',
    '.tm3d-con-tags{position:absolute;left:12px;top:12px;display:flex;gap:6px;}.tm3d-con-tags span{background:rgba(255,255,255,.94);border-radius:999px;padding:3px 10px;font:800 12px/1.4 "Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '.tm3d-con-cb{padding:12px 14px 14px;}',
    '.tm3d-con-cb h3{margin:0;font:500 21px/1.1 Fraunces,Georgia,serif;color:#231F20;}',
    '.tm3d-con-meta{margin:3px 0 8px;font-size:13px;color:#6F7175;}.tm3d-con-meta b{color:#231F20;white-space:nowrap;}',
    '.tm3d-con-por{margin:0;padding:9px 11px;border-radius:12px;background:#F6F5F2;font-size:14px;line-height:1.4;}.tm3d-con-por b{color:#2E6B45;}',
    '.tm3d-con-acc{display:flex;gap:8px;margin-top:10px;}',
    '.tm3d-con-acc a,.tm3d-con-acc button{all:unset;cursor:pointer;flex:1;box-sizing:border-box;text-align:center;border-radius:999px;min-height:44px;font:800 14px/44px "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-con-acc .f{border:1px solid #231F20;color:#231F20;}.tm3d-con-acc .w{background:#54B772;color:#fff;}',
    '.tm3d-con-fila{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #F1EEE8;cursor:pointer;}',
    '.tm3d-con-fila img,.tm3d-con-fila i{flex:none;width:60px;height:60px;border-radius:14px;object-fit:cover;background:#E6E2DA;}',
    '.tm3d-con-fila b{display:block;font-size:15px;}.tm3d-con-fila span{font-size:13px;color:#6F7175;}',
    '.tm3d-con-grp{margin:2px 0 14px;}.tm3d-con-grp h4{margin:0 0 8px;font:800 12px/1 "Nunito Sans",Arial,sans-serif;color:#6F7175;}',
    '.tm3d-con-chips{display:flex;flex-wrap:wrap;gap:8px;}',
    '.tm3d-con-chips button{all:unset;cursor:pointer;box-sizing:border-box;border:1px solid #E6E2DA;border-radius:999px;padding:0 14px;min-height:42px;font:700 14px/42px "Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '.tm3d-con-chips button small{font-weight:600;color:#6F7175;margin-left:5px;}',
    '.tm3d-con-chips button.on{background:#231F20;color:#fff;border-color:#231F20;}.tm3d-con-chips button.on small{color:#BFC4C0;}',
    '.tm3d-con-chips button[disabled]{opacity:.35;cursor:default;}',
    '.tm3d-con-mas{all:unset;cursor:pointer;font:700 14px/44px "Nunito Sans",Arial,sans-serif;text-decoration:underline;}',
    '.tm3d-con-n{margin:8px 0 12px;font:400 21px/1.2 Fraunces,Georgia,serif;}',
    '.tm3d-con-vermas{all:unset;cursor:pointer;display:block;text-align:center;margin:8px 0 4px;min-height:44px;font:800 14px/44px "Nunito Sans",Arial,sans-serif;text-decoration:underline;}',
    '.tm3d-con-pie{flex:none;display:flex;align-items:center;gap:8px;padding:10px 14px calc(14px + env(safe-area-inset-bottom));border-top:1px solid #F1EEE8;background:#fff;}',
    '.tm3d-con-campo{flex:1;display:flex;align-items:center;gap:6px;height:52px;border-radius:999px;background:#F3F1EC;padding:0 6px 0 18px;}',
    '.tm3d-con-campo:focus-within{background:#fff;box-shadow:0 0 0 2px #231F20;}',
    '.tm3d-con-campo input{flex:1;min-width:0;border:0;background:none;outline:none;font:600 16px "Nunito Sans",Arial,sans-serif;color:#231F20;}',
    '.tm3d-con-env,.tm3d-con-mic{all:unset;cursor:pointer;flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;}',
    '.tm3d-con-env{background:#231F20;color:#fff;}.tm3d-con-mic{width:44px;height:44px;background:#F3F1EC;color:#231F20;}.tm3d-con-mic.on{background:#54B772;color:#fff;}',
    '.tm3d-con-env svg,.tm3d-con-mic svg{width:18px;height:18px;}',
    '.tm3d-con-lim{all:unset;cursor:pointer;font:700 15px/44px "Nunito Sans",Arial,sans-serif;text-decoration:underline;min-height:44px;padding:0 4px;}',
    '.tm3d-con-ver{all:unset;cursor:pointer;margin-left:auto;box-sizing:border-box;min-height:50px;padding:0 22px;border-radius:999px;background:#54B772;color:#fff;font:800 15px/50px "Nunito Sans",Arial,sans-serif;}',
    '.tm3d-con-ver[disabled]{opacity:.45;cursor:default;}',
    '.tm3d-con.el .tm3d-con-campo,.tm3d-con.el .tm3d-con-mic{display:none;}',
    '.tm3d-con:not(.el) .tm3d-con-lim,.tm3d-con:not(.el) .tm3d-con-ver{display:none;}',
    '.tm3d-con-esc{display:inline-flex;gap:4px;padding:8px 0;}.tm3d-con-esc i{width:7px;height:7px;border-radius:50%;background:#B9B6B0;animation:tm3dB 1s infinite;}.tm3d-con-esc i:nth-child(2){animation-delay:.15s;}.tm3d-con-esc i:nth-child(3){animation-delay:.3s;}',
    '@keyframes tm3dB{50%{transform:translateY(-4px);background:#54B772;}}',
    '.tm3d-con button:focus-visible,.tm3d-con a:focus-visible{outline:2px solid #54B772;outline-offset:2px;}',
    '@media (max-width:760px){.tm3d-con-fondo{background:rgba(35,31,32,.18);}.tm3d-con-hoja{top:auto;left:0;right:0;bottom:0;width:auto;height:74svh;border-radius:28px 28px 0 0;transform:translateY(30px);}}',
    '@media (prefers-reduced-motion:reduce){.tm3d-con-hoja,.tm3d-con-fondo{transition:none;}.tm3d-con-esc i{animation:none;}}'
  ].join('\n');
  var ICO_C = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    env: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>'
  };
  /* Foto optimizada: se usa el srcset que Webflow ya generó para la foto del proyecto en Inicio */
  function conFoto(p, tam) {
    var item = null;
    [].some.call(document.querySelectorAll('.zonas-widget .w-dyn-item [data-slug]'), function (d) { if (d.getAttribute('data-slug') === p.id) { item = d.closest('.w-dyn-item'); return true; } return false; });
    var img = item && item.querySelector('.zw-proj-foto');
    var ss = img && img.getAttribute('srcset');
    if (!p.foto && !ss) { return '<i></i>'; }
    return '<img loading="lazy" decoding="async" alt="' + esc(p.name) + '" src="' + esc(p.foto || (img && img.getAttribute('src')) || '') + '"' + (ss ? ' srcset="' + esc(ss) + '" sizes="' + tam + '"' : '') + '>';
  }
  var HECHOS = [
    [/licencia hotelera/i, 'Licencia hotelera para rentas cortas'], [/amoblad/i, 'Se entrega amoblado'], [/lock.?off/i, 'Modelos con lock-off para rentar una parte'],
    [/playa privada/i, 'Playa privada'], [/Fendi/, 'Firma Fendi Casa'], [/Pininfarina/, 'Diseño Pininfarina'], [/Armani/, 'Firma Armani/Casa'],
    [/Marcel Wanders/, 'Diseño de Marcel Wanders'], [/B&B Italia/, 'Interiores B&B Italia'], [/campo de golf/i, 'Junto al campo de golf'],
    [/Cinta Costera/, 'A pasos de la Cinta Costera'], [/Metro/, 'Cerca del Metro'], [/coworking/i, 'Coworking en el edificio'], [/infinity pool|piscina infinita/i, 'Piscina infinita']
  ];
  function porQue(p) {
    var r = [];
    if (val('tipo') && esTipo(p, val('tipo'))) { r.push(val('tipo') === 'Inversión' ? 'Para invertir' : 'Para vivir'); }
    if (val('lujo') && esLujo(p)) { r.push('Lujo'); }
    if (val('zona')) { r.push(val('zona') === 'mar' ? 'Frente al mar' : zn(p.zone)); }
    if (val('rec') !== null) { var rr = recRange(p); if (rr) { r.push(val('rec') === 0 ? 'Estudios' : val('rec') + ' recámaras'); } }
    if (NL.max) { r.push('Dentro de tu presupuesto'); }
    if (p.entrega === 'Entrega inmediata') { r.push('Lista para entrar'); }
    var d = p.descripcion || '', h = HECHOS.filter(function (x) { return x[0].test(d); }).slice(0, 2).map(function (x) { return x[1]; });
    return r.concat(h).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(' · ');
  }
  function conTags(p) { var t = tagsDe(p) || []; var N = { residencial: 'Residencial', inversion: 'Inversión', lujo: 'Lujo' }; return t.map(function (x) { return N[x] ? '<span>' + N[x] + '</span>' : ''; }).join(''); }
  function conRec(p) { var h = String(p.habitaciones || ''); return /estudio/i.test(h) ? 'Estudios' : h ? h + ' rec.' : ''; }
  function conCard(p) {
    var ag = agotado(p);
    return '<article class="tm3d-con-card" data-id="' + esc(p.id) + '"><div class="tm3d-con-foto">' + conFoto(p, '(max-width:760px) 100vw, 420px') + '<div class="tm3d-con-tags">' + conTags(p) + '</div></div>' +
      '<div class="tm3d-con-cb"><h3>' + esc(p.name) + '</h3><p class="tm3d-con-meta">' + esc(zn(p.zone)) + (conRec(p) ? ' · ' + esc(conRec(p)) : '') + ' · <b>' + (ag ? 'Agotado' : 'desde ' + money(p.price)) + '</b></p>' +
      (porQue(p) ? '<p class="tm3d-con-por"><b>Por qué encaja:</b> ' + esc(porQue(p)) + '</p>' : '') +
      '<div class="tm3d-con-acc"><button type="button" class="f" data-ficha="' + esc(p.id) + '">Ver ficha</button><a class="w" target="_blank" rel="noopener" href="https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent('Hola TERO, me interesa ' + p.name + '. ¿Me dan más información?') + '">WhatsApp</a></div></div></article>';
  }
  function conFila(p) { return '<div class="tm3d-con-fila" data-id="' + esc(p.id) + '">' + conFoto(p, '60px') + '<div><b>' + esc(p.name) + '</b><span>' + esc(zn(p.zone)) + ' · ' + (agotado(p) ? 'Agotado' : 'desde ' + money(p.price)) + '</span></div></div>'; }
  function conMapa() {
    var res = results(null);
    matchIds = activos() ? res.map(function (p) { return p.id; }) : null;
    try { towerPaint(); } catch (e) {}
    if (activos()) { if ((!val('zona') || val('zona') === 'mar') && currentZone() && typeof window.zwClearZone === 'function') { try { window.zwClearZone(); } catch (e) {} } busApply(); }
    else { busBadge(); }
    return res;
  }
  function conBuild() {
    var st = document.createElement('style'); st.textContent = CON_CSS; document.head.appendChild(st);
    conEl = document.createElement('div'); conEl.className = 'tm3d-con'; conEl.setAttribute('role', 'dialog'); conEl.setAttribute('aria-modal', 'true'); conEl.setAttribute('aria-label', 'Buscar con TERO');
    var voz = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    conEl.innerHTML = '<div class="tm3d-con-fondo"></div><div class="tm3d-con-hoja"><div class="tm3d-con-cab"><h2>Buscar</h2><button type="button" class="tm3d-con-x" aria-label="Cerrar">' + ICO_C.x + '</button></div>' +
      '<div class="tm3d-con-modo" role="group" aria-label="Cómo quieres buscar"><button type="button" data-m="c" aria-pressed="true">Conversar</button><button type="button" data-m="e" aria-pressed="false">Elegir</button></div>' +
      '<div class="tm3d-con-cuerpo" aria-live="polite"></div>' +
      '<div class="tm3d-con-pie"><form class="tm3d-con-campo"><input type="text" enterkeyhint="send" autocomplete="off" placeholder="Cuéntame qué buscas…" aria-label="Escribe lo que buscas"><button type="submit" class="tm3d-con-env" aria-label="Enviar">' + ICO_C.env + '</button></form>' +
      (voz ? '<button type="button" class="tm3d-con-mic" aria-label="Dictar por voz">' + ICO_C.mic + '</button>' : '') +
      '<button type="button" class="tm3d-con-lim">Limpiar</button><button type="button" class="tm3d-con-ver"></button></div></div>';
    document.body.appendChild(conEl);
    conEl.querySelector('.tm3d-con-fondo').addEventListener('click', function () { conClose(); });
    conEl.querySelector('.tm3d-con-x').addEventListener('click', function () { conClose(); });
    conEl.querySelector('.tm3d-con-modo').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { conModoSet(b.dataset.m); } });
    conEl.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var i = conEl.querySelector('input'), v = i.value.trim(); if (v) { i.value = ''; conPreguntar(v); } });
    conEl.querySelector('.tm3d-con-lim').addEventListener('click', function () { busLimpiar(); conPintarElegir(); });
    conEl.querySelector('.tm3d-con-ver').addEventListener('click', function () { conClose(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && conEl.classList.contains('on')) { conClose(); } });
    var mic = conEl.querySelector('.tm3d-con-mic');
    if (mic) {
      mic.addEventListener('click', function () {
        try {
          var R = new (window.SpeechRecognition || window.webkitSpeechRecognition)(); R.lang = 'es-PA'; R.interimResults = false;
          mic.classList.add('on'); R.onresult = function (ev) { var t = ev.results[0][0].transcript; if (t) { conPreguntar(t); } };
          R.onend = R.onerror = function () { mic.classList.remove('on'); }; R.start(); medir('tero_concierge_voz');
        } catch (err) { mic.classList.remove('on'); }
      });
    }
    conEl.querySelector('.tm3d-con-cuerpo').addEventListener('click', conClick);
  }
  function conOpen(modo) {
    if (!conEl) { conBuild(); }
    conEl.classList.add('on'); document.documentElement.classList.add('tm3d-bus-abierto');
    conModoSet(modo || conModo, true); medir('tero_busqueda_abrir', { modo: conModo });
  }
  function conClose(ver) {
    if (!conEl) { return; }
    conEl.classList.remove('on'); document.documentElement.classList.remove('tm3d-bus-abierto');
    if (ver) { medir('tero_busqueda_aplicar', { filtros: activos(), resultados: results(null).length }); }
    conMapa();
  }
  function conModoSet(m, abrir) {
    conModo = m; conEl.classList.toggle('el', m === 'e');
    [].forEach.call(conEl.querySelectorAll('.tm3d-con-modo button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === m)); });
    if (m === 'e') { conLim = 12; conPintarElegir(); } else { conPintarCharla(abrir); }
  }
  /* ── Conversar ── */
  function conPintarCharla(abrir) {
    var c = conEl.querySelector('.tm3d-con-cuerpo');
    if (!c.querySelector('.tm3d-con-hi') || !c.__charla) {
      c.__charla = true;
      c.innerHTML = '<p class="tm3d-con-hi">Hola. Cuéntame qué buscas y te muestro dónde está.</p><p class="tm3d-con-sub">Escribe como hablas. Por ejemplo:</p><div class="tm3d-con-ej">' +
        ['Quiero invertir para rentar, cerca del mar', 'Algo de lujo para mi familia en Santa María', '2 recámaras lista para entrar hasta 350 mil'].map(function (t) { return '<button type="button" data-q="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    }
    if (abrir && !phone()) { setTimeout(function () { conEl.querySelector('input').focus(); }, 80); }
  }
  function conPreguntar(texto) {
    var c = conEl.querySelector('.tm3d-con-cuerpo');
    if (conModo !== 'c') { conModoSet('c'); }
    c.insertAdjacentHTML('beforeend', '<div class="tm3d-con-yo">' + esc(texto) + '</div><div class="tm3d-con-esc" aria-label="Escribiendo"><i></i><i></i><i></i></div>');
    c.scrollTop = c.scrollHeight;
    if (/asesor|humano|persona|llamar|whatsapp/i.test(norm(texto))) {
      setTimeout(function () { var e = c.querySelector('.tm3d-con-esc'); if (e) { e.parentNode.removeChild(e); }
        c.insertAdjacentHTML('beforeend', '<p class="tm3d-con-bot">Te paso con un asesor por WhatsApp. Escríbenos y te respondemos con lo que estuviste viendo.</p><div class="tm3d-con-acc" style="margin-bottom:16px"><a class="w" target="_blank" rel="noopener" href="https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent('Hola TERO, estaba buscando en el sitio y quiero hablar con un asesor.') + '">Abrir WhatsApp</a></div>');
        c.scrollTop = c.scrollHeight; }, 500);
      medir('tero_concierge_asesor'); return;
    }
    var nuevo = /^(empezar|de nuevo|otra cosa|borrar|limpiar)/.test(norm(texto));
    if (nuevo) { busReset(); }
    var r = parse(texto);
    /* Se suma a lo ya dicho, para que se pueda afinar: «¿y con 2 recámaras?» */
    Object.keys(r.f).forEach(function (k) { NL[k] = r.f[k]; S[k] = null; });
    LIBRE = r.libre ? (LIBRE ? LIBRE + ' ' : '') + r.libre : LIBRE;
    if (LIBRE && !results(null).length) { LIBRE = r.libre || ''; if (!results(null).length) { LIBRE = ''; } }
    medir('tero_busqueda_texto', { texto: texto.slice(0, 60) });
    setTimeout(function () { var e = c.querySelector('.tm3d-con-esc'); if (e) { e.parentNode.removeChild(e); } conResponder(); }, 650);
  }
  function conResponder() {
    var c = conEl.querySelector('.tm3d-con-cuerpo'), res = conMapa(), n = res.length, ent = entendi().filter(function (x) { return x.charAt(0) !== '«'; });
    var h;
    if (!activos()) { h = '<p class="tm3d-con-bot">Cuéntame un poco más: ¿es para vivir o para invertir? ¿Tienes una zona o un presupuesto en mente?</p>'; }
    else if (!n) {
      var mejor = null;
      ['max', 'min', 'rec', 'entrega', 'zona', 'tipo', 'lujo', 'qiv'].forEach(function (k) { if (NL[k] === undefined) { return; } var g = NL[k]; delete NL[k]; var m = results(null).length; NL[k] = g; if (m && (!mejor || m > mejor.n)) { mejor = { k: k, n: m }; } });
      var NOM = { max: 'el presupuesto', min: 'el mínimo', rec: 'las recámaras', entrega: 'la entrega', zona: 'la zona', tipo: 'el tipo', lujo: 'lujo', qiv: 'la residencia' };
      h = '<p class="tm3d-con-bot">Con todo eso junto no tengo nada todavía.' + (mejor ? ' Si cambiamos ' + NOM[mejor.k] + ', tengo ' + mejor.n + '.' : '') + '</p>' +
        (mejor ? '<div class="tm3d-con-sig"><button type="button" data-quitar="' + mejor.k + '">Sin ' + NOM[mejor.k].replace(/^(el|la|las) /, '') + '</button><button type="button" data-q="Hablar con un asesor">Hablar con un asesor</button></div>' : '');
    } else {
      var top = res.slice(0, 3);
      h = '<p class="tm3d-con-bot">' + (n === 1 ? 'Tengo uno que encaja con lo que buscas.' : n <= 3 ? 'Tengo ' + n + ' que encajan con lo que buscas.' : 'Tengo ' + n + ' que encajan. Estos son los tres que te mostraría primero.') + '</p>' +
        (ent.length ? '<div class="tm3d-con-ent">' + ent.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
        top.map(conCard).join('');
      var sig = [];
      if (n > 3) { sig.push(['ver', 'Ver los ' + n + ' en el mapa']); }
      if (!NL.max && !S.precio) { sig.push(['q', 'Hasta 300 mil']); }
      if (NL.rec === undefined && S.rec === null) { sig.push(['q', '2 recámaras']); }
      if (!NL.entrega && !S.entrega) { sig.push(['q', 'Lista para entrar']); }
      sig.push(['q', 'Hablar con un asesor']);
      h += '<div class="tm3d-con-sig">' + sig.slice(0, 4).map(function (s) { return s[0] === 'ver' ? '<button type="button" data-ver="1">' + esc(s[1]) + '</button>' : '<button type="button" data-q="' + esc(s[1]) + '">' + esc(s[1]) + '</button>'; }).join('') + '</div>';
      medir('tero_busqueda_resultado', { resultados: n, modo: 'conversar' });
    }
    var antes = c.querySelectorAll('.tm3d-con-yo'), ult = antes[antes.length - 1];
    c.insertAdjacentHTML('beforeend', h);
    if (ult) { c.scrollTop = ult.offsetTop - 12; }
  }
  /* ── Elegir ── */
  function conPintarElegir() {
    var c = conEl.querySelector('.tm3d-con-cuerpo'); c.__charla = false;
    function cuenta(k, v) { var g = S[k], gn = NL[k]; S[k] = v; delete NL[k]; var n = results(null).length; S[k] = g; if (gn !== undefined) { NL[k] = gn; } return n; }
    function grupo(k, t, ops, ocultarCero) {
      return '<div class="tm3d-con-grp"><h4>' + t + '</h4><div class="tm3d-con-chips">' + ops.map(function (o) {
        var on = val(k) === o.v, n = cuenta(k, o.v); if (ocultarCero && !n && !on) { return ''; }
        return '<button type="button" data-k="' + k + '" data-v="' + esc(String(o.v)) + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"' + (n || on ? '' : ' disabled') + '>' + esc(o.l) + '<small>' + n + '</small></button>';
      }).join('') + '</div></div>';
    }
    var tipo = [{ v: 'Residencial', l: 'Para vivir' }, { v: 'Inversión', l: 'Para invertir' }];
    var h = grupo('tipo', 'Para qué', tipo) .replace('</div></div>', (function () { var on = !!val('lujo'), n = cuenta('lujo', true); return '<button type="button" data-k="lujo" data-v="true" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"' + (n || on ? '' : ' disabled') + '>Lujo<small>' + n + '</small></button>'; })() + '</div></div>') +
      grupo('precio', 'Presupuesto', precios().map(function (r) { return { v: r.id, l: r.label }; })) +
      grupo('zona', 'Zona', [{ v: 'mar', l: 'Frente al mar' }].concat(zonasActivas().map(function (z) { return { v: z.id, l: z.name }; })), true);
    if (conMas) {
      h += grupo('rec', 'Recámaras', [{ v: 0, l: 'Estudio' }, { v: 1, l: '1' }, { v: 2, l: '2' }, { v: 3, l: '3' }, { v: 4, l: '4 o más' }]) +
        grupo('entrega', 'Entrega', [{ v: 'Entrega inmediata', l: 'Lista para entrar' }, { v: 'Entrega futura', l: 'En construcción' }]);
    }
    h += '<button type="button" class="tm3d-con-mas" data-mas="1">' + (conMas ? 'Menos filtros' : 'Más filtros: recámaras y entrega') + '</button>';
    var res = conMapa(), n = res.length, tot = (window.PROJECTS || []).length;
    h += '<p class="tm3d-con-n">' + (n === tot ? 'Los ' + n + ' proyectos' : n === 1 ? '1 proyecto para ti' : n + ' proyectos para ti') + '</p>' +
      res.slice(0, 3).map(conCard).join('') + res.slice(3, conLim).map(conFila).join('') +
      (n > conLim ? '<button type="button" class="tm3d-con-vermas" data-vermas="1">Ver más (' + (n - conLim) + ')</button>' : '');
    var top = c.scrollTop; c.innerHTML = h; c.scrollTop = top;
    var v = conEl.querySelector('.tm3d-con-ver'); v.textContent = n ? (n === 1 ? 'Ver 1 en el mapa' : 'Ver ' + n + ' en el mapa') : 'Sin resultados'; v.disabled = !n;
    conEl.querySelector('.tm3d-con-lim').style.visibility = activos() ? '' : 'hidden';
  }
  function conClick(e) {
    var b = e.target.closest('button,[data-id]'); if (!b) { return; }
    var d = b.dataset;
    if (d.ficha) { conClose(); try { window.zwOpenProjectFicha(d.ficha); } catch (err) {} medir('tero_concierge_ficha', { proyecto: d.ficha }); return; }
    if (d.q) { conPreguntar(d.q); return; }
    if (d.ver) { conClose(true); return; }
    if (d.quitar) { delete NL[d.quitar]; conResponder(); return; }
    if (d.mas) { conMas = !conMas; conPintarElegir(); return; }
    if (d.vermas) { conLim += 12; conPintarElegir(); return; }
    if (d.k) {
      var k = d.k, v = k === 'rec' ? Number(d.v) : k === 'lujo' ? true : d.v;
      if (val(k) === v) { S[k] = null; delete NL[k]; } else { S[k] = v; delete NL[k]; }
      medir('tero_busqueda_filtro', { filtro: k, modo: 'elegir' }); conPintarElegir(); return;
    }
    if (d.id && !e.target.closest('a')) { conClose(); try { window.zwOpenProjectFicha(d.id); } catch (err) {} }
  }

  /* Título del mapa: se ve al entrar y se desvanece al empezar a usar el mapa o a los pocos segundos */
  function titulo() {
    var ov = document.querySelector('.zonas-widget .hero-overlay'); if (!ov || ov.__tm3d) { return; }
    ov.__tm3d = true; ov.classList.add('tm3d-titulo');
    /* Opciones del título para que TJ elija (11 dic 2026: el actual se veía borroso). ?titulo=a sin título visible,
       b el mismo texto nítido, c texto nuevo nítido. TJ eligió b (11 dic 2026): es la predeterminada; ?titulo=x muestra el viejo. El h1 se conserva siempre (Google). */
    var tit = (location.search.match(/[?&]titulo=([abcx])/) || [])[1] || 'b'; if (tit === 'x') { tit = null; }
    if (tit) {
      document.documentElement.classList.add('tm3d-tit', 'tm3d-tit-' + tit);
      if (tit === 'c') {
        var ey = ov.querySelector('.hero-eyebrow'), h1 = ov.querySelector('.hero-title');
        var np = document.querySelectorAll('.zonas-widget .w-dyn-item [data-slug]').length;
        if (ey) { ey.textContent = 'TERO Living · Panamá'; }
        if (h1) { h1.innerHTML = 'La ciudad, <em>proyecto por proyecto</em>'; }
        if (np && !ov.querySelector('.tm3d-tit-sub')) { var sb = document.createElement('p'); sb.className = 'tm3d-tit-sub'; sb.textContent = 'Toca una zona para ver lo que hay en ella'; ov.appendChild(sb); }
      }
      /* Revisión (11 dic 2026): quien no conoce Panamá necesita saber qué hacer en el mapa. Una sola línea de ayuda. */
      if (tit === 'b' && !ov.querySelector('.tm3d-tit-sub')) { var sb2 = document.createElement('p'); sb2.className = 'tm3d-tit-sub'; sb2.textContent = 'Elige una zona para ver sus proyectos'; ov.appendChild(sb2); }
    }
    var t = null;
    function ir() { if (ov.classList.contains('fuera')) { return; } ov.classList.add('fuera'); clearTimeout(t); document.documentElement.classList.add('tm3d-sin-titulo'); }
    var I = window.__teroIntro;
    if (I && !I.salio) { document.addEventListener('tero:intro-sale', function () { t = setTimeout(ir, 7000); }, { once: true }); } else { t = setTimeout(ir, 7000); }
    var w = document.querySelector('.zonas-widget');
    ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) { w.addEventListener(ev, function (e) { if (!e.target.closest || !e.target.closest('.zw-panel-head, .tm3d-cta')) { ir(); } }, { passive: true }); });
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tm3d-cta, [class*="zw-filter-btn"], .zw-sheet-all')) { ir(); } }, true);
  }

  function build() {
    var widget = document.querySelector('.zonas-widget');
    var stage = widget && widget.querySelector('.zw-map-stage');
    if (!widget || !stage) { log('no hay widget de zonas en esta página'); return; }
    widgetEl = widget; stageEl = stage;
    var st = document.createElement('style'); st.id = 'teroMapa3dCss'; st.textContent = css; document.head.appendChild(st);
    loadCss(ML + '.css');
    widget.classList.add('tm3d-on');
    widget.addEventListener('scroll', function () { if (widget.scrollLeft) { widget.scrollLeft = 0; } }, { passive: true });
    veil = document.createElement('div');
    veil.innerHTML = '<div class="tm3d-box" role="status" aria-live="polite"><div class="tm3d-bar"><i></i></div><div class="tm3d-msg"></div></div>';
    stage.parentNode.insertBefore(veil, stage.nextSibling);
    veilState('load');
    if (!webgl()) { log('sin WebGL'); veilState('nogl'); return; }
    document.addEventListener('keydown', onKey);
    load();
  }
  function retry() {
    try { if (map) { map.remove(); } } catch (e) {}
    map = null; ready = false; zoneMarkers = {}; projMarkers = [];
    if (wrap && wrap.parentNode) { wrap.parentNode.removeChild(wrap); }
    done = 0; veilState('load'); load();
  }
  function fail(err) {
    log('no se pudo cargar: ' + (err && err.message));
    clearTimeout(timer);
    veilState('err');
  }
  function load() {
    var widget = widgetEl, stage = stageEl;
    wrap = document.createElement('div');
    wrap.id = 'teroMapa3d';
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Mapa 3D de Ciudad de Panamá con las zonas de TERO');
    stage.parentNode.insertBefore(wrap, veil);
    clearTimeout(timer);
    timer = setTimeout(function () { if (!wrap.classList.contains('listo')) { fail(new Error('tardó más de 30 s')); } }, 30000);

    Promise.all([
      loadJs(ML + '.js').then(tick),
      getJson('data/zonas.json').then(tick), getJson('data/proyectos.json').then(tick),
      getJson('data/land.geojson').then(tick), getJson('data/water.geojson').then(tick), getJson('data/roads.geojson').then(tick), getJson('data/bld.json').then(tick),
      getJson('data/iconos.json').catch(function () { return { iconos: [] }; })
    ]).then(function (r) {
      data = { zonas: r[1], proyectos: r[2], iconos: (r[7] && r[7].iconos) || [], alturas: (r[7] && r[7].alturas) || [] };
      var land = r[3], water = r[4], roads = r[5], bld = decode(r[6]);
      map = new maplibregl.Map({
        container: wrap,
        style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': C.sea } }] },
        center: [-79.505, 8.985], zoom: 10.6, pitch: 0, bearing: 28, maxPitch: 65, minZoom: 10.5, maxZoom: 17.5,
        maxBounds: [[-79.9, 8.8], [-79.2, 9.25]],
        attributionControl: false, cooperativeGestures: true, dragRotate: true, pitchWithRotate: true,
        locale: {
          'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl + rueda del mouse para acercar el mapa',
          'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ + rueda del mouse para acercar el mapa',
          'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa'
        }
      });
      map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '© OpenStreetMap contributors · Overture Maps Foundation' }), 'bottom-right');
      map.on('error', function (e) { log('error del mapa: ' + (e && e.error && e.error.message)); });
      map.on('webglcontextlost', function () { fail(new Error('se perdió WebGL')); });
      map.on('load', function () {
        map.addSource('land', { type: 'geojson', data: land });
        map.addSource('water', { type: 'geojson', data: water });
        map.addSource('roads', { type: 'geojson', data: roads });
        var towers = projTowers(bld), icons = iconSlices(bld);
        map.addSource('bld', { type: 'geojson', data: bld });
        map.addSource('proj', { type: 'geojson', data: towers });
        map.addSource('icon', { type: 'geojson', data: icons });
        map.addLayer({ id: 'land', type: 'fill', source: 'land', filter: ['!', ['in', ['get', 's'], ['literal', ['reef', 'physical']]]], paint: { 'fill-color': ['match', ['get', 's'], ['forest', 'tree', 'grass', 'shrub', 'wetland'], C.veg, C.land] } });
        map.addLayer({ id: 'water', type: 'fill', source: 'water', filter: ['!=', ['get', 's'], 'physical'], paint: { 'fill-color': C.sea } });
        map.addLayer({ id: 'roads', type: 'line', source: 'roads', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: {
          'line-color': ['match', ['get', 'c'], ['motorway', 'trunk'], C.main, C.road],
          'line-opacity': ['match', ['get', 'c'], ['motorway', 'trunk'], 0.9, 0.9],
          'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 11, ['match', ['get', 'c'], ['motorway', 'trunk'], 1.8, 0.4], 17, ['match', ['get', 'c'], ['motorway', 'trunk'], 12, ['primary', 'secondary'], 8, 4]]
        } });
        map.addLayer({ id: 'bld', type: 'fill-extrusion', source: 'bld', minzoom: 10, paint: {
          'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'h'], 0, C.b0, 160, C.b1],
          'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 11.5, 0, 13, ['get', 'h']],
          'fill-extrusion-opacity': 0.95, 'fill-extrusion-vertical-gradient': true
        } });
        map.addLayer({ id: 'icon', type: 'fill-extrusion', source: 'icon', minzoom: 10, paint: {
          'fill-extrusion-color': C.b1,
          'fill-extrusion-base': ['interpolate', ['linear'], ['zoom'], 11.5, 0, 13, ['get', 'b']],
          'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 11.5, 0, 13, ['get', 'h']],
          'fill-extrusion-opacity': 0.97, 'fill-extrusion-vertical-gradient': false
        } });
        /* Torres de proyectos TERO: mismo material que la ciudad, un poco más claras; la zona elegida se tiñe de verde */
        map.addLayer({ id: 'proj', type: 'fill-extrusion', source: 'proj', minzoom: 10, paint: {
          'fill-extrusion-color': ['case', ['==', ['get', 'z'], '__ninguna__'], '#5E9E70', LUX ? '#D8D3CB' : '#9C9698'],
          'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 11.5, 0, 13, ['get', 'h']],
          'fill-extrusion-opacity': 0.97, 'fill-extrusion-vertical-gradient': true
        } });
        map.on('click', 'proj', function (e) { var f = e.features && e.features[0]; if (f) { try { window.zwOpenProjectFicha(f.properties.id); } catch (err) { log(err.message); } } });
        map.on('mouseenter', 'proj', function () { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', 'proj', function () { map.getCanvas().style.cursor = ''; });
        map.setLight({ anchor: 'map', position: [1.4, 210, 35], color: '#ffffff', intensity: C.light });
        addZoneMarkers();
        try { hitos(); } catch (e) { log('hitos: ' + e.message); }
        try { cta(); floaters(); selectorTema(); } catch (e) { log(e.message); }
        addProjectMarkers();
        cardSync();
        hookRender();
        ready = true;
        gestures();
        new MutationObserver(gestures).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        map.on('zoom', nearClass);
        map.on('moveend', declutter);
        window.__tm3d = { map: function () { return map; }, version: VERSION };
        map.once('idle', function () {
          wrap.classList.add('listo');
          clearTimeout(timer);
          veilState('ok');
          unwait();
          lastZone = currentZone();
          homeView = homeCam();
          if (lastZone) { lastZone = undefined; syncZone(); } else {
            /* Entrada de cine (TJ, 11 dic 2026: «muy plano»): la ciudad se ve desde lo alto, girada, y la cámara baja
               inclinándose hacia las zonas mientras los edificios se levantan. Empieza cuando el velo ya se está yendo. */
            var hc = home(); hc.essential = true;
            if (RM) { map.jumpTo(hc); } else {
              hc.duration = 3000; hc.curve = 1.4; hc.easing = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
              var vuela = function () { if (!currentZone()) { map.flyTo(hc); map.once('moveend', function () { setTimeout(orbita.empezar, 400); }); } };
              /* Si hay intro de entrada (cabecera, ?intro=), el vuelo arranca justo cuando la intro se abre */
              var I = window.__teroIntro;
              if (I && !I.salio) { document.addEventListener('tero:intro-sale', function () { setTimeout(vuela, 0); }, { once: true }); } else { setTimeout(vuela, 150); }
            }
          }
          window.__tm3dListo = true;
          try { document.dispatchEvent(new CustomEvent('tm3d:listo')); } catch (e) {}
          map.once('moveend', limits);
          log('listo');
        });
      });
      if (!window.__tm3dResize) { window.__tm3dResize = true; var lastW = window.innerWidth; window.addEventListener('resize', function () { if (map) { map.resize(); var w = window.innerWidth; if (ready && !currentZone() && Math.abs(w - lastW) > 40) { lastW = w; homeView = null; } } }); }
    }).catch(fail);
  }

  function start() {
    /* Maqueta «Mapa 2080» (?mapa=2080): el mapa de siempre no arranca debajo, para no cargar dos mapas en el teléfono */
    if (/[?&]mapa=2080\b/.test(location.search)) { log('modo maqueta 2080'); return; }
    var n = 0;
    (function wait() {
      if (window.ZONES && window.ZONES.length && typeof window.zwZoneDotClick === 'function' && document.querySelector('.zonas-widget .zw-map-stage')) {
        /* Los parches del sitio sobre zwOpenProjectFicha se instalan hasta ~1,8 s después; los enlaces van encima de ellos */
        setTimeout(deepLinks, 2000);
        build();
        try { titulo(); buscador(); chips(); etiquetas(); } catch (e) { log('buscador: ' + e.message); }
        return;
      }
      if (++n > 60) { log('el widget no apareció'); unwait(); return; }
      setTimeout(wait, 250);
    })();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
