/*!
 * TERO Living · Página de proyecto (/proyectos/slug) v1
 * Convierte la plantilla del CMS en una página con el mismo estilo de la ficha del mapa:
 * galería por categorías, tarjeta con precio con formato, área, recámaras, baños, entrega,
 * promotora y estado de venta, botón de WhatsApp con el nombre del proyecto y «Ver en el mapa».
 *
 * - No borra nada de la plantilla: el h1 y la descripción se MUEVEN a la tarjeta nueva y lo
 *   demás se oculta. El bloque de fotos (.photo-grid) queda igual porque el mapa de Inicio
 *   lo lee para armar la galería de la ficha.
 * - Datos: lo que trae la plantilla, más los datos del proyecto que Inicio ya publica en su
 *   lista oculta del CMS (data-precio, data-estado, data-m2-min...). Si Inicio no responde,
 *   se muestra solo lo de la plantilla.
 * - Agotado: sin precio y el botón pide proyectos similares (igual que la ficha del mapa).
 * - Si algo falla, se deja la plantilla como estaba.
 * Para quitarlo: retirar el script «TeroProyecto» de la plantilla de Proyectos en Webflow.
 */
(function () {
  'use strict';
  if (window.__teroProyecto) { return; }
  window.__teroProyecto = true;

  var WA = '50765584478';
  var LABEL = { video: 'Video', interior: 'Interiores', amenidad: 'Amenidades', amenidades: 'Amenidades', vista: 'Vistas', vistas: 'Vistas', exterior: 'Exterior', planos: 'Planos', renders: 'Renders' };
  var ORDER = ['video', 'interior', 'amenidad', 'vista', 'exterior', 'renders', 'planos'];
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function usd(n) { n = Number(n) || 0; return n ? '$' + Math.round(n).toLocaleString('en-US') : ''; }
  function catKey(s) { s = String(s || '').toLowerCase().trim(); return s === 'vistas' ? 'vista' : (s === 'amenidades' ? 'amenidad' : s); }
  function isVideo(u) { return /^https:\/\//i.test(u || '') && /\.(mp4|webm|mov)(\?|#|$)/i.test(u); }
  function bestSrc(img) {
    var src = img.getAttribute('src') || '', set = img.getAttribute('srcset');
    if (!set) { return src; }
    var best = null, bw = 0, want = Math.min(2000, Math.round((window.innerWidth || 1200) * (window.devicePixelRatio || 1)));
    set.split(',').forEach(function (c) { var p = c.trim().split(/\s+/), w = parseInt(p[1], 10); if (p[0] && w >= want && (!best || w < bw)) { best = p[0]; bw = w; } });
    return best || src;
  }
  function slug() { var m = location.pathname.match(/\/proyectos\/([^\/?#]+)/); return m ? decodeURIComponent(m[1]) : ''; }

  var css = [
    '.tpj-on .ficha-proyecto{display:none !important;}',
    '#tpj{--g:#54B772;--g2:#2E6B45;--ink:#231F20;--mut:#6F7175;--line:rgba(35,31,32,.1);max-width:1240px;margin:0 auto;padding:28px 32px 72px;font-family:"Nunito Sans","Segoe UI",Arial,sans-serif;color:var(--ink);box-sizing:border-box;}',
    '#tpj *{box-sizing:border-box;min-width:0;}',
    '.tpj-back{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--ink);text-decoration:none;margin-bottom:14px;}',
    '.tpj-back:hover{color:var(--g2);}',
    '.tpj-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:28px;align-items:start;}',
    '.tpj-media{position:relative;border-radius:24px;overflow:hidden;background:#1c1819;box-shadow:0 20px 60px rgba(35,31,32,.18);}',
    '.tpj-stage{position:relative;aspect-ratio:4/3;max-height:78vh;width:100%;background:#1c1819;touch-action:pan-y;}',
    '.tpj-stage img,.tpj-stage video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;}',
    '.tpj-stage.fit img{object-fit:contain;background:#fff;}',
    '.tpj-arrow{all:unset;cursor:pointer;position:absolute;top:50%;transform:translateY(-50%);width:48px;height:72px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:30px;font-weight:700;filter:drop-shadow(0 1px 4px rgba(0,0,0,.85));z-index:2;}',
    '.tpj-arrow.prev{left:4px;}.tpj-arrow.next{right:4px;}',
    '.tpj-arrow:focus-visible,.tpj-exp:focus-visible,.tpj-tab:focus-visible{outline:2px solid var(--g);outline-offset:2px;}',
    '.tpj-exp{all:unset;cursor:pointer;position:absolute;top:14px;right:14px;width:40px;height:40px;border-radius:50%;background:rgba(35,31,32,.6);display:flex;align-items:center;justify-content:center;z-index:2;}',
    '.tpj-cap{position:absolute;left:0;right:0;bottom:0;padding:48px 20px 16px;background:linear-gradient(transparent,rgba(0,0,0,.6));color:#fff;font-size:13px;font-weight:600;display:flex;justify-content:space-between;gap:12px;z-index:1;pointer-events:none;}',
    '.tpj-tabs{display:flex;flex-wrap:wrap;gap:8px;padding:14px 16px 16px;background:#231F20;}',
    '.tpj-tab{all:unset;cursor:pointer;padding:11px 16px;min-height:20px;border-radius:999px;border:1.5px solid rgba(255,255,255,.18);color:#fff;font-size:12.5px;font-weight:700;letter-spacing:.02em;}',
    '.tpj-tab.on{background:#fff;color:#231F20;border-color:#fff;}',
    '.tpj-media.full{position:fixed;inset:0;z-index:9900;border-radius:0;display:flex;flex-direction:column;background:#111;}',
    '.tpj-media.full .tpj-stage{flex:1;aspect-ratio:auto;max-height:none;}',
    '.tpj-media.full .tpj-stage img{object-fit:contain;}',
    '.tpj-card{position:sticky;top:90px;background:#fff;border-radius:24px;box-shadow:0 20px 60px rgba(35,31,32,.14);padding:30px 30px 26px;}',
    '.tpj-eb{font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px;}',
    '.tpj-eb i{width:4px;height:4px;border-radius:50%;background:var(--mut);}',
    '.tpj-tag{display:inline-block;margin:0 0 12px;padding:5px 11px;border-radius:999px;background:#231F20;color:#fff;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;}',
    '.tpj-tag.ult{background:var(--g);color:#12261a;}',
    '#tpj h1.ficha-heading{font-family:Fraunces,Georgia,serif;font-weight:400;font-size:clamp(30px,3.2vw,42px);line-height:1.08;margin:0 0 12px;letter-spacing:-.005em;text-wrap:balance;}',
    '.tpj-price{font-family:Fraunces,Georgia,serif;font-size:26px;margin:0 0 22px;}',
    '.tpj-price small{font-family:"Nunito Sans",Arial,sans-serif;font-size:14px;color:var(--mut);margin-left:6px;}',
    '.tpj-price.ago{font-family:"Nunito Sans",Arial,sans-serif;font-size:16px;font-weight:700;color:var(--mut);}',
    '.tpj-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--line);margin:0 0 22px;}',
    '.tpj-stat{padding:14px 12px 14px 0;border-bottom:1px solid var(--line);}',
    '.tpj-stat + .tpj-stat{padding-left:12px;border-left:1px solid var(--line);}',
    '.tpj-stat:nth-child(3n+1){padding-left:0;border-left:0;}',
    '.tpj-stat span{display:block;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin-bottom:5px;}',
    '.tpj-stat b{display:block;font-size:15px;font-weight:700;line-height:1.3;overflow-wrap:anywhere;}',
    '.tpj-cta{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border-radius:999px;background:var(--g);color:#fff;font-size:15px;font-weight:800;text-decoration:none;transition:background .2s ease;}',
    '.tpj-cta:hover{background:var(--g2);color:#fff;}',
    '.tpj-sec{display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:10px;border-radius:999px;border:1.5px solid rgba(35,31,32,.2);color:var(--ink);font-size:14px;font-weight:800;text-decoration:none;}',
    '.tpj-sec:hover{border-color:var(--g);color:var(--g2);}',
    '.tpj-note{font-size:12px;line-height:1.6;color:var(--mut);margin:16px 0 0;}',
    '.tpj-about{max-width:760px;margin:56px auto 0;}',
    '.tpj-q{font-family:Fraunces,Georgia,serif;font-size:56px;line-height:.6;color:var(--g);}',
    '.tpj-about .tpj-k{font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--g2);margin:6px 0 14px;}',
    '#tpj p.ficha-desc{font-family:Fraunces,Georgia,serif;font-size:21px;line-height:1.6;margin:0;color:var(--ink);}',
    '@media (max-width:1050px){',
    ' #tpj{padding:12px 14px 56px;}',
    ' .tpj-grid{grid-template-columns:1fr;gap:16px;}',
    ' .tpj-media{border-radius:20px;}',
    ' .tpj-stage{aspect-ratio:4/3;max-height:62svh;}',
    ' .tpj-tabs{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:12px;}',
    ' .tpj-tab{flex:none;}',
    ' .tpj-card{position:static;border-radius:20px;padding:22px 18px 20px;}',
    ' .tpj-stats{grid-template-columns:repeat(2,minmax(0,1fr));}',
    ' .tpj-stat:nth-child(3n+1){padding-left:12px;border-left:1px solid var(--line);}',
    ' .tpj-stat:nth-child(2n+1){padding-left:0;border-left:0;}',
    ' .tpj-about{margin-top:36px;padding:0 4px;}',
    ' #tpj p.ficha-desc{font-size:18px;}',
    '}',
    '@media (min-width:700px) and (max-width:1050px){#tpj{max-width:720px;}}',
    '@media (prefers-reduced-motion:reduce){#tpj *{transition:none !important;}}'
  ].join('\n');

  function readHomeData(id) {
    return fetch('/', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      if (!html) { return null; }
      var d = new DOMParser().parseFromString(html, 'text/html');
      var el = d.querySelector('[data-slug="' + id.replace(/"/g, '') + '"][data-precio]');
      var logo = d.querySelector('.nav-logo');
      var o = { logo: logo ? logo.innerHTML : '' };
      if (el) { Array.prototype.forEach.call(el.attributes, function (a) { if (a.name.indexOf('data-') === 0) { o[a.name.slice(5)] = (a.value || '').trim(); } }); }
      return o;
    }).catch(function () { return null; });
  }

  function photos(id) {
    var list = [], seen = {};
    var cover = $('.ficha-cover');
    if (cover && cover.getAttribute('src')) { var cs = bestSrc(cover); list.push({ src: cs, alt: cover.getAttribute('alt') || '', cat: 'principal' }); seen[cover.getAttribute('src')] = 1; }
    $$('.photo-grid .photo-block[data-gc]').forEach(function (b) {
      var cat = catKey(b.getAttribute('data-gc'));
      $$('.w-dyn-item', b).forEach(function (it) {
        var p = $('[data-fp="proyecto"]', it);
        if (p && txt(p) && txt(p) !== id) { return; }
        var v = p ? (p.getAttribute('data-video') || '').trim() : '';
        var im = $('img', it);
        if (isVideo(v)) { list.push({ video: v, alt: im ? im.getAttribute('alt') || '' : '', cat: 'video' }); return; }
        if (!im || !im.getAttribute('src') || seen[im.getAttribute('src')]) { return; }
        seen[im.getAttribute('src')] = 1;
        list.push({ src: bestSrc(im), alt: im.getAttribute('alt') || '', cat: cat });
      });
    });
    var rank = function (c) { var i = ORDER.indexOf(c); return c === 'principal' ? -2 : (c === 'video' ? -1 : (i < 0 ? 50 : i)); };
    return list.map(function (x, i) { x.i = i; return x; }).sort(function (a, b) { return rank(a.cat) - rank(b.cat) || a.i - b.i; });
  }
  function caption(alt) { var p = String(alt || '').split(' - '); return p.length > 2 ? p.slice(2).join(' - ') : (p.length === 2 ? p[1] : alt || ''); }

  function viewer(root, items) {
    var stage = $('.tpj-stage', root), tabs = $('.tpj-tabs', root), cap = $('.tpj-cap', root), idx = 0;
    var cats = []; items.forEach(function (x) { var c = x.cat === 'principal' ? (items.length > 1 ? null : 'principal') : x.cat; if (c && cats.indexOf(c) < 0) { cats.push(c); } });
    function show(i) {
      if (!items.length) { return; }
      idx = (i + items.length) % items.length;
      var it = items[idx];
      $$('img,video', stage).forEach(function (n) { n.remove(); });
      var el;
      if (it.video) { el = document.createElement('video'); el.src = it.video; el.muted = true; el.loop = true; el.autoplay = !RM; el.playsInline = true; el.setAttribute('playsinline', ''); el.setAttribute('muted', ''); }
      else { el = document.createElement('img'); el.src = it.src; el.alt = it.alt || txt($('#tpj h1')); el.decoding = 'async'; }
      stage.insertBefore(el, stage.firstChild);
      stage.classList.toggle('fit', it.cat === 'planos');
      cap.innerHTML = '<span>' + esc(caption(it.alt)) + '</span><span>' + (idx + 1) + ' / ' + items.length + '</span>';
      var c = it.cat === 'principal' ? null : it.cat;
      $$('.tpj-tab', tabs).forEach(function (t) { t.classList.toggle('on', t.dataset.c === c); t.setAttribute('aria-pressed', t.dataset.c === c ? 'true' : 'false'); });
      var nx = items[(idx + 1) % items.length]; if (nx && nx.src) { var pre = new Image(); pre.src = nx.src; }
    }
    tabs.innerHTML = cats.length > 1 ? cats.map(function (c) { return '<button type="button" class="tpj-tab" data-c="' + esc(c) + '" aria-pressed="false">' + esc(LABEL[c] || c) + '</button>'; }).join('') : '';
    if (!tabs.innerHTML) { tabs.style.display = 'none'; }
    tabs.addEventListener('click', function (e) { var t = e.target.closest('.tpj-tab'); if (!t) { return; } for (var i = 0; i < items.length; i++) { if (items[i].cat === t.dataset.c) { show(i); return; } } });
    $('.tpj-arrow.prev', root).addEventListener('click', function () { show(idx - 1); });
    $('.tpj-arrow.next', root).addEventListener('click', function () { show(idx + 1); });
    if (items.length < 2) { $$('.tpj-arrow', root).forEach(function (a) { a.style.display = 'none'; }); }
    var exp = $('.tpj-exp', root);
    function full(on) { root.classList.toggle('full', on); document.documentElement.style.overflow = on ? 'hidden' : ''; exp.setAttribute('aria-label', on ? 'Cerrar pantalla completa' : 'Ver en pantalla completa'); exp.innerHTML = on ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>'; }
    full(false);
    exp.addEventListener('click', function () { full(!root.classList.contains('full')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('full')) { full(false); }
      else if (e.key === 'ArrowRight' && (root.classList.contains('full') || root.contains(document.activeElement))) { show(idx + 1); }
      else if (e.key === 'ArrowLeft' && (root.classList.contains('full') || root.contains(document.activeElement))) { show(idx - 1); }
    });
    var sx = null, sy = null;
    stage.addEventListener('touchstart', function (e) { if (e.target.closest('button')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (sx === null) { return; } var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) { return; } show(dx < 0 ? idx + 1 : idx - 1); }, { passive: true });
    show(0);
  }

  function build(d) {
    var id = slug(), ficha = $('.ficha-proyecto'), h1 = $('.ficha-proyecto .ficha-heading'), desc = $('.ficha-proyecto .ficha-desc');
    if (!id || !ficha || !h1) { return; }
    d = d || {};
    var name = d.name || txt(h1);
    var zona = d.zona || txt($('.ficha-meta'));
    var cat = d.categoria || txt($('.ficha-badges'));
    var estado = d.estado || '';
    var ago = /agotado/i.test(estado);
    var precio = Number(d.precio || txt($('.ficha-price')).replace(/[^\d.]/g, '')) || 0;
    var m2a = Number(d['m2-min']) || 0, m2b = Number(d['m2-max']) || 0, um2 = Number(d['usd-m2']) || 0;
    var area = m2a ? (m2b && m2b !== m2a ? m2a + '-' + m2b : m2a) + ' m²' : '';
    var hab = d.habitaciones || txt($('.ficha-specs'));
    var stats = [['Área', area], ['Recámaras', hab], ['Baños', d.banos], ['Entrega', d.entrega], ['Promotora', d.promotora]].filter(function (s) { return s[1]; });
    var msg = ago ? 'Hola TERO, vi que ' + name + ' está agotado. Quiero conocer proyectos similares.' : 'Hola TERO, quiero hablar con un asesor sobre ' + name + '.';

    var st = document.createElement('style'); st.id = 'tpjCss'; st.textContent = css; document.head.appendChild(st);
    var w = document.createElement('div'); w.id = 'tpj';
    w.innerHTML =
      '<a class="tpj-back" href="/?proyecto=' + encodeURIComponent(id) + '"><span aria-hidden="true">←</span> Ver en el mapa</a>' +
      '<div class="tpj-grid">' +
      ' <div class="tpj-media" role="region" aria-label="Fotos de ' + esc(name) + '">' +
      '  <div class="tpj-stage"><button type="button" class="tpj-arrow prev" aria-label="Foto anterior">‹</button><button type="button" class="tpj-arrow next" aria-label="Foto siguiente">›</button><button type="button" class="tpj-exp"></button><div class="tpj-cap"></div></div>' +
      '  <div class="tpj-tabs" role="group" aria-label="Categorías de fotos"></div>' +
      ' </div>' +
      ' <aside class="tpj-card">' +
      (estado ? '  <div class="tpj-tag' + (ago ? '' : ' ult') + '">' + esc(estado) + '</div>' : '') +
      '  <div class="tpj-eb">' + [cat, zona].filter(Boolean).map(esc).join('<i></i>') + '</div>' +
      '  <div class="tpj-h1slot"></div>' +
      (ago ? '  <div class="tpj-price ago">Agotado</div>' : (precio ? '  <div class="tpj-price">' + usd(precio) + (um2 ? '<small>· ' + usd(um2) + '/m²</small>' : '') + '</div>' : '')) +
      (stats.length ? '  <div class="tpj-stats">' + stats.map(function (s) { return '<div class="tpj-stat"><span>' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b></div>'; }).join('') + '</div>' : '') +
      '  <a class="tpj-cta" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener">' + (ago ? 'Ver proyectos similares' : 'Hablar con un asesor') + '</a>' +
      '  <a class="tpj-sec" href="/?proyecto=' + encodeURIComponent(id) + '">Ver en el mapa</a>' +
      (ago ? '' : '  <p class="tpj-note">Precio desde, referencial y sujeto a cambio de la promotora.</p>') +
      ' </aside>' +
      '</div>' +
      (desc && txt(desc) ? '<section class="tpj-about"><div class="tpj-q" aria-hidden="true">“</div><div class="tpj-k">Sobre el proyecto</div><div class="tpj-descslot"></div></section>' : '');
    ficha.parentNode.insertBefore(w, ficha);
    $('.tpj-h1slot', w).replaceWith(h1);
    if (desc && $('.tpj-descslot', w)) { $('.tpj-descslot', w).replaceWith(desc); }
    viewer($('.tpj-media', w), photos(id));
    document.documentElement.classList.add('tpj-on');
    /* Logo del encabezado igual al de Inicio (en la plantilla salía el texto «TERO°») */
    var nl = $('.nav-logo');
    if (nl && d.logo && !$('img', nl) && /<img/i.test(d.logo)) { nl.innerHTML = d.logo; }
  }

  function start() {
    if (!slug() || !$('.ficha-proyecto')) { return; }
    /* Mientras llegan los datos, la plantilla cruda no se ve (máximo 4 s) */
    var h = document.createElement('style'); h.textContent = '.tpj-wait .ficha-proyecto{visibility:hidden;}'; document.head.appendChild(h);
    var root = document.documentElement; root.classList.add('tpj-wait');
    var done = function () { root.classList.remove('tpj-wait'); };
    setTimeout(done, 4000);
    readHomeData(slug()).then(function (d) { try { build(d); } catch (e) { try { console.info('[TeroProyecto] ' + e.message); } catch (z) {} } done(); });
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
