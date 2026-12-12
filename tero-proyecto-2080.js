/*!
 * TERO Living · Página de proyecto «2080» (/proyectos/slug) 0.1.0 (12 dic 2026). EN PRUEBA, sin aprobar.
 * Solo se activa en modo 2080 (la pestaña vino del Mapa 2080: sessionStorage tero2080modo, o ?mapa=2080 / ?ficha=2080).
 * Sin el modo no hace nada y la página sigue con TeroProyecto 1 (tero-proyecto.js).
 * Capítulos: portada a pantalla completa con las fotos pasando solas (como al tocar la torre en el mapa) → cifras →
 * relato → galería deslizable → tu cuota y plan de pago → cierre con foto y contacto. Barra fija con «Agendar visita».
 * No borra nada de la plantilla: la oculta. Si algo falla, devuelve la plantilla y deja correr TeroProyecto 1.
 * Datos: plantilla del CMS + la lista oculta de Inicio (data-precio, data-estado, data-m2-min…), igual que TeroProyecto 1.
 * Cuota: mismos supuestos que la calculadora de Inicio (ZW_FIN): extranjero 7,5 % + FECI 1 % = 8,5 %, nacional 6,5 %, 30 años.
 */
(function () {
  'use strict';
  var Q = location.search, modo = /[?&](mapa|ficha)=2080\b/.test(Q);
  try { if (/[?&]mapa=0\b/.test(Q)) { sessionStorage.removeItem('tero2080modo'); } else if (modo) { sessionStorage.setItem('tero2080modo', '1'); } else { modo = sessionStorage.getItem('tero2080modo') === '1'; } } catch (e) {}
  if (!modo || !/\/proyectos\/[^\/?#]+/.test(location.pathname)) { return; }
  if (window.__tero2080p) { return; } window.__tero2080p = true;
  window.__teroProyecto = true; /* TeroProyecto 1 no corre */
  var root = document.documentElement; root.classList.add('p2080', 'p2080-espera');
  var st0 = document.createElement('style'); st0.textContent = 'html.p2080-espera body{opacity:0!important}html.p2080 .nav-bar,html.p2080 .page-wrap,html.p2080 .closing-cta,html.p2080 .zw-ig,html.p2080 body>a[href*="wa.me"],html.p2080 .tpj-lb:not(.p2l){display:none!important}html.p2080 body{background:#FBFAF8}';
  (document.head || root).appendChild(st0);
  var soltar = function () { root.classList.remove('p2080-espera'); };
  setTimeout(soltar, 2500);

  var WA = '50765584478';
  var LABEL = { video: 'Video', interior: 'Interiores', amenidad: 'Amenidades', amenidades: 'Amenidades', vista: 'Vistas', vistas: 'Vistas', exterior: 'Exterior', planos: 'Planos', renders: 'Renders' };
  var ORDER = ['video', 'interior', 'amenidad', 'vista', 'exterior', 'renders', 'planos'];
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var FIN = { years: 30, extranjero: { rate: 8.5, downMin: 30 }, nacional: { rate: 6.5, downMin: 10 } };
  var PLAN = [
    { label: 'Reserva', when: 'Al firmar la promesa de compraventa', pct: 10, color: '#54B772' },
    { label: 'Cuotas durante construcción', when: 'Mensuales, hasta la entrega', pct: 20, color: '#8FCBA3' },
    { label: 'Contra entrega', when: 'Financiado con el banco', pct: 70, color: '#5A5556' }
  ];
  var LOGO = 'https://cdn.prod.website-files.com/6ab477daa6aff4ac79007efc/6ac2d5861f1c3b89a4ad5b45_tero-isotipo-verde-marca%20(1).png';
  var CSS = "html.p2080 body{margin:0}\n#p2{--ink:#231F20;--mute:#6F7175;--soft:#A9ABAE;--g:#54B772;--gd:#2E6B45;--bg:#FBFAF8;color:var(--ink);background:var(--bg);font:16px/1.5 \"Nunito Sans\",system-ui,sans-serif;-webkit-font-smoothing:antialiased}\n#p2 *{box-sizing:border-box;min-width:0}\n#p2 a{color:inherit}\n#p2 .tp{position:fixed;z-index:30;left:0;right:0;top:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:calc(env(safe-area-inset-top) + 14px) 16px 14px;pointer-events:none;transition:background .4s ease,box-shadow .4s ease}\n#p2 .tp > *{pointer-events:auto}\n#p2 .tp.solido{background:rgba(251,250,248,.9);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 1px 0 rgba(35,31,32,.06)}\n#p2 .vo{justify-self:start;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;font:700 13px/1 \"Nunito Sans\",sans-serif;text-decoration:none;color:#fff;background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3);transition:color .3s ease,background .3s ease}\n#p2 .tp.solido .vo{color:var(--ink);background:#fff;box-shadow:0 0 0 1px rgba(35,31,32,.1)}\n#p2 .tp .lg{display:block;height:30px;width:auto}\n#p2 .tp .ag{justify-self:end;display:flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;font:800 13.5px/1 \"Nunito Sans\",sans-serif;text-decoration:none;background:var(--ink);color:#fff;opacity:0;visibility:hidden;transform:translateY(-4px);transition:opacity .35s ease,transform .35s ease,visibility 0s linear .35s}\n#p2 .tp.solido .ag{opacity:1;visibility:visible;transform:none;transition:opacity .35s ease,transform .35s ease}\n#p2 .hero{position:relative;height:100svh;min-height:540px;overflow:hidden;background:#151314;color:#fff}\n#p2 .hero .ph{position:absolute;inset:0;background:#151314 center/cover no-repeat;opacity:0;transform:scale(1.08);transition:opacity 1.4s ease,transform 9s cubic-bezier(.15,.6,.25,1)}\n#p2 .hero .ph.v{opacity:1;transform:scale(1)}\n#p2 .hero .sh{position:absolute;inset:0;background:linear-gradient(rgba(21,19,20,.45),rgba(21,19,20,0) 24%,rgba(21,19,20,0) 44%,rgba(21,19,20,.72) 82%,rgba(21,19,20,.9));pointer-events:none}\n#p2 .hero .tx{position:absolute;z-index:2;left:22px;right:22px;bottom:calc(env(safe-area-inset-bottom) + 26px);max-width:900px}\n#p2 .pt{display:flex;gap:6px;margin:0 0 20px}\n#p2 .pt i{flex:1;max-width:44px;height:2px;border-radius:2px;background:rgba(255,255,255,.28);overflow:hidden}\n#p2 .pt i b{display:block;height:100%;width:0;background:#fff}\n#p2 .pt i.v b{width:100%;transition:width 5s linear}\n#p2 .pt i.h b{width:100%}\n#p2 .ki{display:block;font:600 11px/1.3 \"Nunito Sans\",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.78)}\n#p2 h1.p2t{margin:14px 0 10px;font:italic 300 clamp(46px,12vw,124px)/.95 Fraunces,Georgia,serif;letter-spacing:-.025em;color:#fff;text-wrap:balance;max-width:12ch}\n#p2 .hero .li{margin:0 0 24px;font-size:15px;color:rgba(255,255,255,.82)}\n#p2 .acc{display:flex;gap:10px;max-width:460px}\n#p2 .acc a,#p2 .acc button{all:unset;cursor:pointer;flex:1;display:grid;place-items:center;min-height:54px;border-radius:999px;font:800 15px/1 \"Nunito Sans\",sans-serif;text-align:center;transition:transform .22s cubic-bezier(.2,.8,.2,1),background .2s ease}\n#p2 .acc a:active,#p2 .acc button:active{transform:scale(.96)}\n#p2 .acc .p{background:#fff;color:var(--ink)}\n#p2 .acc .w{color:#fff;background:rgba(255,255,255,.12);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}\n#p2 .baja{position:absolute;z-index:2;left:50%;bottom:calc(env(safe-area-inset-bottom) + 8px);width:44px;height:44px;margin-left:-22px;display:none;place-items:center;color:rgba(255,255,255,.75)}\n#p2 .sec{max-width:1120px;margin:0 auto;padding:88px 24px 0}\n#p2 .k{display:block;margin:0 0 22px;font:600 11px/1 \"Nunito Sans\",sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--mute)}\n#p2 .ci{display:grid;grid-template-columns:repeat(2,1fr);margin:0;border-top:1px solid rgba(35,31,32,.12)}\n#p2 .ci div{padding:22px 0 24px;border-bottom:1px solid rgba(35,31,32,.12)}\n#p2 .ci div:nth-child(even){padding-left:20px;border-left:1px solid rgba(35,31,32,.12)}\n#p2 .ci dt{font:600 10.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--mute);margin-bottom:12px}\n#p2 .ci dd{margin:0;font:300 clamp(28px,7vw,46px)/1.05 Fraunces,Georgia,serif;letter-spacing:-.015em}\n#p2 .re{margin:0;font:300 clamp(21px,4.6vw,30px)/1.5 Fraunces,Georgia,serif;color:#2E2A2B;max-width:34em}\n#p2 .re:first-letter{font-style:italic}\n#p2 .ga{padding:88px 0 0}\n#p2 .ga .gh{max-width:1120px;margin:0 auto;padding:0 24px;display:flex;align-items:baseline;justify-content:space-between;gap:16px}\n#p2 .ga .cats{display:flex;gap:18px;overflow-x:auto;scrollbar-width:none;padding:0 0 18px}\n#p2 .ga .cats::-webkit-scrollbar{display:none}\n#p2 .ga .cats button{all:unset;cursor:pointer;flex:none;min-height:36px;font:700 13.5px/36px \"Nunito Sans\",sans-serif;color:var(--soft);border-bottom:1.5px solid transparent;transition:color .2s ease,border-color .2s ease}\n#p2 .ga .cats button[aria-pressed=true]{color:var(--ink);border-color:var(--ink)}\n#p2 .ga .todas{all:unset;cursor:pointer;flex:none;font:700 13.5px/36px \"Nunito Sans\",sans-serif;color:var(--gd)}\n#p2 .tira{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:0 24px 4px;scroll-padding:0 24px}\n#p2 .tira::-webkit-scrollbar{display:none}\n#p2 .tira button{all:unset;cursor:zoom-in;flex:0 0 86vw;height:min(72svh,560px);scroll-snap-align:start;border-radius:22px;background:#E9E6E1 center/cover no-repeat;transition:transform .5s cubic-bezier(.2,.7,.2,1)}\n#p2 .tira button.fit{background-size:contain;background-color:#fff;box-shadow:inset 0 0 0 1px rgba(35,31,32,.08)}\n#p2 .num{margin:96px 0 0;background:#151314;color:#F4F2EE}\n#p2 .num .in{max-width:1120px;margin:0 auto;padding:80px 24px 84px;display:grid;gap:56px}\n#p2 .num .k{color:rgba(244,242,238,.6)}\n#p2 .seg{display:flex;padding:4px;border-radius:999px;background:rgba(255,255,255,.08);max-width:420px}\n#p2 .seg button{all:unset;cursor:pointer;flex:1;text-align:center;min-height:42px;border-radius:999px;font:700 14px/42px \"Nunito Sans\",sans-serif;color:rgba(244,242,238,.6);transition:background .25s ease,color .25s ease}\n#p2 .seg button[aria-pressed=true]{background:#F4F2EE;color:#151314}\n#p2 .me{margin:34px 0 6px;display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}\n#p2 .me b{font:italic 300 clamp(60px,15vw,104px)/.95 Fraunces,Georgia,serif;letter-spacing:-.03em;font-variant-numeric:lining-nums}\n#p2 .me span{font-size:15px;color:rgba(244,242,238,.6)}\n#p2 .fi{max-width:520px;margin-top:22px}\n#p2 .fr{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:14.5px;color:rgba(244,242,238,.6)}\n#p2 .fr b{color:#F4F2EE;font-weight:700;white-space:nowrap}\n#p2 input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:34px;margin:6px 0 10px;background:transparent;cursor:pointer}\n#p2 input[type=range]::-webkit-slider-runnable-track{height:2px;border-radius:2px;background:linear-gradient(90deg,#7FC495 var(--v,0%),rgba(255,255,255,.18) var(--v,0%))}\n#p2 input[type=range]::-moz-range-track{height:2px;background:rgba(255,255,255,.18)}\n#p2 input[type=range]::-moz-range-progress{height:2px;background:#7FC495}\n#p2 input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-12px;border-radius:50%;background:#F4F2EE;box-shadow:0 4px 14px rgba(0,0,0,.4)}\n#p2 input[type=range]::-moz-range-thumb{width:26px;height:26px;border:0;border-radius:50%;background:#F4F2EE}\n#p2 .no{margin:16px 0 0;font-size:12.5px;line-height:1.6;color:rgba(244,242,238,.45);max-width:56ch}\n#p2 .pl .ba{display:flex;gap:4px;height:4px;margin:0 0 8px;border-radius:4px;overflow:hidden}\n#p2 .pl ol{list-style:none;margin:0;padding:0}\n#p2 .pl li{display:grid;grid-template-columns:64px 1fr auto;align-items:baseline;gap:12px;padding:18px 0;border-bottom:1px solid rgba(255,255,255,.1)}\n#p2 .pl li:last-child{border-bottom:0}\n#p2 .pl li > b{font:300 28px/1 Fraunces,Georgia,serif}\n#p2 .pl li span{font-size:15px;font-weight:700}\n#p2 .pl li span small{display:block;margin-top:4px;font-size:13px;font-weight:400;color:rgba(244,242,238,.55)}\n#p2 .pl li em{font-style:normal;font-size:15px;font-weight:700;white-space:nowrap}\n#p2 .pl .solo{font:300 clamp(30px,7vw,44px)/1.1 Fraunces,Georgia,serif;margin:0 0 8px}\n#p2 .fin{position:relative;min-height:88svh;display:grid;align-items:end;color:#fff;background:#151314 center/cover no-repeat}\n#p2 .fin:before{content:\"\";position:absolute;inset:0;background:linear-gradient(rgba(21,19,20,.15),rgba(21,19,20,.78))}\n#p2 .fin .in{position:relative;max-width:1120px;width:100%;margin:0 auto;padding:0 24px calc(env(safe-area-inset-bottom) + 56px)}\n#p2 .fin h2{margin:0 0 26px;font:italic 300 clamp(42px,10vw,96px)/.98 Fraunces,Georgia,serif;letter-spacing:-.02em;max-width:11ch}\n#p2 .fin .mp{display:inline-flex;align-items:center;gap:8px;margin-top:22px;min-height:44px;font:700 14px/1 \"Nunito Sans\",sans-serif;color:rgba(255,255,255,.85);text-decoration:none}\n#p2 .fin .mp:hover{color:#fff}\n#p2 .rv{opacity:0;transform:translateY(22px);transition:opacity 1s ease,transform 1.1s cubic-bezier(.2,.7,.2,1)}\n#p2 .rv.in-v{opacity:1;transform:none}\n#p2 a:focus-visible,#p2 button:focus-visible,#p2 input:focus-visible{outline:2px solid var(--g);outline-offset:3px}\n@media(hover:hover){#p2 .acc .p:hover{background:#F3F1EC}#p2 .acc .w:hover{background:rgba(255,255,255,.22)}#p2 .tira button:hover{transform:scale(.985)}#p2 .tp .ag:hover{background:#000}#p2 .ga .cats button:hover{color:var(--ink)}}\n@media(min-width:900px){\n#p2 .tp{padding:22px 40px}\n#p2 .tp .lg{height:34px}\n#p2 .hero .tx{left:64px;right:64px;bottom:64px}\n#p2 .baja{display:grid}\n#p2 .sec{padding:130px 64px 0}\n#p2 .ci{grid-template-columns:repeat(4,1fr)}\n#p2 .ci div:nth-child(n){padding-left:28px;border-left:1px solid rgba(35,31,32,.12)}\n#p2 .ci div:first-child{padding-left:0;border-left:0}\n#p2 .ga{padding-top:130px}\n#p2 .ga .gh{padding:0 64px}\n#p2 .tira{padding:0 64px 4px;scroll-padding:0 64px;gap:18px}\n#p2 .tira button{flex-basis:min(62vw,980px);height:min(74vh,680px)}\n#p2 .num{margin-top:130px}\n#p2 .num .in{grid-template-columns:1.1fr 1fr;gap:96px;padding:120px 64px}\n#p2 .fin .in{padding:0 64px 88px}\n}\n@media(prefers-reduced-motion:reduce){#p2 *{transition:none!important;animation:none!important}#p2 .rv{opacity:1;transform:none}}\n\n.tpj-tabs{display:flex;flex-wrap:wrap;gap:8px;}\n.tpj-tab{all:unset;cursor:pointer;padding:10px 16px;border-radius:999px;border:1.5px solid rgba(35,31,32,.16);font-size:12.5px;font-weight:700;color:var(--ink);}\n.tpj-tab.on{background:#231F20;border-color:#231F20;color:#fff;}\n.tpj-lb{position:fixed;inset:0;z-index:9900;background:#111;display:none;flex-direction:column;color:#fff;font-family:\"Nunito Sans\",Arial,sans-serif;}\n.tpj-lb.open{display:flex;}\n.tpj-lb-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;}\n.tpj-lb .tpj-tab{color:#fff;border-color:rgba(255,255,255,.2);}\n.tpj-lb .tpj-tab.on{background:#fff;color:#231F20;border-color:#fff;}\n.tpj-lb .tpj-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;}\n.tpj-x{all:unset;cursor:pointer;flex:none;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;}\n.tpj-stage{position:relative;flex:1;touch-action:pan-y;}\n.tpj-stage img,.tpj-stage video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}\n.tpj-arrow{all:unset;cursor:pointer;position:absolute;top:50%;transform:translateY(-50%);width:56px;height:80px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;filter:drop-shadow(0 1px 4px rgba(0,0,0,.8));z-index:1;}\n.tpj-arrow.prev{left:6px;}.tpj-arrow.next{right:6px;}\n.tpj-lb-cap{display:flex;justify-content:space-between;gap:12px;padding:12px 20px calc(16px + env(safe-area-inset-bottom,0px));font-size:13px;color:rgba(255,255,255,.8);}";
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

  function usd2(n) { return usd(n); }
  function pago(monto, tasa) { var r = tasa / 100 / 12, n = FIN.years * 12; return monto * r / (1 - Math.pow(1 + r, -n)); }
  function lineaNum(n) { return String(n).replace('.', ','); }

  function build(d) {
    var id = slug(), h1 = $('.ficha-proyecto .ficha-heading'), desc = $('.ficha-proyecto .ficha-desc');
    if (!id || !h1) { throw new Error('sin plantilla'); }
    d = d || {};
    var name = d.name || txt(h1), zona = d.zona || txt($('.ficha-meta')), cat = d.categoria || txt($('.ficha-badges'));
    var estado = d.estado || '', ago = /agotado/i.test(estado);
    var precio = Number(d.precio || txt($('.ficha-price')).replace(/[^\d.]/g, '')) || 0;
    var m2a = Number(d['m2-min']) || 0, m2b = Number(d['m2-max']) || 0;
    var area = m2a ? (m2b && m2b !== m2a ? m2a + '–' + m2b : m2a) + ' m²' : '';
    var hab = String(d.habitaciones || txt($('.ficha-specs')) || '').replace(/\s*rec.*$/i, '');
    var ent = String(d.entrega || '').replace(/^entrega\s*/i, ''); ent = ent ? ent.charAt(0).toUpperCase() + ent.slice(1) : '';
    var inmediata = /inmediata/i.test(d.entrega || '');
    var ci = [['Área', area], ['Recámaras', hab], ['Baños', d.banos || ''], ['Entrega', ago ? 'Agotado' : ent]].filter(function (x) { return x[1]; });
    var items = photos(id), fotos = items.filter(function (x) { return x.src; });
    var hero = fotos.slice(0, 6), finFoto = fotos.length > 3 ? fotos[Math.min(fotos.length - 1, 3 + Math.floor(fotos.length / 3))] : fotos[fotos.length - 1];
    var waVisita = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(ago ? 'Hola TERO, vi que ' + name + ' está agotado. Quiero conocer proyectos similares.' : 'Hola TERO, quiero agendar una visita a ' + name + '.');
    var waAsesor = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hola TERO, quiero hablar con un asesor sobre ' + name + '.');
    var mapa = '/?mapa=2080';
    var calc = !ago && precio > 0, plan = calc && !inmediata;
    var cats = []; items.forEach(function (x) { if (x.src && x.cat !== 'principal' && cats.indexOf(x.cat) < 0) { cats.push(x.cat); } });
    var flecha = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;1,9..144,300&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&display=swap'; document.head.appendChild(f);
    var w = document.createElement('main'); w.id = 'p2';
    w.innerHTML =
      '<div class="tp"><a class="vo" href="' + mapa + '" aria-label="Volver al mapa">← Mapa</a><img class="lg" src="' + LOGO + '" alt="TERO Living"><a class="ag" href="' + waVisita + '" target="_blank" rel="noopener">' + (ago ? 'Ver similares' : 'Agendar visita') + '</a></div>' +
      '<section class="hero" aria-label="' + esc(name) + '"><div class="sh"></div><div class="tx">' +
        (hero.length > 1 ? '<div class="pt" aria-hidden="true">' + hero.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' : '') +
        '<span class="ki">' + esc([zona, cat].filter(Boolean).join(' · ')) + '</span><div class="h1slot"></div>' +
        '<p class="li">' + esc([ago ? 'Agotado' : (ent ? 'Entrega ' + ent.toLowerCase() : ''), d.promotora ? 'Desarrolla ' + d.promotora : ''].filter(Boolean).join(' · ')) + '</p>' +
        '<div class="acc"><a class="p" href="' + waVisita + '" target="_blank" rel="noopener">' + (ago ? 'Ver similares' : 'Agendar visita') + '</a>' + (fotos.length ? '<button type="button" class="w" data-lb="0">Ver ' + fotos.length + ' fotos</button>' : '') + '</div>' +
      '</div><a class="baja" href="#p2c" aria-label="Bajar">' + flecha + '</a></section>' +
      (ci.length ? '<section class="sec rv" id="p2c"><dl class="ci">' + ci.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl></section>' : '<span id="p2c"></span>') +
      (desc && txt(desc) ? '<section class="sec rv"><span class="k">El proyecto</span><p class="re">' + esc(txt(desc)) + '</p></section>' : '') +
      (fotos.length > 1 ? '<section class="ga rv"><div class="gh"><div class="cats" role="group" aria-label="Fotos por tipo">' + (cats.length > 1 ? cats.map(function (c, i) { return '<button type="button" data-c="' + esc(c) + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(LABEL[c] || c) + '</button>'; }).join('') : '<span class="k" style="margin:0">Fotos</span>') + '</div><button type="button" class="todas" data-lb="0">Ver todas</button></div><div class="tira"></div></section>' : '') +
      (calc ? '<section class="num"><div class="in"><div class="ca rv"><span class="k">Tu cuota</span><div class="seg" role="group" aria-label="Tipo de compra"><button type="button" data-t="extranjero">Extranjero</button><button type="button" data-t="nacional">Nacional</button><button type="button" data-t="contado">Contado</button></div>' +
        '<p class="me" aria-live="polite"></p><div class="fi"><div class="fr"><span>Abono inicial</span><b class="ab"></b></div><input type="range" min="10" max="80" step="5" aria-label="Porcentaje de abono inicial"><div class="fr"><span>A financiar</span><b class="af"></b></div></div><p class="no"></p></div>' +
        '<div class="pl rv"><span class="k">' + (plan ? 'Plan de pago' : 'Para separar') + '</span>' +
        (plan ? '<div class="ba">' + PLAN.map(function (x) { return '<i style="flex:' + x.pct + ';background:' + x.color + '"></i>'; }).join('') + '</div><ol>' + PLAN.map(function (x) { return '<li><b>' + x.pct + '%</b><span>' + esc(x.label) + '<small>' + esc(x.when) + '</small></span><em>' + usd(precio * x.pct / 100) + '</em></li>'; }).join('') + '</ol><p class="no">Ilustrativo. Cada promotora define sus términos exactos en el contrato de reserva.</p>'
          : '<p class="solo">Entrega inmediata</p><p class="no">Las condiciones de separación y pago las define la promotora. Un asesor te las confirma por WhatsApp.</p>') +
        '</div></div></section>' : '') +
      '<section class="fin"' + (finFoto ? ' style="background-image:url(&quot;' + esc(finFoto.src.replace(/["\\\n]/g, '')) + '&quot;)"' : '') + '><div class="in rv"><h2>' + (ago ? 'Te mostramos proyectos parecidos.' : 'Conócelo en persona.') + '</h2>' +
        '<div class="acc"><a class="p" href="' + waVisita + '" target="_blank" rel="noopener">' + (ago ? 'Ver similares' : 'Agendar visita') + '</a><a class="w" href="' + waAsesor + '" target="_blank" rel="noopener">Hablar con un asesor</a></div>' +
        '<a class="mp" href="' + mapa + '">← Volver al mapa</a>' + (calc ? '<p class="no" style="color:rgba(255,255,255,.55)">Precio desde ' + usd(precio) + ', referencial y sujeto a cambio de la promotora.</p>' : '') + '</div></section>';
    document.body.insertBefore(w, document.body.firstChild);
    var slot = $('.h1slot', w); var h = document.createElement('h1'); h.className = 'p2t'; h.textContent = name; slot.replaceWith(h);
    /* Botón de regreso: si vino del mapa en esta pestaña, vuelve atrás (la ciudad queda donde estaba) */
    $$('a[href="' + mapa + '"]', w).forEach(function (a) { a.addEventListener('click', function (e) { try { if (document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname === '/' && history.length > 1) { e.preventDefault(); history.back(); } } catch (z) {} }); });

    /* Portada: las fotos pasan solas, como al tocar la torre en el mapa */
    var box = $('.hero', w), k = 0, tH = 0;
    function paso() {
      var it = hero[k % hero.length]; if (!it) { return; }
      var capa = document.createElement('div'); capa.className = 'ph'; box.insertBefore(capa, box.firstChild);
      var im = new Image(); im.onload = function () { capa.style.backgroundImage = 'url("' + it.src.replace(/["\\\n]/g, '') + '")'; requestAnimationFrame(function () { requestAnimationFrame(function () { capa.classList.add('v'); soltar(); }); }); var viejas = $$('.ph', box).filter(function (c) { return c !== capa; }); setTimeout(function () { viejas.forEach(function (c) { c.remove(); }); }, 1500); }; im.onerror = soltar; im.src = it.src;
      var pts = $$('.pt i', box); pts.forEach(function (b, j) { b.className = j < k % hero.length ? 'h' : ''; }); if (pts[k % hero.length]) { var pk = pts[k % hero.length]; requestAnimationFrame(function () { pk.className = 'v'; }); }
      clearTimeout(tH); if (hero.length > 1 && !RM) { var sig = new Image(); sig.src = hero[(k + 1) % hero.length].src; tH = setTimeout(function () { k++; paso(); }, 5000); }
    }
    if (hero.length) { paso(); } else { soltar(); }
    box.addEventListener('click', function (e) { if (e.target.closest('a,button')) { return; } if (hero.length > 1) { k++; paso(); } });

    /* Galería deslizable por tipo; tocar abre el visor a pantalla completa */
    var lb = lightbox(items.filter(function (x) { return x.src || x.video; }), name); var lbEl = $$('.tpj-lb').pop(); if (lbEl) { lbEl.classList.add('p2l'); }
    var orden = items.filter(function (x) { return x.src || x.video; });
    var tira = $('.tira', w);
    function pintaTira(c) {
      if (!tira) { return; }
      tira.innerHTML = orden.map(function (x, i) { return { x: x, i: i }; }).filter(function (o) { return o.x.src && (!c || o.x.cat === c); }).map(function (o) { return '<button type="button" class="' + (o.x.cat === 'planos' ? 'fit' : '') + '" data-i="' + o.i + '" aria-label="Ver foto: ' + esc(caption(o.x.alt) || 'foto ' + (o.i + 1)) + '" style="background-image:url(&quot;' + esc(o.x.src.replace(/["\\\n]/g, '')) + '&quot;)"></button>'; }).join('');
      tira.scrollLeft = 0;
      $$('.cats button', w).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === c ? 'true' : 'false'); });
    }
    pintaTira(cats.length > 1 ? cats[0] : null);
    if ($('.cats', w)) { $('.cats', w).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { pintaTira(b.dataset.c); } }); }
    if (tira) { tira.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { lb.open(+b.dataset.i); } }); }
    $$('[data-lb]', w).forEach(function (b) { b.addEventListener('click', function () { lb.open(0); }); });

    /* Tu cuota */
    if (calc) {
      var ca = $('.ca', w), rg = $('input', ca), fi = $('.fi', ca), tipo = 'extranjero', pct = FIN.extranjero.downMin;
      var pinta = function () {
        $$('.seg button', ca).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === tipo ? 'true' : 'false'); });
        if (tipo === 'contado') { fi.style.display = 'none'; $('.me', ca).innerHTML = '<b>' + usd(precio) + '</b><span>precio desde</span>'; $('.no', ca).textContent = 'Precio desde, referencial y sujeto a cambio de la promotora.'; return; }
        fi.style.display = ''; var fz = FIN[tipo]; rg.min = fz.downMin; if (pct < fz.downMin) { pct = fz.downMin; } rg.value = pct; rg.style.setProperty('--v', ((pct - rg.min) / (rg.max - rg.min) * 100) + '%');
        var ab = precio * pct / 100;
        $('.me', ca).innerHTML = '<b>' + usd(pago(precio - ab, fz.rate)) + '</b><span>al mes, estimado</span>';
        $('.ab', ca).textContent = pct + '% · ' + usd(ab); $('.af', ca).textContent = usd(precio - ab);
        $('.no', ca).textContent = 'Desde ' + usd(precio) + ', precio referencial de la promotora. ' + FIN.years + ' años al ' + lineaNum(fz.rate) + '% (' + (tipo === 'extranjero' ? 'extranjero' : 'panameño') + '). Estimado ilustrativo: la tasa real la da el banco.';
      };
      $('.seg', ca).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) { return; } tipo = b.dataset.t; if (tipo !== 'contado') { pct = FIN[tipo].downMin; } pinta(); });
      rg.addEventListener('input', function () { pct = +rg.value; pinta(); });
      pinta();
    }

    /* Encabezado sólido al pasar la portada; capítulos que aparecen al llegar */
    var tp = $('.tp', w), onS = function () { tp.classList.toggle('solido', scrollY > innerHeight * 0.8); };
    addEventListener('scroll', onS, { passive: true }); onS();
    if ('IntersectionObserver' in window && !RM) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in-v'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' }); $$('.rv', w).forEach(function (el) { io.observe(el); }); }
    else { $$('.rv', w).forEach(function (el) { el.classList.add('in-v'); }); }
  }

  function start() {
    var id = slug();
    readHomeData(id).then(function (d) {
      try { build(d); } catch (e) {
        try { console.info('[TeroProyecto2080] ' + e.message); } catch (z) {}
        root.classList.remove('p2080'); window.__teroProyecto = false; soltar();
        var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@8013801c6f93945008d50709b6bb979910972d9a/tero-proyecto.js'; document.body.appendChild(s);
      }
    });
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
