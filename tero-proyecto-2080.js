/*!
 * TERO Living · Página de proyecto «2080» (/proyectos/slug) 0.3.0 (12 dic 2026). EN PRUEBA, sin aprobar.
 * Solo se activa en modo 2080 (la pestaña vino del Mapa 2080: sessionStorage tero2080modo, o ?mapa=2080 / ?ficha=2080).
 * Sin el modo no hace nada y la página sigue con TeroProyecto 1 (tero-proyecto.js).
 * Capítulos: portada con la torre en 3D girando y sus pisos encendiéndose → cifras y relato → una foto a pantalla completa
 * por capítulo (la vista, adentro, amenidades…) → tu cuota y plan de pago → cierre. Barra fija con «Hablar con un asesor» y «Agendar visita».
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
  var CSS = "html.p2080 body{margin:0}\n#p2{--ink:#231F20;--mute:#6F7175;--soft:#A9ABAE;--g:#54B772;--gd:#2E6B45;--bg:#F3F1EC;--card:#FBFAF8;--line:rgba(35,31,32,.12);color:var(--ink);background:var(--bg);font:16px/1.5 \"Nunito Sans\",system-ui,sans-serif;-webkit-font-smoothing:antialiased}\n#p2.noche{--ink:#F4F2EE;--mute:rgba(244,242,238,.62);--soft:rgba(244,242,238,.42);--bg:#1E1A1B;--card:#262123;--line:rgba(255,255,255,.1)}\n#p2 *{box-sizing:border-box;min-width:0}\n#p2 a{color:inherit}\n#p2 .tp{position:fixed;z-index:30;left:0;right:0;top:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:calc(env(safe-area-inset-top) + 14px) 16px 14px;pointer-events:none;transition:background .4s ease,box-shadow .4s ease}\n#p2 .tp > *{pointer-events:auto}\n#p2 .tp.solido{background:color-mix(in srgb,var(--bg) 90%,transparent);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 1px 0 var(--line)}\n#p2 .vo{justify-self:start;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;font:700 13px/1 \"Nunito Sans\",sans-serif;text-decoration:none;color:var(--ink);background:color-mix(in srgb,var(--card) 86%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 0 0 1px var(--line),0 6px 18px rgba(35,31,32,.08)}\n#p2 .tp .lg{display:block;height:30px;width:auto}\n#p2 .hero{position:relative;height:100svh;min-height:560px;overflow:hidden;background:var(--bg)}\n#p2 .hero .ph{position:absolute;inset:-30px;background:var(--bg) center/cover no-repeat;filter:blur(26px) saturate(.9);opacity:.35;transition:opacity 1.4s ease}\n#p2 .hero .tr{position:absolute;inset:0;opacity:0;transform:scale(1.04);transition:opacity 1.6s ease,transform 2.6s cubic-bezier(.2,.7,.2,1)}\n#p2 .hero.lista .tr{opacity:1;transform:none}\n#p2 .hero.lista .ph{opacity:0}\n#p2 .hero.sin3d .ph{filter:none;inset:0;opacity:1}\n#p2 .hero.sin3d .sh{background:linear-gradient(rgba(21,19,20,.35),rgba(21,19,20,0) 30%,rgba(21,19,20,.75))}\n#p2 .hero.sin3d .tx{color:#fff}#p2 .hero.sin3d .ki,#p2 .hero.sin3d .li,#p2 .hero.sin3d .baja{color:rgba(255,255,255,.85)}\n#p2 .hero .sh{position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(0,0,0,0) 52%,var(--bg) 96%)}\n#p2 .hero .tx{position:absolute;z-index:2;left:22px;right:22px;bottom:calc(env(safe-area-inset-bottom) + 22px);max-width:900px}\n#p2 .ki{display:block;font:600 11px/1.3 \"Nunito Sans\",sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--mute);opacity:0;transform:translateY(10px);transition:opacity .9s ease .3s,transform 1s cubic-bezier(.2,.7,.2,1) .3s}\n#p2 h1.p2t{margin:14px 0 10px;font:italic 300 clamp(48px,13vw,132px)/.94 Fraunces,Georgia,serif;letter-spacing:-.03em;text-wrap:balance;max-width:11ch;opacity:0;transform:translateY(18px);transition:opacity 1.1s ease .45s,transform 1.2s cubic-bezier(.2,.7,.2,1) .45s}\n#p2 .hero .li{margin:0;font-size:15px;color:var(--mute);opacity:0;transition:opacity 1s ease .7s}\n#p2 .hero .baja{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;margin-top:18px;min-height:44px;font:700 13.5px/1 \"Nunito Sans\",sans-serif;color:var(--ink);opacity:0;transition:opacity 1s ease .9s}\n#p2 .hero .baja svg{animation:p2b 1.8s ease-in-out infinite}@keyframes p2b{50%{transform:translateY(4px)}}\nhtml:not(.p2080-espera) #p2 .ki,html:not(.p2080-espera) #p2 h1.p2t,html:not(.p2080-espera) #p2 .hero .li,html:not(.p2080-espera) #p2 .hero .baja{opacity:1;transform:none}\n#p2 .sec{max-width:1120px;margin:0 auto;padding:40px 24px 96px}\n#p2 .k{display:block;margin:0 0 22px;font:600 11px/1 \"Nunito Sans\",sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--mute)}\n#p2 .ci{display:grid;grid-template-columns:repeat(2,1fr);margin:0 0 64px;border-top:1px solid var(--line)}\n#p2 .ci div{padding:22px 0 24px;border-bottom:1px solid var(--line)}\n#p2 .ci div:nth-child(even){padding-left:20px;border-left:1px solid var(--line)}\n#p2 .ci dt{font:600 10.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--mute);margin-bottom:12px}\n#p2 .ci dd{margin:0;font:300 clamp(28px,7vw,46px)/1.05 Fraunces,Georgia,serif;letter-spacing:-.015em}\n#p2 .re{margin:0;font:300 clamp(22px,4.8vw,34px)/1.45 Fraunces,Georgia,serif;max-width:30em}\n#p2 .re:first-letter{font-style:italic}\n#p2 .cap{position:relative;height:100svh;min-height:520px;overflow:hidden;cursor:zoom-in;color:#fff;background:#151314}\n#p2 .cap .cf{position:absolute;inset:0;background:#151314 center/cover no-repeat;transform:scale(1.08);transition:transform 2.2s cubic-bezier(.2,.7,.2,1)}\n#p2 .cap .cs{position:absolute;inset:0;background:linear-gradient(rgba(21,19,20,.1),rgba(21,19,20,0) 40%,rgba(21,19,20,.7));pointer-events:none}\n#p2 .cap .ct{position:absolute;left:22px;right:22px;bottom:calc(env(safe-area-inset-bottom) + 96px);max-width:720px}\n#p2 .cap .nn{display:block;font:600 11px/1 \"Nunito Sans\",sans-serif;letter-spacing:.2em;color:rgba(255,255,255,.7)}\n#p2 .cap h2{margin:12px 0 10px;font:italic 300 clamp(48px,12vw,120px)/.95 Fraunces,Georgia,serif;letter-spacing:-.025em}\n#p2 .cap p{margin:0 0 14px;font-size:15px;color:rgba(255,255,255,.82);max-width:46ch}\n#p2 .cap .vf{all:unset;cursor:pointer;display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;font:700 13.5px/1 \"Nunito Sans\",sans-serif;color:#fff;background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}\n#p2 .cap .ct.in-v ~ .cf,#p2 .cap:has(.ct.in-v) .cf{transform:none}\n#p2 .num{background:#151314;color:#F4F2EE}\n#p2 .num .in{max-width:1120px;margin:0 auto;padding:88px 24px 120px;display:grid;gap:56px}\n#p2 .num .k{color:rgba(244,242,238,.6)}\n#p2 .seg{display:flex;padding:4px;border-radius:999px;background:rgba(255,255,255,.08);max-width:420px}\n#p2 .seg button{all:unset;cursor:pointer;flex:1;text-align:center;min-height:42px;border-radius:999px;font:700 14px/42px \"Nunito Sans\",sans-serif;color:rgba(244,242,238,.6);transition:background .25s ease,color .25s ease}\n#p2 .seg button[aria-pressed=true]{background:#F4F2EE;color:#151314}\n#p2 .me{margin:34px 0 6px;display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}\n#p2 .me b{font:italic 300 clamp(60px,15vw,104px)/.95 Fraunces,Georgia,serif;letter-spacing:-.03em;font-variant-numeric:lining-nums}\n#p2 .me span{font-size:15px;color:rgba(244,242,238,.6)}\n#p2 .fi{max-width:520px;margin-top:22px}\n#p2 .fr{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:14.5px;color:rgba(244,242,238,.6)}\n#p2 .fr b{color:#F4F2EE;font-weight:700;white-space:nowrap}\n#p2 input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:34px;margin:6px 0 10px;background:transparent;cursor:pointer}\n#p2 input[type=range]::-webkit-slider-runnable-track{height:2px;border-radius:2px;background:linear-gradient(90deg,#7FC495 var(--v,0%),rgba(255,255,255,.18) var(--v,0%))}\n#p2 input[type=range]::-moz-range-track{height:2px;background:rgba(255,255,255,.18)}\n#p2 input[type=range]::-moz-range-progress{height:2px;background:#7FC495}\n#p2 input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-12px;border-radius:50%;background:#F4F2EE;box-shadow:0 4px 14px rgba(0,0,0,.4)}\n#p2 input[type=range]::-moz-range-thumb{width:26px;height:26px;border:0;border-radius:50%;background:#F4F2EE}\n#p2 .no{margin:16px 0 0;font-size:12.5px;line-height:1.6;color:rgba(244,242,238,.45);max-width:56ch}\n#p2 .pl .ba{display:flex;gap:4px;height:4px;margin:0 0 8px;border-radius:4px;overflow:hidden}\n#p2 .pl ol{list-style:none;margin:0;padding:0}\n#p2 .pl li{display:grid;grid-template-columns:64px 1fr auto;align-items:baseline;gap:12px;padding:18px 0;border-bottom:1px solid rgba(255,255,255,.1)}\n#p2 .pl li:last-child{border-bottom:0}\n#p2 .pl li > b{font:300 28px/1 Fraunces,Georgia,serif}\n#p2 .pl li span{font-size:15px;font-weight:700}\n#p2 .pl li span small{display:block;margin-top:4px;font-size:13px;font-weight:400;color:rgba(244,242,238,.55)}\n#p2 .pl li em{font-style:normal;font-size:15px;font-weight:700;white-space:nowrap}\n#p2 .pl .solo{font:300 clamp(30px,7vw,44px)/1.1 Fraunces,Georgia,serif;margin:0 0 8px}\n#p2 .fin{position:relative;min-height:92svh;display:grid;align-items:end;color:#fff;background:#151314 center/cover no-repeat}\n#p2 .fin:before{content:\"\";position:absolute;inset:0;background:linear-gradient(rgba(21,19,20,.15),rgba(21,19,20,.8))}\n#p2 .fin .in{position:relative;max-width:1120px;width:100%;margin:0 auto;padding:0 24px calc(env(safe-area-inset-bottom) + 120px)}\n#p2 .fin h2{margin:0 0 14px;font:italic 300 clamp(44px,10.5vw,100px)/.97 Fraunces,Georgia,serif;letter-spacing:-.02em;max-width:11ch}\n#p2 .fin .sub{margin:0 0 10px;font-size:16px;color:rgba(255,255,255,.82);max-width:40ch}\n#p2 .fin .mp{display:inline-flex;align-items:center;gap:8px;min-height:44px;font:700 14px/1 \"Nunito Sans\",sans-serif;color:rgba(255,255,255,.85);text-decoration:none}\n#p2 .fin .no2{margin:8px 0 0;font-size:12.5px;color:rgba(255,255,255,.55)}\n#p2 .bar{position:fixed;z-index:31;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);display:flex;gap:8px;padding:8px;border-radius:999px;background:color-mix(in srgb,var(--card) 88%,transparent);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 0 0 1px var(--line),0 14px 40px rgba(20,18,19,.18);transform:translateY(140%);transition:transform .55s cubic-bezier(.2,.8,.2,1)}\n#p2 .bar.on{transform:none}\n#p2 .bar a{flex:1;display:grid;place-items:center;min-height:50px;border-radius:999px;font:800 14.5px/1 \"Nunito Sans\",sans-serif;text-decoration:none;text-align:center;transition:transform .22s cubic-bezier(.2,.8,.2,1),background .2s ease}\n#p2 .bar a:active{transform:scale(.96)}\n#p2 .bar .p{background:var(--ink);color:var(--bg)}\n#p2 .bar .w{color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}\n#p2 .rv{opacity:0;transform:translateY(22px);transition:opacity 1s ease,transform 1.1s cubic-bezier(.2,.7,.2,1)}\n#p2 .rv.in-v{opacity:1;transform:none}\n#p2 a:focus-visible,#p2 button:focus-visible,#p2 input:focus-visible{outline:2px solid var(--g);outline-offset:3px}\n#p2 .maplibregl-canvas{outline:none}\n@media(hover:hover){#p2 .bar .p:hover{opacity:.9}#p2 .cap .vf:hover{background:rgba(255,255,255,.24)}#p2 .cap:hover .cf{transform:scale(1.02)}}\n@media(min-width:900px){\n#p2 .tp{padding:22px 40px}\n#p2 .tp .lg{height:34px}\n#p2 .hero .tx{left:64px;right:auto;bottom:auto;top:50%;transform:translateY(-42%);max-width:44vw}\n#p2 .hero .sh{background:linear-gradient(90deg,var(--bg) 0%,color-mix(in srgb,var(--bg) 70%,transparent) 28%,transparent 52%)}\n#p2 .sec{padding:72px 64px 140px}\n#p2 .ci{grid-template-columns:repeat(4,1fr)}\n#p2 .ci div:nth-child(n){padding-left:28px;border-left:1px solid var(--line)}\n#p2 .ci div:first-child{padding-left:0;border-left:0}\n#p2 .cap .ct{left:64px;bottom:120px}\n#p2 .num .in{grid-template-columns:1.1fr 1fr;gap:96px;padding:120px 64px 140px}\n#p2 .fin .in{padding:0 64px 150px}\n#p2 .bar{left:auto;right:28px;bottom:28px;width:440px}\n}\n@media(prefers-reduced-motion:reduce){#p2 *{transition:none!important;animation:none!important}#p2 .rv{opacity:1;transform:none}}\n\n.tpj-tabs{display:flex;flex-wrap:wrap;gap:8px;}\n.tpj-tab{all:unset;cursor:pointer;padding:10px 16px;border-radius:999px;border:1.5px solid rgba(35,31,32,.16);font-size:12.5px;font-weight:700;color:var(--ink);}\n.tpj-tab.on{background:#231F20;border-color:#231F20;color:#fff;}\n.tpj-lb{position:fixed;inset:0;z-index:9900;background:#111;display:none;flex-direction:column;color:#fff;font-family:\"Nunito Sans\",Arial,sans-serif;}\n.tpj-lb.open{display:flex;}\n.tpj-lb-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;}\n.tpj-lb .tpj-tab{color:#fff;border-color:rgba(255,255,255,.2);}\n.tpj-lb .tpj-tab.on{background:#fff;color:#231F20;border-color:#fff;}\n.tpj-lb .tpj-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;}\n.tpj-x{all:unset;cursor:pointer;flex:none;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;}\n.tpj-stage{position:relative;flex:1;touch-action:pan-y;}\n.tpj-stage img,.tpj-stage video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;}\n.tpj-arrow{all:unset;cursor:pointer;position:absolute;top:50%;transform:translateY(-50%);width:56px;height:80px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:700;filter:drop-shadow(0 1px 4px rgba(0,0,0,.8));z-index:1;}\n.tpj-arrow.prev{left:6px;}.tpj-arrow.next{right:6px;}\n.tpj-lb-cap{display:flex;justify-content:space-between;gap:12px;padding:12px 20px calc(16px + env(safe-area-inset-bottom,0px));font-size:13px;color:rgba(255,255,255,.8);}\n/* 0.3: entrada con foto completa en círculo */\n#p2 .hero.sin3d{background:#151314}#p2 .hero.sin3d .ph{transform:scale(1.1);transition:transform 9s cubic-bezier(.15,.6,.25,1)}#p2 .hero.sin3d.abre .ph{transform:none}\nhtml:not(.p2080-espera) #p2 .hero{clip-path:circle(0 at var(--ex,50%) var(--ey,85%))}html:not(.p2080-espera) #p2 .hero.abre{clip-path:circle(150% at var(--ex,50%) var(--ey,85%));transition:clip-path 1.2s cubic-bezier(.7,0,.2,1)}\n#p2 .hero.sin3d .baja{color:#fff}\n@media(min-width:900px){#p2 .hero.sin3d .tx{top:auto;bottom:72px;transform:none;max-width:60vw}}\n@media(prefers-reduced-motion:reduce){#p2 .hero{clip-path:none!important}}\n";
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

  /* 0.2.0 (TJ, 12 dic 2026): «la protagonista es la torre». Portada = la torre en 3D girando despacio con sus pisos encendiéndose
     (inspirado en los videos de referencia de TJ: vuelo al edificio, pisos que se iluminan, capítulos a pantalla completa, poca interfaz).
     Después: cifras y relato → capítulos de fotos a pantalla completa (la vista, adentro, amenidades…) → tu cuota y plan → cierre.
     Barra fija abajo con «Hablar con un asesor» y «Agendar visita». Datos 3D: data/proyectos.json y data/bld9.json del mapa. */
  var DATA = 'https://cdn.jsdelivr.net/gh/stem-beep/teroliving-mapa@da221654c935300222ddb6c2807984db55b9dc94/data/';
  var CAP = { vista: 'La vista', interior: 'Adentro', amenidad: 'Amenidades', exterior: 'Por fuera', renders: 'El proyecto', planos: 'Planos' };
  var NOCHE = false; try { NOCHE = localStorage.getItem('tm3dTema') === 'noche'; } catch (e) {}
  function cargaLib() {
    if (window.maplibregl) { return Promise.resolve(window.maplibregl); }
    return new Promise(function (ok, no) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css'; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js'; s.onload = function () { ok(window.maplibregl); }; s.onerror = no; document.head.appendChild(s);
    });
  }
  function inRing(p, r) { var s = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) { s = !s; } } return s; }
  function decode(b, ll, radio) {
    var out = [], kx = 111320 * Math.cos(ll[1] * Math.PI / 180), ky = 110570;
    b.b.forEach(function (r) { var x = r[1], y = r[2], ring = [[b.x0 + x / b.q, b.y0 + y / b.q]];
      var dx = (ring[0][0] - ll[0]) * kx, dy = (ring[0][1] - ll[1]) * ky; if (dx * dx + dy * dy > radio * radio) { return; }
      for (var j = 3; j < r.length; j += 2) { x += r[j]; y += r[j + 1]; ring.push([b.x0 + x / b.q, b.y0 + y / b.q]); }
      ring.push(ring[0]); out.push({ type: 'Feature', properties: { h: r[0] }, geometry: { type: 'Polygon', coordinates: [ring] } }); });
    return out;
  }
  /* Escena de la torre: sin calles ni etiquetas, solo la torre, sus vecinos y la luz de los pisos. No captura gestos: la página se desplaza normal. */
  function torre3D(caja, id) {
    return Promise.all([cargaLib(), fetch(DATA + 'proyectos.json').then(function (r) { return r.json(); }), fetch(DATA + 'bld9.json').then(function (r) { return r.json(); })]).then(function (a) {
      var gl = a[0], u = a[1].ubicaciones[id]; if (!u || !u.ll) { throw new Error('sin ubicación'); }
      var ll = u.ll, vec = decode(a[2], ll, 900), ring = null;
      for (var i = 0; i < vec.length; i++) { if (vec[i].properties.h > 15 && inRing(ll, vec[i].geometry.coordinates[0])) { ring = vec[i].geometry.coordinates[0]; vec.splice(i, 1); break; } }
      var kx = 1 / (111320 * Math.cos(ll[1] * Math.PI / 180)), ky = 1 / 110570;
      if (!ring) { var dx = 16 * kx, dy = 16 * ky; ring = [[ll[0] - dx, ll[1] - dy], [ll[0] + dx, ll[1] - dy], [ll[0] + dx, ll[1] + dy], [ll[0] - dx, ll[1] + dy], [ll[0] - dx, ll[1] - dy]]; }
      var H = Math.round(u.alto || (u.pisos ? u.pisos * 3.25 : 90)), n = Math.max(4, Math.min(95, Math.round(u.pisos || H / 3.25))), fh = H / n;
      var cx = 0, cy = 0, n0 = ring.length - 1; for (var k = 0; k < n0; k++) { cx += ring[k][0]; cy += ring[k][1]; } cx /= n0; cy /= n0;
      var an = ring.map(function (q) { return [cx + (q[0] - cx) * 1.015, cy + (q[1] - cy) * 1.015]; }), pisos = [];
      for (var p = 1; p < n; p++) { pisos.push({ type: 'Feature', properties: { i: p, b: p * fh - fh * 0.07, h: p * fh + fh * 0.07 }, geometry: { type: 'Polygon', coordinates: [an] } }); }
      var C = NOCHE ? { bg: '#1E1A1B', v: '#3A3537', t: '#3FA463', l: '#FFE3A3' } : { bg: '#F3F1EC', v: '#E4E1DB', t: '#54B772', l: '#F4FFF6' };
      var map = new gl.Map({ container: caja, interactive: false, attributionControl: false, fadeDuration: 0, center: [cx, cy], zoom: 16, pitch: 62, bearing: 20,
        style: { version: 8, sources: {}, layers: [{ id: 'fondo', type: 'background', paint: { 'background-color': C.bg } }] } });
      window.__p2map = map;
      var pc = function () { return innerWidth >= 900; }, rumbo = 20, vivo = true, t0 = 0;
      function cam(b) {
        /* Mismo cálculo de perspectiva que el mapa (distancia al centro = 1,5 × alto): la punta de la torre queda en «arriba» y la base en «abajo» */
        var W = caja.clientWidth, Hh = caja.clientHeight, P = pc(), th = 62 * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th), lat = cy * Math.PI / 180, ppm0 = 512 / (40075016.7 * Math.cos(lat));
        var arriba = P ? 100 : 80, abajo = P ? Hh - 130 : Hh * 0.6, f = 1.5 * Hh, oy = abajo - Hh / 2, A = (abajo - arriba) * (P ? 0.8 : 0.9);
        var g = -oy * f / (f * cs + oy * sn), T = A - oy, hp = (T * (g * sn + f) - f * g * cs) / (f * sn + T * cs);
        var z = Math.max(14.4, Math.min(18.2, Math.log2(Math.max(hp, 1) / (H * ppm0))));
        var dd = -g / (ppm0 * Math.pow(2, z)), br = b * Math.PI / 180;
        map.jumpTo({ center: [cx + dd * Math.sin(br) * kx, cy + dd * Math.cos(br) * ky], zoom: z, pitch: 62, bearing: b, padding: { left: P ? Math.round(W * 0.42) : 0, right: 0, top: 0, bottom: 0 } });
      }
      return new Promise(function (ok) {
        map.on('load', function () {
          map.addSource('v', { type: 'geojson', data: { type: 'FeatureCollection', features: vec } });
          map.addSource('t', { type: 'geojson', data: { type: 'Feature', properties: { h: H }, geometry: { type: 'Polygon', coordinates: [ring] } } });
          map.addSource('p', { type: 'geojson', data: { type: 'FeatureCollection', features: pisos } });
          map.addSource('c', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [cx, cy] } } });
          map.addLayer({ id: 'piso', type: 'circle', source: 'c', paint: { 'circle-color': C.t, 'circle-opacity': NOCHE ? 0.14 : 0.1, 'circle-blur': 1, 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 14, 30, 18, 420] } });
          map.addLayer({ id: 't', type: 'fill-extrusion', source: 't', paint: { 'fill-extrusion-color': C.t, 'fill-extrusion-height': H, 'fill-extrusion-opacity': 1, 'fill-extrusion-vertical-gradient': true } });
          map.addLayer({ id: 'p', type: 'fill-extrusion', source: 'p', filter: ['<', ['get', 'i'], 0], paint: { 'fill-extrusion-color': C.l, 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.92 } });
          map.addLayer({ id: 'v', type: 'fill-extrusion', source: 'v', paint: { 'fill-extrusion-color': C.v, 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.4 } });
          map.setLight({ anchor: 'map', position: [1.3, 210, 35], color: '#FFF8EE', intensity: 0.55 });
          cam(rumbo); ok(map);
          /* Pisos: se encienden de abajo hacia arriba y luego una franja de luz sube despacio, una y otra vez */
          var ini = performance.now() + 500;
          function cuadro(now) {
            if (!vivo) { return; }
            var k = Math.max(0, Math.min(1, (now - ini) / 2200)), e = 1 - Math.pow(1 - k, 2);
            if (k < 1) { map.setFilter('p', ['<', ['get', 'i'], Math.round(e * n) + 1]); }
            else { var ciclo = ((now - ini - 2200) % 7000) / 7000, f = Math.round(ciclo * (n + 8)); map.setFilter('p', ['any', ['<', ['get', 'i'], f - 6], ['>', ['get', 'i'], f]]); }
            if (!RM && !document.hidden) { if (!t0) { t0 = now; } rumbo += (now - t0) * 0.0045; t0 = now; cam(rumbo); }
            requestAnimationFrame(cuadro);
          }
          requestAnimationFrame(cuadro);
          addEventListener('resize', function () { cam(rumbo); });
          /* Fuera de la portada se pausa para no gastar batería */
          if ('IntersectionObserver' in window) { new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !vivo) { vivo = true; t0 = 0; requestAnimationFrame(cuadro); } else if (!v) { vivo = false; } }).observe(caja); }
        });
      });
    });
  }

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
    var portada = fotos[0], finFoto = fotos.length > 3 ? fotos[Math.min(fotos.length - 1, 3 + Math.floor(fotos.length / 3))] : fotos[fotos.length - 1];
    var waVisita = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(ago ? 'Hola TERO, vi que ' + name + ' está agotado. Quiero conocer proyectos similares.' : 'Hola TERO, quiero agendar una visita a ' + name + '.');
    var waAsesor = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hola TERO, quiero hablar con un asesor sobre ' + name + '.');
    var mapa = '/?mapa=2080';
    var calc = !ago && precio > 0, plan = calc && !inmediata;
    var orden = items.filter(function (x) { return x.src || x.video; });
    /* Capítulos: una foto a pantalla completa por tipo (la primera de cada uno), en el orden vista → adentro → amenidades → por fuera */
    var orc = ['vista', 'interior', 'amenidad', 'exterior', 'renders'], caps = [];
    orc.forEach(function (c) { var l = orden.filter(function (x) { return x.src && x.cat === c; }); if (l.length) { caps.push({ c: c, f: l[0], n: l.length, i: orden.indexOf(l[0]) }); } });
    if (!caps.length && fotos.length > 1) { caps.push({ c: 'renders', f: fotos[1], n: fotos.length, i: orden.indexOf(fotos[1]) }); }
    var url = function (u) { return esc(String(u).replace(/["\\\n]/g, '')); };

    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;1,9..144,300&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&display=swap'; document.head.appendChild(f);
    var w = document.createElement('main'); w.id = 'p2'; if (NOCHE) { w.className = 'noche'; }
    w.innerHTML =
      '<div class="tp"><a class="vo" href="' + mapa + '" aria-label="Volver al mapa">← Mapa</a><img class="lg" src="' + LOGO + '" alt="TERO Living"><span></span></div>' +
      '<section class="hero" aria-label="' + esc(name) + '"><div class="ph"' + (portada ? ' style="background-image:url(&quot;' + url(portada.src) + '&quot;)"' : '') + '></div><div class="tr" aria-hidden="true"></div><div class="sh"></div><div class="tx">' +
        '<span class="ki">' + esc([zona, cat].filter(Boolean).join(' · ')) + '</span><div class="h1slot"></div>' +
        '<p class="li">' + esc([ago ? 'Agotado' : (ent ? 'Entrega ' + ent.toLowerCase() : ''), d.promotora ? 'Desarrolla ' + d.promotora : ''].filter(Boolean).join(' · ')) + '</p>' +
        '<button type="button" class="baja">Descubre el proyecto<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '</div></section>' +
      '<section class="sec" id="p2c">' + (ci.length ? '<dl class="ci rv">' + ci.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
        (desc && txt(desc) ? '<p class="re rv">' + esc(txt(desc)) + '</p>' : '') + '</section>' +
      caps.map(function (x, k) { return '<section class="cap" data-i="' + x.i + '"><div class="cf" style="background-image:url(&quot;' + url(x.f.src) + '&quot;)"></div><div class="cs"></div><div class="ct rv"><span class="nn">' + String(k + 1).padStart(2, '0') + '</span><h2>' + esc(CAP[x.c] || LABEL[x.c] || x.c) + '</h2>' +
        (caption(x.f.alt) ? '<p>' + esc(caption(x.f.alt)) + '</p>' : '') + (x.n > 1 ? '<button type="button" class="vf" data-i="' + x.i + '">Ver ' + x.n + ' fotos</button>' : '') + '</div></section>'; }).join('') +
      (calc ? '<section class="num"><div class="in"><div class="ca rv"><span class="k">Tu cuota</span><div class="seg" role="group" aria-label="Tipo de compra"><button type="button" data-t="extranjero">Extranjero</button><button type="button" data-t="nacional">Nacional</button><button type="button" data-t="contado">Contado</button></div>' +
        '<p class="me" aria-live="polite"></p><div class="fi"><div class="fr"><span>Abono inicial</span><b class="ab"></b></div><input type="range" min="10" max="80" step="5" aria-label="Porcentaje de abono inicial"><div class="fr"><span>A financiar</span><b class="af"></b></div></div><p class="no"></p></div>' +
        '<div class="pl rv"><span class="k">' + (plan ? 'Plan de pago' : 'Para separar') + '</span>' +
        (plan ? '<div class="ba">' + PLAN.map(function (x) { return '<i style="flex:' + x.pct + ';background:' + x.color + '"></i>'; }).join('') + '</div><ol>' + PLAN.map(function (x) { return '<li><b>' + x.pct + '%</b><span>' + esc(x.label) + '<small>' + esc(x.when) + '</small></span><em>' + usd(precio * x.pct / 100) + '</em></li>'; }).join('') + '</ol><p class="no">Ilustrativo. Cada promotora define sus términos exactos en el contrato de reserva.</p>'
          : '<p class="solo">Entrega inmediata</p><p class="no">Las condiciones de separación y pago las define la promotora. Un asesor te las confirma por WhatsApp.</p>') +
        '</div></div></section>' : '') +
      '<section class="fin"' + (finFoto ? ' style="background-image:url(&quot;' + url(finFoto.src) + '&quot;)"' : '') + '><div class="in rv"><h2>' + (ago ? 'Te mostramos proyectos parecidos.' : 'Conócelo en persona.') + '</h2>' +
        '<p class="sub">Un asesor de TERO te acompaña por WhatsApp, en tu idioma y a tu hora.</p>' +
        '<a class="mp" href="' + mapa + '">← Volver al mapa</a>' + (calc ? '<p class="no2">Precio desde ' + usd(precio) + ', referencial y sujeto a cambio de la promotora.</p>' : '') + '</div></section>' +
      '<div class="bar"><a class="p" href="' + waAsesor + '" target="_blank" rel="noopener">' + (ago ? 'Ver similares' : 'Hablar con un asesor') + '</a><a class="w" href="' + waVisita + '" target="_blank" rel="noopener">' + (ago ? 'Escríbenos' : 'Agendar visita') + '</a></div>';
    if (ago) { $('.bar .p', w).href = waVisita; $('.bar .w', w).href = waAsesor; }
    document.body.insertBefore(w, document.body.firstChild);
    var slot = $('.h1slot', w); var h = document.createElement('h1'); h.className = 'p2t'; h.textContent = name; slot.replaceWith(h);
    $$('a[href="' + mapa + '"]', w).forEach(function (a) { a.addEventListener('click', function (e) { try { if (document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname === '/' && history.length > 1) { e.preventDefault(); history.back(); } } catch (z) {} }); });
    $('.baja', w).addEventListener('click', function () { var t = $('#p2c', w); if (t) { scrollTo({ top: t.getBoundingClientRect().top + scrollY - 40, behavior: RM ? 'auto' : 'smooth' }); } });

    /* Portada: la torre en 3D; mientras carga (o si el teléfono no tiene WebGL) se ve la foto principal, suave y desenfocada */
    var hero = $('.hero', w), tr = $('.tr', hero);
    if (portada) { var im0 = new Image(); im0.onload = soltar; im0.onerror = soltar; im0.src = portada.src; } else { soltar(); }
    /* Recorrido ordenado (TJ, 12 dic 2026): la página entra con la foto completa que se abre en círculo desde el botón «Ver proyecto completo» del mapa.
       La torre en 3D y los pisos viven solo en el mapa (no se repiten aquí). */
    hero.classList.add('sin3d');
    try { var en = JSON.parse(sessionStorage.getItem('tero2080ent') || 'null'); sessionStorage.removeItem('tero2080ent'); if (en) { hero.style.setProperty('--ex', Math.round(en.x * 100) + '%'); hero.style.setProperty('--ey', Math.round(en.y * 100) + '%'); } } catch (z) {}
    (function espera() { if (root.classList.contains('p2080-espera')) { setTimeout(espera, 60); return; } requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('abre'); }); }); })();

    var lb = lightbox(orden, name); var lbEl = $$('.tpj-lb').pop(); if (lbEl) { lbEl.classList.add('p2l'); }
    $$('.cap', w).forEach(function (s) { s.addEventListener('click', function (e) { if (e.target.closest('a')) { return; } lb.open(+s.dataset.i); }); });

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

    /* Encabezado sólido al pasar la portada; la barra de contacto aparece fuera de la portada; capítulos que aparecen al llegar */
    var tp = $('.tp', w), bar = $('.bar', w), onS = function () { var y = scrollY; tp.classList.toggle('solido', y > innerHeight * 0.85); bar.classList.toggle('on', y > innerHeight * 0.35); };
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
