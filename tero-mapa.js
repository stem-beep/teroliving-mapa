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

  var VERSION = '2.0.0-beta.1';
  var script = document.currentScript;
  var BASE = (script && script.src) ? script.src.replace(/[^\/]*$/, '') : 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@main/';
  var ML = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* Colores del mapa actual (grafito cálido) con el verde TERO como única luz */
  var C = {
    sea: '#1E1A1B', land: '#3A3536', veg: '#363634', road: '#4A4445', main: '#54B772',
    b0: '#4A4546', b1: '#8B8587', light: 0.36
  };
  /* Teléfono: estilo «maqueta blanca» (minimalista de lujo): ciudad blanca, mar gris perla, verde solo como acento */
  var LUX = window.innerWidth <= 760;
  if (LUX) { C = { sea: '#E4E8EB', land: '#F6F5F2', veg: '#EEF0EB', road: '#E3E0DB', main: '#D9D5CF', b0: '#FFFFFF', b1: '#F1EFEB', light: 0.42 }; }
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
    veil.className = 'tm3d-veil ' + kind;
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
    '.tm3d-zm.izq span.t{flex-direction:row-reverse;padding:8px 10px 8px 12px;}',
    /* Teléfono, con el mapa en pantalla: Instagram se esconde y WhatsApp sube sobre la hoja para no tapar las tarjetas */
    /* Estilo de lujo en teléfono: nombres sin cápsula, tipografía fina, título y hoja en claro */
    'html.tm3d-lux .tm3d-zm span.t{background:none;border:0;box-shadow:none;padding:6px 8px;gap:7px;color:#231F20;font-weight:600;font-size:12.5px;letter-spacing:.01em;text-shadow:0 0 3px #fff,0 0 6px #fff,0 0 10px #fff;}',
    'html.tm3d-lux .tm3d-zm i{width:7px;height:7px;box-shadow:0 0 0 4px rgba(84,183,114,.18);}',
    'html.tm3d-lux .tm3d-zm em{display:none;}',
    'html.tm3d-lux .tm3d-zm.on span.t,html.tm3d-lux .tm3d-zm:active span.t{background:none;border:0;color:#2E6B45;}',
    'html.tm3d-lux .tm3d-zm.soon{display:none;}',
    'html.tm3d-lux .tm3d-pm span{box-shadow:0 2px 10px rgba(35,31,32,.12);font-weight:700;font-size:11.5px;border:1px solid rgba(35,31,32,.08);}',
    'html.tm3d-lux .tm3d-pm i{background:#231F20;opacity:.35;}',
    'html.tm3d-lux .zonas-widget .hero-overlay{background:none !important;}',
    'html.tm3d-lux .zonas-widget .hero-eyebrow{color:#6F7175 !important;letter-spacing:.18em;}',
    'html.tm3d-lux .zonas-widget .hero-title{color:#231F20 !important;font-weight:400;}',
    'html.tm3d-lux .zonas-widget .zw-side-panel{background:rgba(255,255,255,.94) !important;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 -8px 30px rgba(35,31,32,.08) !important;border:0 !important;color:#231F20;}',
    'html.tm3d-lux .zonas-widget .zw-panel-scroll,html.tm3d-lux .zonas-widget .zw-panel-head{background:transparent !important;color:#231F20;}',
    'html.tm3d-lux .zonas-widget .zw-filter-btn{background:transparent !important;color:#231F20 !important;border:1px solid rgba(35,31,32,.18) !important;}',
    'html.tm3d-lux .zonas-widget .zw-sheet-all{background:#F1EFEB !important;color:#231F20 !important;}',
    'html.tm3d-lux .zonas-widget .zw-sheet-handle{background:rgba(35,31,32,.18) !important;}',
    'html.tm3d-lux .zonas-widget #zwPanelTitle,html.tm3d-lux .zonas-widget .zw-eyebrow{color:#231F20 !important;}',
    'html.tm3d-lux #teroMapa3d .maplibregl-ctrl-attrib{background:rgba(255,255,255,.7);color:#6F7175;}',
    'html.tm3d-lux #teroMapa3d .maplibregl-ctrl-attrib a{color:#6F7175;}',
    'html.tm3d-lux #teroMapa3d .maplibregl-ctrl-attrib-button{filter:none;}',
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
    '@media (prefers-reduced-motion:reduce){#teroMapa3d{transition:none;}}'
  ].join('\n');

  function zoneCount(id) { try { return window.zwProjectsInZone(id).length; } catch (e) { return 0; } }
  function zoneSoon(id) { try { return !!window.zwZoneIsSoon(id); } catch (e) { return false; } }
  function zoneName(z) { return z.name || z.id; }

  function addZoneMarkers() {
    (window.ZONES || []).forEach(function (z) {
      var ll = data.zonas[z.id];
      if (!ll || ll.length !== 2) { log('zona sin centro: ' + z.id); return; }
      var n = zoneCount(z.id), soon = zoneSoon(z.id) || !n;
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'tm3d-zm' + (soon ? ' soon' : '');
      el.innerHTML = '<span class="t"><i></i><b style="font-weight:inherit">' + esc(zoneName(z)) + (soon ? ' <em>Próximamente</em>' : '') + '</b>' + (soon ? '' : ' <em>' + n + '</em>') + '</span>';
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
        var el = o.z.el, t = el.querySelector('span.t'); el.classList.remove('mini', 'oculto', 'izq'); t.style.transform = '';
        var r = t.getBoundingClientRect();
        if (!r.width) { return; }
        if (!bad(r)) { boxes.push(r); return; }
        if (o.z.soon) { el.classList.add('oculto'); return; }
        /* Segundo intento: el nombre a la izquierda del punto (el punto no se mueve) */
        el.classList.add('izq'); t.style.transform = 'translateX(' + (30 - t.offsetWidth) + 'px)';
        r = t.getBoundingClientRect();
        if (!bad(r)) { boxes.push(r); return; }
        el.classList.remove('izq'); t.style.transform = '';
        el.classList.add('mini'); boxes.push(t.getBoundingClientRect());
      });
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
    map.setPaintProperty('proj', 'fill-extrusion-color', ['case', ['==', ['get', 'id'], hlId || '__ninguno__'], LUX ? '#2E6B45' : '#7BD093', ['==', ['get', 'z'], z], LUX ? '#54B772' : '#5E9E70', LUX ? '#DEDAD4' : '#9C9698']);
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
  function syncZone() {
    if (!ready) { return; }
    var z = currentZone();
    if (z === lastZone) { return; }
    lastZone = z;
    Object.keys(zoneMarkers).forEach(function (k) { zoneMarkers[k].el.classList.toggle('on', k === z); });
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
        center: [-79.505, 8.985], zoom: 11.3, pitch: 0, bearing: 0, maxPitch: 65, minZoom: 10.5, maxZoom: 17.5,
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
          'line-opacity': ['match', ['get', 'c'], ['motorway', 'trunk'], LUX ? 1 : 0.85, 0.9],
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
          'fill-extrusion-color': ['case', ['==', ['get', 'z'], '__ninguna__'], '#5E9E70', LUX ? '#DEDAD4' : '#9C9698'],
          'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 11.5, 0, 13, ['get', 'h']],
          'fill-extrusion-opacity': 0.97, 'fill-extrusion-vertical-gradient': true
        } });
        map.on('click', 'proj', function (e) { var f = e.features && e.features[0]; if (f) { try { window.zwOpenProjectFicha(f.properties.id); } catch (err) { log(err.message); } } });
        map.on('mouseenter', 'proj', function () { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', 'proj', function () { map.getCanvas().style.cursor = ''; });
        map.setLight({ anchor: 'map', position: [1.4, 210, 35], color: '#ffffff', intensity: C.light });
        addZoneMarkers();
        if (LUX) { document.documentElement.classList.add('tm3d-lux'); }
        try { floaters(); } catch (e) { log(e.message); }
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
            var hc = home(); hc.essential = true; if (RM) { map.jumpTo(hc); } else { hc.duration = 4200; map.flyTo(hc); }
          }
          map.once('moveend', limits);
          log('listo');
        });
      });
      if (!window.__tm3dResize) { window.__tm3dResize = true; window.addEventListener('resize', function () { if (map) { map.resize(); if (ready && !currentZone()) { homeView = null; } } }); }
    }).catch(fail);
  }

  function start() {
    var n = 0;
    (function wait() {
      if (window.ZONES && window.ZONES.length && typeof window.zwZoneDotClick === 'function' && document.querySelector('.zonas-widget .zw-map-stage')) {
        /* Los parches del sitio sobre zwOpenProjectFicha se instalan hasta ~1,8 s después; los enlaces van encima de ellos */
        setTimeout(deepLinks, 2000);
        build(); return;
      }
      if (++n > 60) { log('el widget no apareció'); unwait(); return; }
      setTimeout(wait, 250);
    })();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
