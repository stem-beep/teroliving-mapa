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

  var ICON = {
    area: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    bed: '<path d="M3 11V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4"/><path d="M2 11h20v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/>',
    bath: '<path d="M4 12h16a1 1 0 0 1 1 1v2a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-2a1 1 0 0 1 1-1z"/><path d="M6 12V6a2 2 0 0 1 2-2 2 2 0 0 1 2 2"/>',
    pin: '<path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    building: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M9 13h1M9 17h1M14 9h1M14 13h1M14 17h1"/>',
    check: '<path d="M20 6L9 17l-5-5"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[k] || '') + '</svg>'; }
  /* Mismos supuestos que la calculadora y el plan de pagos de la ficha del mapa (ZW_FIN y ZW_PAYMENT_PLAN de Inicio, 11 dic 2026) */
  var FIN = { years: 30, extranjero: { rate: 8.5, downMin: 30 }, nacional: { rate: 6.5, downMin: 10 } };
  var PLAN = [
    { label: 'Reserva', when: 'Al firmar la promesa de compraventa', pct: 10, color: '#54B772' },
    { label: 'Cuotas durante construcción', when: 'Mensuales, hasta la entrega', pct: 20, color: '#8FCBA3' },
    { label: 'Contra entrega', when: 'Financiado con el banco', pct: 70, color: '#5A5556' }
  ];

  var css = [
    '.tpj-on .ficha-proyecto{display:none !important;}',
    '.tpj-on .page-wrap{padding-top:0 !important;margin-top:0 !important;}',
    '#tpj{--g:#54B772;--g2:#2E6B45;--ink:#231F20;--mut:#6F7175;--line:rgba(35,31,32,.1);--cream:#F7F5F1;max-width:1280px;margin:0 auto;padding:10px 32px 80px;font-family:"Nunito Sans","Segoe UI",Arial,sans-serif;color:var(--ink);box-sizing:border-box;}',
    '#tpj *{box-sizing:border-box;min-width:0;}',
    '#tpj button{font-family:inherit;}',
    '.tpj-back{display:inline-flex;align-items:center;gap:8px;min-height:40px;font-size:12.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--ink);text-decoration:none;margin-bottom:6px;}',
    '.tpj-back:hover{color:var(--g2);}',
    /* Portada */
    '.tpj-top{display:grid;grid-template-columns:minmax(0,1fr) 410px;gap:22px;align-items:stretch;height:calc(100vh - 128px);min-height:520px;max-height:820px;}',
    '.tpj-hero{position:relative;border-radius:28px;overflow:hidden;height:100%;background:#1c1819;box-shadow:0 30px 80px rgba(35,31,32,.22);}',
    '.tpj-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.02);}',
    '.tpj-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,18,19,0) 38%,rgba(20,18,19,.78) 100%);pointer-events:none;}',
    '.tpj-hero-in{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:0 44px 40px;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;color:#fff;}',
    '.tpj-eb{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;margin-bottom:14px;}',
    '.tpj-eb i{width:4px;height:4px;border-radius:50%;background:currentColor;opacity:.7;}',
    '.tpj-hero .tpj-eb{color:rgba(255,255,255,.86);}',
    '.tpj-tag{display:inline-block;padding:6px 12px;border-radius:999px;background:#231F20;color:#fff;font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;border:1px solid rgba(255,255,255,.35);}',
    '.tpj-tag.ult{background:var(--g);color:#12261a;border-color:transparent;}',
    '#tpj h1.ficha-heading{font-family:Fraunces,Georgia,serif;font-weight:400;font-size:clamp(34px,4.4vw,62px);line-height:1.02;letter-spacing:-.01em;margin:0;color:#fff;text-wrap:balance;max-width:14ch;}',
    '.tpj-hprice{margin-top:14px;font-family:Fraunces,Georgia,serif;font-size:26px;color:#fff;}',
    '.tpj-hprice small{font-family:"Nunito Sans",Arial,sans-serif;font-size:14px;color:rgba(255,255,255,.75);margin-left:8px;}',
    '.tpj-hbtns{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;}',
    '.tpj-glass{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:0 20px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;font-size:13.5px;font-weight:800;white-space:nowrap;transition:background .2s ease;}',
    '.tpj-glass:hover{background:rgba(255,255,255,.28);}',
    '.tpj-glass:focus-visible,.tpj-chip:focus-visible,.tpj-tab:focus-visible,.tpj-cell:focus-visible,.tpj-arrow:focus-visible,.tpj-x:focus-visible{outline:2px solid var(--g);outline-offset:3px;}',
    /* Cuerpo */
    '.tpj-body{max-width:1100px;margin:44px auto 0;}',
    '.tpj-main{display:grid;gap:28px;}',
    '.tpj-calc{scroll-margin-top:80px;}',
    '.tpj-k{display:flex;align-items:center;gap:8px;font-size:11.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--g2);margin-bottom:14px;}',
    '.tpj-k:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--g);}',
    '.tpj-quote{background:var(--cream);border-radius:24px;padding:34px 40px 36px;}',
    '.tpj-q{font-family:Fraunces,Georgia,serif;font-size:64px;line-height:.5;color:var(--g);height:26px;}',
    '#tpj p.ficha-desc{font-family:Fraunces,Georgia,serif;font-size:21px;line-height:1.62;margin:0;color:var(--ink);max-width:62ch;}',
    '#tpj p.ficha-desc:first-letter{font-size:1.6em;line-height:1;}',
    /* Galería en mosaico */
    '.tpj-gal-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:14px;}',
    '.tpj-gal-h h2{font-family:Fraunces,Georgia,serif;font-weight:400;font-size:30px;margin:0;}',
    '.tpj-tabs{display:flex;flex-wrap:wrap;gap:8px;}',
    '.tpj-tab{all:unset;cursor:pointer;padding:10px 16px;border-radius:999px;border:1.5px solid rgba(35,31,32,.16);font-size:12.5px;font-weight:700;color:var(--ink);}',
    '.tpj-tab.on{background:#231F20;border-color:#231F20;color:#fff;}',
    '.tpj-mosaic{display:grid;grid-template-columns:2fr 1fr 1fr;grid-template-rows:200px 200px;gap:10px;}',
    '.tpj-cell{all:unset;cursor:zoom-in;position:relative;border-radius:16px;overflow:hidden;background:#e9e6e1;}',
    '.tpj-cell:first-child{grid-row:span 2;}',
    '.tpj-cell img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s ease;}',
    '.tpj-cell:hover img{transform:scale(1.04);}',
    '.tpj-cell.fit img{object-fit:contain;background:#fff;}',
    '.tpj-more{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(20,18,19,.55);color:#fff;font-size:15px;font-weight:800;}',
    /* Cotizador y plan de pagos (como la ficha del mapa) */
    '.tpj-dark{background:#231F20;color:#fff;border-radius:24px;padding:30px 32px;}',
    '.tpj-dark .tpj-k{color:rgba(255,255,255,.7);}',
    '.tpj-dark h3{font-family:Fraunces,Georgia,serif;font-weight:400;font-size:26px;margin:0 0 16px;}',
    '.tpj-duo{display:grid;grid-template-columns:1fr 1fr;gap:28px;}',
    '.tpj-chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px;}',
    '.tpj-chip{all:unset;cursor:pointer;padding:10px 16px;border-radius:999px;border:1.5px solid rgba(255,255,255,.2);font-size:12.5px;font-weight:700;}',
    '.tpj-chip.on{background:#fff;color:#231F20;border-color:#fff;}',
    '.tpj-row{display:flex;justify-content:space-between;align-items:center;gap:18px;font-size:14px;color:rgba(255,255,255,.75);margin-bottom:12px;}',
    '.tpj-row b{color:#fff;white-space:nowrap;font-size:15px;}',
    '.tpj-range{width:100%;accent-color:#54B772;margin:4px 0 18px;height:28px;}',
    '.tpj-month{border-top:1px solid rgba(255,255,255,.12);margin-top:8px;padding-top:20px;}',
    '.tpj-month span{display:block;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.6);margin-bottom:8px;}',
    '.tpj-month b{font-family:Fraunces,Georgia,serif;font-weight:400;font-size:44px;line-height:1.1;white-space:nowrap;}',
    '.tpj-month small{font-size:14px;color:rgba(255,255,255,.6);margin-left:6px;}',
    '.tpj-bar{display:flex;gap:3px;height:8px;border-radius:99px;overflow:hidden;margin:0 0 20px;}',
    '.tpj-pp{display:flex;justify-content:space-between;gap:18px;padding:14px 0;border-bottom:1px solid rgba(255,255,255,.1);}',
    '.tpj-pp:last-of-type{border-bottom:0;}',
    '.tpj-pp div:first-child b{display:block;font-size:15px;font-weight:700;margin-bottom:4px;}',
    '.tpj-pp div:first-child span{font-size:13px;color:rgba(255,255,255,.6);}',
    '.tpj-pp div:last-child{text-align:right;flex:none;}',
    '.tpj-pp div:last-child b{display:block;font-size:15px;white-space:nowrap;}',
    '.tpj-pp div:last-child span{font-size:13px;font-weight:800;color:#54B772;}',
    '.tpj-dnote{font-size:12px;line-height:1.6;color:rgba(255,255,255,.55);margin:16px 0 0;}',
    '.tpj-wa2{display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:20px;border-radius:999px;background:#fff;color:#231F20;font-size:14px;font-weight:800;text-decoration:none;}',
    '.tpj-wa2:hover{background:#E9F6EE;color:#231F20;}',
    /* Tarjeta lateral */
    '.tpj-card{background:#fff;border-radius:28px;box-shadow:0 24px 70px rgba(35,31,32,.14);padding:24px 26px 20px;display:flex;flex-direction:column;overflow:auto;}',
    '.tpj-cuota{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px;padding:12px 16px;border-radius:16px;background:#231F20;color:#fff;}',
    '.tpj-cuota span{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.65);}',
    '.tpj-cuota b{font-family:Fraunces,Georgia,serif;font-weight:400;font-size:22px;white-space:nowrap;}',
    '.tpj-cuota b small{font-family:"Nunito Sans",Arial,sans-serif;font-size:12px;color:rgba(255,255,255,.6);margin-left:3px;}',
    '.tpj-cuota:focus-visible{outline:2px solid #54B772;outline-offset:3px;}',
    '.tpj-card .tpj-acts{margin:0 0 16px;}',
    '.tpj-card .tpj-sec{margin-top:auto;}',
    '.tpj-res{all:unset;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 16px;padding:12px 14px;border-radius:14px;background:#EEF7F1;color:#2E6B45;font-size:13px;font-weight:700;}',
    '.tpj-res b{font-size:15px;white-space:nowrap;}',
    '.tpj-res:focus-visible{outline:2px solid #54B772;outline-offset:3px;}',
    '.tpj-plan{scroll-margin-top:80px;}',
    '.tpj-card .tpj-eb{color:var(--mut);margin-bottom:8px;}',
    '.tpj-cname{display:none;}',
    '.tpj-price{font-family:Fraunces,Georgia,serif;font-size:30px;margin:0 0 12px;}',
    '.tpj-price small{font-family:"Nunito Sans",Arial,sans-serif;font-size:14px;color:var(--mut);margin-left:6px;}',
    '.tpj-price.ago{font-family:"Nunito Sans",Arial,sans-serif;font-size:16px;font-weight:700;color:var(--mut);}',
    '.tpj-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--line);margin:0 0 20px;}',
    '.tpj-stat{padding:10px 10px 10px 0;border-bottom:1px solid var(--line);}',
    '.tpj-stat + .tpj-stat{padding-left:10px;border-left:1px solid var(--line);}',
    '.tpj-stat:nth-child(3n+1){padding-left:0;border-left:0;}',
    '.tpj-stat.w{grid-column:1 / -1;padding-left:0;border-left:0;}',
    '.tpj-stat span{display:flex;align-items:center;gap:6px;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin-bottom:5px;}',
    '.tpj-stat b{display:block;font-size:14.5px;font-weight:700;line-height:1.3;overflow-wrap:anywhere;}',
    '.tpj-stat.ok b{color:var(--g2);}',
    '.tpj-cta{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border-radius:999px;background:var(--g);color:#fff;font-size:15px;font-weight:800;text-decoration:none;transition:background .2s ease;}',
    '.tpj-cta:hover{background:var(--g2);color:#fff;}',
    '.tpj-sec{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;margin-top:10px;border-radius:999px;border:1.5px solid rgba(35,31,32,.18);color:var(--ink);font-size:14px;font-weight:800;text-decoration:none;}',
    '.tpj-sec:hover{border-color:var(--g);color:var(--g2);}',
    '.tpj-note{font-size:12px;line-height:1.6;color:var(--mut);margin:14px 0 0;}',
    /* Visor a pantalla completa */
    '.tpj-lb{position:fixed;inset:0;z-index:9900;background:#111;display:none;flex-direction:column;color:#fff;font-family:"Nunito Sans",Arial,sans-serif;}',
    '.tpj-lb.open{display:flex;}',
    '.tpj-lb-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;}',
    '.tpj-lb .tpj-tab{color:#fff;border-color:rgba(255,255,255,.2);}',
    '.tpj-lb .tpj-tab.on{background:#fff;color:#231F20;border-color:#fff;}',
    '.tpj-lb .tpj-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;}',
    '.tpj-x{all:unset;cursor:pointer;flex:none;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;}',
    '.tpj-stage{position:relative;flex:1;touch-action:pan-y;}',
    '.tpj-stage img,.tpj-stage video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}',
    '.tpj-arrow{all:unset;cursor:pointer;position:absolute;top:50%;transform:translateY(-50%);width:56px;height:80px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;filter:drop-shadow(0 1px 4px rgba(0,0,0,.8));z-index:1;}',
    '.tpj-arrow.prev{left:6px;}.tpj-arrow.next{right:6px;}',
    '.tpj-lb-cap{display:flex;justify-content:space-between;gap:12px;padding:12px 20px calc(16px + env(safe-area-inset-bottom,0px));font-size:13px;color:rgba(255,255,255,.8);}',
    '@media (max-width:1050px){',
    ' #tpj{padding:10px 12px 56px;}',
    ' .tpj-top{grid-template-columns:1fr;height:auto;max-height:none;min-height:0;gap:12px;}',
    ' .tpj-hero{height:46svh;min-height:300px;border-radius:22px;}',
    ' #tpj h1.ficha-heading{font-size:34px;}',
    ' .tpj-hero-in .tpj-hprice{display:none;}',
    ' .tpj-hero-in{flex-direction:column;align-items:flex-start;padding:0 18px 16px;gap:12px;}',
    ' .tpj-hbtns{justify-content:flex-start;flex-wrap:nowrap;}',
    ' .tpj-glass{min-height:44px;padding:0 16px;font-size:13px;}',
    ' .tpj-body{margin-top:22px;}',
    ' .tpj-card{border-radius:20px;padding:18px 16px 16px;overflow:visible;}',
    ' .tpj-card .tpj-eb{display:none;}',
    ' .tpj-stat b{font-size:13.5px;}',
    ' .tpj-quote{padding:26px 22px 28px;border-radius:20px;}',
    ' #tpj p.ficha-desc{font-size:18px;}',
    ' .tpj-gal-h{flex-direction:column;align-items:flex-start;}',
    ' .tpj-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;max-width:100%;}',
    ' .tpj-tab{flex:none;}',
    ' .tpj-mosaic{grid-template-columns:1fr 1fr;grid-template-rows:220px 130px;}',
    ' .tpj-cell:first-child{grid-column:1 / -1;grid-row:auto;}',
    ' .tpj-cell:nth-child(n+4){display:none;}',
    ' .tpj-duo{grid-template-columns:1fr;gap:18px;}',
    ' .tpj-dark{padding:24px 20px;border-radius:20px;}',
    ' .tpj-month b{font-size:38px;}',
    '}',
    '@media (min-width:700px) and (max-width:1050px){#tpj{max-width:760px;}}',
    '@media (prefers-reduced-motion:reduce){#tpj *,.tpj-lb *{transition:none !important;}}'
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
  function catsOf(items) { var c = []; items.forEach(function (x) { if (x.cat !== 'principal' && c.indexOf(x.cat) < 0) { c.push(x.cat); } }); return c; }
  function tabsHtml(cats) { return cats.length > 1 ? cats.map(function (c) { return '<button type="button" class="tpj-tab" data-c="' + esc(c) + '" aria-pressed="false">' + esc(LABEL[c] || c) + '</button>'; }).join('') : ''; }

  /* Visor a pantalla completa: flechas, deslizar, teclado, pestañas por categoría y Escape */
  function lightbox(items, name) {
    var lb = document.createElement('div'); lb.className = 'tpj-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Fotos de ' + name);
    lb.innerHTML = '<div class="tpj-lb-top"><div class="tpj-tabs">' + tabsHtml(catsOf(items)) + '</div><button type="button" class="tpj-x" aria-label="Cerrar fotos"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="tpj-stage"><button type="button" class="tpj-arrow prev" aria-label="Foto anterior">‹</button><button type="button" class="tpj-arrow next" aria-label="Foto siguiente">›</button></div><div class="tpj-lb-cap"></div>';
    document.body.appendChild(lb);
    var stage = $('.tpj-stage', lb), cap = $('.tpj-lb-cap', lb), idx = 0, last = null;
    function show(i) {
      idx = (i + items.length) % items.length; var it = items[idx];
      $$('img,video', stage).forEach(function (n) { n.remove(); });
      var el;
      if (it.video) { el = document.createElement('video'); el.src = it.video; el.muted = true; el.loop = true; el.controls = true; el.autoplay = !RM; el.playsInline = true; el.setAttribute('playsinline', ''); }
      else { el = document.createElement('img'); el.src = it.src; el.alt = it.alt || name; }
      stage.insertBefore(el, stage.firstChild);
      cap.innerHTML = '<span>' + esc(caption(it.alt)) + '</span><span>' + (idx + 1) + ' / ' + items.length + '</span>';
      $$('.tpj-tab', lb).forEach(function (t) { var on = t.dataset.c === it.cat; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var nx = items[(idx + 1) % items.length]; if (nx && nx.src) { var pre = new Image(); pre.src = nx.src; }
    }
    function open(i) { last = document.activeElement; lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; show(i || 0); $('.tpj-x', lb).focus(); }
    function close() { lb.classList.remove('open'); document.documentElement.style.overflow = ''; $$('video', stage).forEach(function (v) { try { v.pause(); } catch (e) {} }); if (last && last.focus) { last.focus(); } }
    $('.tpj-x', lb).addEventListener('click', close);
    $('.prev', lb).addEventListener('click', function () { show(idx - 1); });
    $('.next', lb).addEventListener('click', function () { show(idx + 1); });
    $('.tpj-tabs', lb).addEventListener('click', function (e) { var t = e.target.closest('.tpj-tab'); if (t) { for (var i = 0; i < items.length; i++) { if (items[i].cat === t.dataset.c) { show(i); return; } } } });
    if (items.length < 2) { $$('.tpj-arrow', lb).forEach(function (a) { a.style.display = 'none'; }); }
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) { return; }
      if (e.key === 'Escape') { close(); } else if (e.key === 'ArrowRight') { show(idx + 1); } else if (e.key === 'ArrowLeft') { show(idx - 1); }
    });
    var sx = null, sy = null;
    stage.addEventListener('touchstart', function (e) { if (e.target.closest('button')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (sx === null) { return; } var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) { return; } show(dx < 0 ? idx + 1 : idx - 1); }, { passive: true });
    return { open: open };
  }

  /* Mosaico de la galería: 1 foto grande y 4 pequeñas por categoría */
  function mosaic(root, items, lb) {
    var grid = $('.tpj-mosaic', root), tabs = $('.tpj-gal-h .tpj-tabs', root);
    var cats = catsOf(items).filter(function (c) { return c !== 'video'; });
    tabs.innerHTML = tabsHtml(cats);
    function render(cat) {
      var list = items.map(function (x, i) { return { x: x, i: i }; }).filter(function (o) { return !o.x.video && (cat ? o.x.cat === cat : true); });
      var shown = list.slice(0, 5), rest = list.length - shown.length;
      grid.innerHTML = shown.map(function (o, k) {
        return '<button type="button" class="tpj-cell' + (o.x.cat === 'planos' ? ' fit' : '') + '" data-i="' + o.i + '" aria-label="Ver foto: ' + esc(caption(o.x.alt) || 'foto ' + (o.i + 1)) + '"><img src="' + esc(o.x.src) + '" alt="' + esc(o.x.alt) + '" loading="lazy" decoding="async">' + (k === shown.length - 1 && rest > 0 ? '<span class="tpj-more">+' + rest + ' fotos</span>' : '') + '</button>';
      }).join('');
      $$('.tpj-tab', tabs).forEach(function (t) { var on = t.dataset.c === cat; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    }
    tabs.addEventListener('click', function (e) { var t = e.target.closest('.tpj-tab'); if (t) { render(t.dataset.c); } });
    grid.addEventListener('click', function (e) { var c = e.target.closest('.tpj-cell'); if (c) { lb.open(+c.dataset.i); } });
    render(cats.length > 1 ? cats[0] : null);
  }

  /* Cotizador: mismo cálculo que la ficha del mapa (cuota fija a 30 años) */
  function cotizador(root, price, msgBase) {
    var tipo = 'extranjero', pct = FIN.extranjero.downMin;
    var chips = $('.tpj-chips', root), range = $('.tpj-range', root);
    function pago(monto, tasa) { var r = tasa / 100 / 12, n = FIN.years * 12; return monto * r / (1 - Math.pow(1 + r, -n)); }
    function draw() {
      $$('.tpj-chip', chips).forEach(function (c) { var on = c.dataset.t === tipo; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var fin = $('.tpj-finblock', root);
      if (tipo === 'contado') {
        fin.style.display = 'none';
        $('.tpj-month', root).innerHTML = '<span>Precio de contado</span><b>' + usd(price) + '</b>';
        $('.tpj-cnote', root).textContent = 'Precio desde, referencial y sujeto a cambio de la promotora.';
      } else {
        fin.style.display = '';
        var f = FIN[tipo]; range.min = f.downMin; if (pct < f.downMin) { pct = f.downMin; } range.value = pct;
        var abono = price * pct / 100, financiar = price - abono;
        $('.tpj-abono', root).textContent = pct + '% · ' + usd(abono);
        $('.tpj-financiar', root).textContent = usd(financiar);
        $('.tpj-month', root).innerHTML = '<span>Cuota mensual estimada</span><b>' + usd(pago(financiar, f.rate)) + '</b><small>/mes</small>';
        $('.tpj-cnote', root).textContent = 'Estimado ilustrativo para ' + (tipo === 'extranjero' ? 'extranjero' : 'panameño') + ': ' + FIN.years + ' años, tasa ' + String(f.rate).replace('.', ',') + '%. La tasa real la cotiza el banco.';
      }
      $('.tpj-wa2', root).href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msgBase + (tipo === 'contado' ? ' Me interesa comprar de contado.' : ' Quiero una cotización real (' + (tipo === 'extranjero' ? 'extranjero' : 'nacional') + ', abono ' + pct + '%).'));
    }
    chips.addEventListener('click', function (e) { var c = e.target.closest('.tpj-chip'); if (c) { tipo = c.dataset.t; if (tipo !== 'contado') { pct = FIN[tipo].downMin; } draw(); } });
    range.addEventListener('input', function () { pct = +range.value; draw(); });
    draw();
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
    var stats = [['area', 'Área', area], ['bed', 'Recámaras', hab], ['bath', 'Baños', d.banos], ['pin', 'Zona', zona], ['calendar', 'Entrega', d.entrega], ['building', 'Promotora', d.promotora]].filter(function (s) { return s[2]; });
    var qiv = !ago && precio ? (precio >= 300000) : null;
    var waMsg = ago ? 'Hola TERO, vi que ' + name + ' está agotado. Quiero conocer proyectos similares.' : 'Hola TERO, quiero hablar con un asesor sobre ' + name + '.';
    var items = photos(id);
    var cover = items[0];
    var mapa = '/?proyecto=' + encodeURIComponent(id);
    var priceHtml = ago ? '' : (precio ? usd(precio) + (um2 ? '<small>· ' + usd(um2) + '/m²</small>' : '') : '');

    var cuota = 0;
    if (!ago && precio) { var r0 = FIN.extranjero.rate / 100 / 12, n0 = FIN.years * 12, f0 = precio * (1 - FIN.extranjero.downMin / 100); cuota = f0 * r0 / (1 - Math.pow(1 + r0, -n0)); }
    var CARD =
      '<aside class="tpj-card">' +
      '  <div class="tpj-eb">' + [cat, zona].filter(Boolean).map(esc).join('<i></i>') + '</div>' +
      (ago ? '  <div class="tpj-price ago">Agotado</div>' : (priceHtml ? '  <div class="tpj-price">' + priceHtml + '</div>' : '')) +
      (cuota ? '  <button type="button" class="tpj-cuota" data-go="calc"><span>Cuota estimada</span><b>' + usd(cuota) + '<small>/mes</small></b></button>' : '') +
      '  <div class="tpj-acts"><a class="tpj-cta" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(waMsg) + '" target="_blank" rel="noopener">' + (ago ? 'Ver proyectos similares' : 'Hablar con un asesor') + '</a></div>' +
      '  <div class="tpj-stats">' + stats.map(function (s) { return '<div class="tpj-stat"><span>' + ico(s[0]) + esc(s[1]) + '</span><b>' + esc(s[2]) + '</b></div>'; }).join('') +
      (qiv === null ? '' : '<div class="tpj-stat w' + (qiv ? ' ok' : '') + '"><span>' + ico('check') + 'Residencia (QIV)</span><b>' + (qiv ? 'Alcanza el mínimo' : 'Por debajo del mínimo') + '</b></div>') + '</div>' +
      (!ago && precio ? '  <button type="button" class="tpj-res" data-go="plan"><span>Separas con el 10% (plan ilustrativo)</span><b>' + usd(precio * 0.10) + '</b></button>' : '') +
      '  <a class="tpj-sec" href="' + mapa + '">' + ico('pin') + 'Ver en el mapa</a>' +
      (ago ? '' : '  <p class="tpj-note">Precio desde, referencial y sujeto a cambio de la promotora. Cuota: extranjero, 30% de abono, 30 años, 8,5%.</p>') +
      '</aside>';
    var st = document.createElement('style'); st.id = 'tpjCss'; st.textContent = css; document.head.appendChild(st);
    var w = document.createElement('div'); w.id = 'tpj';
    w.innerHTML =
      '<a class="tpj-back" href="' + mapa + '"><span aria-hidden="true">←</span> Ver en el mapa</a>' +
      '<div class="tpj-top"><section class="tpj-hero">' + (cover && cover.src ? '<img src="' + esc(cover.src) + '" alt="' + esc(cover.alt || name) + '" fetchpriority="high">' : '') +
      ' <div class="tpj-hero-in"><div>' +
      '  <div class="tpj-eb">' + (estado ? '<span class="tpj-tag' + (ago ? '' : ' ult') + '">' + esc(estado) + '</span>' : '') + [cat, zona].filter(Boolean).map(esc).join('<i></i>') + '</div>' +
      '  <div class="tpj-h1slot"></div>' +
      (priceHtml ? '  <div class="tpj-hprice">Desde ' + priceHtml + '</div>' : '') +
      ' </div><div class="tpj-hbtns">' +
      (items.length ? '  <button type="button" class="tpj-glass" data-lb="0"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>Ver ' + items.length + (items.length === 1 ? ' foto' : ' fotos') + '</button>' : '') +
      '  <a class="tpj-glass" href="' + mapa + '">' + ico('pin') + 'Ver en el mapa</a>' +
      ' </div></div>' +
      '</section>' + CARD + '</div>' +
      '<div class="tpj-body"><div class="tpj-main">' +
      (desc && txt(desc) ? '<section class="tpj-quote"><div class="tpj-q" aria-hidden="true">“</div><div class="tpj-k">Sobre el proyecto</div><div class="tpj-descslot"></div></section>' : '') +
      (items.length > 1 ? '<section class="tpj-gal"><div class="tpj-gal-h"><h2>Fotos</h2><div class="tpj-tabs" role="group" aria-label="Categorías de fotos"></div></div><div class="tpj-mosaic"></div></section>' : '') +
      (!ago && precio ? '<div class="tpj-duo">' +
        '<section class="tpj-dark tpj-calc"><div class="tpj-k">Cotizador</div><h3>Calcula tu cuota mensual</h3>' +
        '<div class="tpj-chips" role="group" aria-label="Tipo de compra"><button type="button" class="tpj-chip" data-t="extranjero">Extranjero</button><button type="button" class="tpj-chip" data-t="nacional">Nacional</button><button type="button" class="tpj-chip" data-t="contado">Contado</button></div>' +
        '<div class="tpj-finblock"><div class="tpj-row"><span>Abono inicial</span><b class="tpj-abono"></b></div><input class="tpj-range" type="range" min="10" max="80" step="5" aria-label="Porcentaje de abono inicial"><div class="tpj-row"><span>A financiar</span><b class="tpj-financiar"></b></div></div>' +
        '<div class="tpj-month"></div><a class="tpj-wa2" target="_blank" rel="noopener">Pedir cotización real</a><p class="tpj-dnote tpj-cnote"></p></section>' +
        '<section class="tpj-dark tpj-plan"><div class="tpj-k">Plan de pago</div><h3>' + esc(name) + '</h3>' +
        '<div class="tpj-bar">' + PLAN.map(function (x) { return '<i style="flex:' + x.pct + ';background:' + x.color + '"></i>'; }).join('') + '</div>' +
        PLAN.map(function (x) { return '<div class="tpj-pp"><div><b>' + esc(x.label) + '</b><span>' + esc(x.when) + '</span></div><div><b>' + usd(precio * x.pct / 100) + '</b><span>' + x.pct + '%</span></div></div>'; }).join('') +
        '<p class="tpj-dnote">Plan de pago ilustrativo. Cada promotora define sus términos exactos en el contrato de reserva.</p></section>' +
        '</div>' : '') +
      '</div></div>';
    ficha.parentNode.insertBefore(w, ficha);
    $('.tpj-h1slot', w).replaceWith(h1);
    if (desc && $('.tpj-descslot', w)) { $('.tpj-descslot', w).replaceWith(desc); }
    var lb = lightbox(items, name);
    $$('[data-lb]', w).forEach(function (b) { b.addEventListener('click', function () { lb.open(0); }); });
    if ($('.tpj-gal', w)) { mosaic($('.tpj-gal', w), items, lb); }
    $$('[data-go]', w).forEach(function (b) { b.addEventListener('click', function () { var c = $('.tpj-' + b.dataset.go, w); if (c) { c.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); } }); });
    if ($('.tpj-calc', w)) { cotizador($('.tpj-calc', w), precio, 'Hola TERO, vi ' + name + ' en la web.'); }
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
