/* TERO · Maqueta «Mapa 2080» 0.56.0 (12 dic 2026). Ciudad 3D propia (por defecto; ?ciudad=0 la apaga) (Costa del Este y Santa María: fachadas, vidrio, sombras, palmeras, faroles, noche con interiores encendidos). Solo se activa con ?mapa=2080 en Inicio; sin el parámetro no hace nada.
   Cubre la página con el mapa nuevo (cámara cerca, torres TERO verdes que brillan, selector de zonas). Sin aprobar. */
(function () {
  if (!/[?&]mapa=2080\b/.test(location.search)) { return; }
  /* Se puede cargar dos veces (cabecera para arrancar antes, pie como respaldo): solo corre la primera */
  if (window.__t2080) { return; } window.__t2080 = 1;
  var cs = document.currentScript, BASE = cs && cs.src ? cs.src.replace(/[^\/]*$/, '') : '';
  var CSS = "\n#t2080{color-scheme:light;--ink:#231F20;--mute:#6F7175;--soft:#A9ABAE;--g:#54B772;--gd:#2E6B45}\n#t2080 *{box-sizing:border-box;min-width:0}\nhtml.t2080,html.t2080 body{margin:0;height:100%;overflow:hidden !important}#t2080{position:fixed;inset:0;z-index:2147483000;background:#FAFAF8;color:var(--ink);font:16px/1.5 \"Nunito Sans\",system-ui,sans-serif;-webkit-font-smoothing:antialiased}\n#t2080map{position:fixed;inset:0}\n.maplibregl-ctrl-attrib{font-size:10px;opacity:.5}\n/* Velo de entrada */\n#velo{position:fixed;inset:0;z-index:20;background:#fff;display:grid;place-items:center;transition:opacity .9s ease,visibility 0s linear .9s}\n#velo.fuera{opacity:0;visibility:hidden}\n#velo div{display:grid;justify-items:center;gap:18px}\n#velo svg{width:44px;height:52px;animation:res 1.6s ease-in-out infinite alternate}\n#velo p{margin:0;font-size:12px;color:var(--soft);letter-spacing:.04em}\n@keyframes res{from{opacity:.45}to{opacity:1}}\n/* Cabecera */\n#t2080 header{position:fixed;z-index:5;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top) + 16px) 20px 0;pointer-events:none}\n#t2080 header svg{width:22px;height:26px}\n#t2080 header a{pointer-events:auto;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.7);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 0 0 1px rgba(35,31,32,.06)}\n#t2080 header a svg{width:20px;height:20px}header .der{display:flex;gap:8px;pointer-events:auto}\n#bus{all:unset;cursor:pointer;display:flex;align-items:center;gap:8px;height:44px;padding:0 18px 0 14px;border-radius:999px;background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 0 0 1px rgba(35,31,32,.06);font:700 14px/1 \"Nunito Sans\",sans-serif;color:var(--ink)}#bus svg{width:18px;height:18px}#bus:focus-visible{outline:2px solid var(--g)}\n#bh{position:fixed;inset:0;z-index:11;visibility:hidden}#bh.on{visibility:visible}\n#bh .fo{position:absolute;inset:0;background:rgba(35,31,32,.22);opacity:0;transition:opacity .35s ease}#bh.on .fo{opacity:1}\n#bh .ho{position:absolute;left:0;right:0;bottom:0;max-height:86svh;display:flex;flex-direction:column;background:rgba(250,249,246,.97);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border-radius:28px 28px 0 0;box-shadow:0 -20px 60px rgba(35,31,32,.18);transform:translateY(100%);transition:transform .5s cubic-bezier(.2,.8,.2,1);padding-bottom:env(safe-area-inset-bottom)}\n#bh.on .ho{transform:none}\n#bh .ca{display:flex;align-items:center;gap:10px;padding:18px 16px 0 22px}#bh .ca h2{flex:1;margin:0;font:300 26px/1.1 Fraunces,Georgia,serif}\n#bh .ca button{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:#EFEDE8;font-size:20px}\n#bh .mo{display:flex;gap:4px;margin:14px 18px 0;padding:4px;border-radius:999px;background:#EFEDE8}#bh .mo button{all:unset;flex:1;text-align:center;cursor:pointer;min-height:40px;border-radius:999px;font:700 14px/40px \"Nunito Sans\",sans-serif;color:var(--mute)}#bh .mo button[aria-pressed=true]{background:#fff;color:var(--ink);box-shadow:0 2px 8px rgba(35,31,32,.1)}\n#bh .cu{flex:1;overflow:auto;padding:16px 18px 18px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}\n#bh .in{display:flex;gap:8px}#bh .in input{flex:1;min-height:50px;border:0;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1px rgba(35,31,32,.1);padding:0 16px;font:400 16px \"Nunito Sans\",sans-serif;color:var(--ink);outline:none}#bh .in input:focus{box-shadow:inset 0 0 0 2px var(--g)}\n#bh .in button{all:unset;cursor:pointer;width:50px;height:50px;display:grid;place-items:center;border-radius:16px;background:var(--gd);color:#fff;font-size:20px}\n#bh .ej{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}#bh .ej button,#bh .ch button{all:unset;cursor:pointer;min-height:40px;padding:0 14px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px rgba(35,31,32,.1);font:600 13px/40px \"Nunito Sans\",sans-serif;color:var(--ink)}\n#bh .ch{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 16px}#bh .ch button.on{background:var(--ink);color:#fff;box-shadow:none}#bh .ch button small{margin-left:6px;color:var(--soft);font-weight:600}#bh .ch button.on small{color:rgba(255,255,255,.6)}\n#bh h4{margin:4px 0 0;font:600 10.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--mute)}\n#bh .bo{margin:14px 0 10px;font:300 20px/1.3 Fraunces,Georgia,serif;color:var(--ink)}\n#bh .re{all:unset;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:14px 4px;border-top:1px solid rgba(35,31,32,.07)}#bh .re b{flex:1;font:600 15px/1.3 \"Nunito Sans\",sans-serif}#bh .re span{font-size:12px;color:var(--mute);text-align:right}#bh .re:after{content:\"→\";color:var(--g);font-weight:800}\n#bh .as{display:block;margin-top:14px;text-align:center;min-height:50px;line-height:50px;border-radius:999px;background:var(--gd);color:#fff;font:800 15px/50px \"Nunito Sans\",sans-serif;text-decoration:none}\n@media(min-width:900px){#bh .ho{left:20px;top:20px;bottom:20px;right:auto;width:440px;max-height:none;border-radius:28px;transform:translateX(-30px);opacity:0;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .35s ease}#bh.on .ho{transform:none;opacity:1}#bh .fo{background:linear-gradient(90deg,rgba(35,31,32,.2),rgba(35,31,32,0) 60%)}}\n/* Nombre de la zona, flotando */\n#zona{position:fixed;z-index:4;left:20px;right:20px;top:calc(env(safe-area-inset-top) + 76px);pointer-events:none;transition:opacity .4s ease}#cielo{position:fixed;z-index:2;left:0;right:0;top:0;height:42%;pointer-events:none;background:linear-gradient(#F3F1EC 0%,rgba(243,241,236,.86) 38%,rgba(243,241,236,0) 100%);transition:opacity .4s ease}\n#zona h1{margin:0;font:300 clamp(34px,9.4vw,56px)/1.02 Fraunces,Georgia,serif;letter-spacing:-.015em;transition:opacity .5s ease,transform .6s cubic-bezier(.2,.7,.2,1)}\n#zona p{margin:12px 0 0;font-size:14px;line-height:1.45;color:var(--mute);transition:opacity .5s ease .08s;max-width:28ch}#zona.tapado{opacity:0;pointer-events:none}#zona p b{display:block;font-weight:400;color:#4A4648;margin-bottom:8px}#zona p i{font-style:normal;display:inline-flex;align-items:center;gap:7px;font-size:12px;letter-spacing:.04em;color:var(--mute)}#zona p i:before{content:\"\";width:6px;height:6px;border-radius:50%;background:var(--g);box-shadow:0 0 0 4px rgba(84,183,114,.16)}\n#zona.cambia h1{opacity:0;transform:translateY(8px)}#zona.cambia p{opacity:0}\n/* Selector de zonas abajo */\n#t2080 nav{position:fixed;z-index:5;left:0;right:0;bottom:0;padding:0 0 calc(env(safe-area-inset-bottom) + 18px);background:linear-gradient(rgba(243,241,236,0),rgba(243,241,236,.94) 48%)}\n#dial{display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x mandatory;padding:26px 40vw 8px;scrollbar-width:none}\n#dial::-webkit-scrollbar{display:none}\n#dial button{all:unset;flex:none;scroll-snap-align:center;cursor:pointer;padding:12px 14px;min-height:44px;box-sizing:border-box;font:600 15px/20px \"Nunito Sans\",sans-serif;color:var(--soft);transition:color .3s ease;position:relative;white-space:nowrap}\n#dial button.on{color:var(--ink)}\n#dial button.on:after{content:\"\";position:absolute;left:50%;bottom:4px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--g)}\n#dial button:focus-visible{outline:2px solid var(--g);outline-offset:-2px;border-radius:12px}\n#pista{margin:0;text-align:center;font-size:12px;color:var(--soft);transition:opacity .6s ease}#pista.tour{color:var(--gd);font-weight:600}#pista.tour:before{content:\"\";display:inline-block;width:6px;height:6px;margin-right:8px;border-radius:50%;background:var(--g);vertical-align:1px;animation:res 1.2s ease-in-out infinite alternate}#zona .ay{all:unset;pointer-events:auto;cursor:pointer;display:inline-flex;align-items:center;min-height:36px;margin:2px 0 10px;padding:0 14px;border-radius:999px;background:var(--gd);color:#fff;font:700 13px/36px \"Nunito Sans\",sans-serif}#zona .ay:active{transform:scale(.95)}\n/* Nombres de proyecto flotando sobre las torres */\n.pm{display:flex;flex-direction:column;align-items:center;transition:opacity .45s ease var(--d,0s)}.pm span{transition:transform .7s cubic-bezier(.2,.8,.2,1) var(--d,0s),background .2s ease,box-shadow .2s ease}.vuela .pm span{transform:translateY(10px) scale(.94)}.pm span:hover{background:#fff;box-shadow:0 0 0 1px rgba(46,107,69,.35),0 12px 28px rgba(35,31,32,.16)}.pm.tapa:not(.foco),.zn.tapa{visibility:hidden !important;pointer-events:none}.pm.foco{z-index:2}.pm.foco span{background:#fff;box-shadow:0 0 0 1px rgba(46,107,69,.4),0 12px 28px rgba(35,31,32,.16)}\n.pm span{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.95);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 0 0 1px rgba(35,31,32,.07),0 2px 4px rgba(35,31,32,.08),0 10px 24px rgba(35,31,32,.12)}.pm button{all:unset;cursor:pointer;letter-spacing:.005em;color:#231F20 !important;font:700 12px/1.3 \"Nunito Sans\",sans-serif;color:var(--ink);white-space:nowrap;padding:2px 0}.pm button:focus-visible{outline:2px solid var(--g);border-radius:6px}\n.pm i{width:1px;height:14px;background:linear-gradient(rgba(46,107,69,.55),rgba(46,107,69,0))}\n.pm.lejos,.oculto{visibility:hidden !important;pointer-events:none}\n.zn{pointer-events:auto;cursor:pointer;font:600 10.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#3A3637;white-space:nowrap;padding:6px 10px;border-radius:999px;background:rgba(243,241,236,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:opacity .7s ease}.vuela .zn,.vuela .hito,.vuela .pm{opacity:0 !important;transition:opacity .25s ease}\n.zn small{display:none}\n.hito{pointer-events:none;font:italic 400 12px/1 \"Nunito Sans\",sans-serif;color:var(--soft);white-space:nowrap;text-shadow:0 0 6px #fff,0 0 2px #fff;transition:opacity .4s ease}\n/* Ficha */\n#ficha{position:fixed;z-index:10;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);max-width:420px;margin:0 auto;padding:10px 10px 14px;overflow:hidden;border-radius:28px;background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(24px) saturate(1.4);backdrop-filter:blur(24px) saturate(1.4);box-shadow:0 0 0 1px rgba(35,31,32,.06),0 24px 60px rgba(35,31,32,.16);transform:translateY(calc(100% + 40px));opacity:0;visibility:hidden;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .3s ease,visibility 0s linear .55s}\n#ficha.on{transform:none;opacity:1;visibility:visible;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .3s ease}\n#ficha .ft{height:0;padding-top:52%;border-radius:20px;background:#EEF1EE center/cover no-repeat;margin-bottom:14px}#ficha .ft.no{display:none}#ficha .tx{padding:0 12px}#ficha small{display:block;font-size:12px;color:var(--mute);letter-spacing:.02em}\n#ficha h2{margin:4px 0 6px;font:300 27px/1.08 Fraunces,Georgia,serif;letter-spacing:-.01em}\n#ficha p{margin:0 0 18px;font-size:14px;color:var(--mute)}\n#ficha .acc{display:flex;gap:10px;padding:0 4px}\n#ficha .acc a{flex:1;display:grid;place-items:center;min-height:50px;border-radius:999px;font:800 15px/1 \"Nunito Sans\",sans-serif;text-decoration:none}\n#ficha .acc a.p{background:var(--gd);color:#fff}\n#ficha .acc a.w{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1px rgba(35,31,32,.14)}\n#ficha .x{all:unset;cursor:pointer;position:absolute;top:18px;right:18px;width:40px;height:40px;display:grid;place-items:center;border-radius:50%;color:var(--ink);font-size:20px;background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}\n#ficha .x:focus-visible{outline:2px solid var(--g)}\n#nota{position:fixed;z-index:3;right:14px;bottom:calc(env(safe-area-inset-bottom) + 106px);margin:0;font-size:9.5px;letter-spacing:.02em;color:#B5B3AE;max-width:170px;text-align:right}\n#inm{position:fixed;inset:0;z-index:12;background:#151314;color:#fff;opacity:0;visibility:hidden;transition:opacity .9s ease,visibility 0s linear .9s;overflow:hidden}\n#inm.on{opacity:1;visibility:visible;transition:opacity .9s ease}\n#inm .ph{position:absolute;inset:0;background:#151314 center/cover no-repeat;opacity:0;transform:scale(1.1);transition:opacity 1.4s ease,transform 9s cubic-bezier(.15,.6,.25,1)}\n#inm .ph.v{opacity:1;transform:scale(1)}\n#inm .sh{position:absolute;inset:0;background:linear-gradient(rgba(21,19,20,.42),rgba(21,19,20,0) 26%,rgba(21,19,20,0) 46%,rgba(21,19,20,.78) 84%,rgba(21,19,20,.9));pointer-events:none}\n#inm .vo{all:unset;cursor:pointer;position:absolute;z-index:2;left:16px;top:calc(env(safe-area-inset-top) + 16px);display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;font:600 13px/1 \"Nunito Sans\",sans-serif;color:#fff;background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}\n#inm .vo:focus-visible{outline:2px solid #fff}\n#inm .tx{position:absolute;z-index:2;left:22px;right:22px;bottom:calc(env(safe-area-inset-bottom) + 22px);max-width:560px}\n#inm small{display:block;font:600 10.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.72);opacity:0;transform:translateY(10px);transition:opacity .8s ease .35s,transform .9s cubic-bezier(.2,.7,.2,1) .35s}\n#inm h2{margin:12px 0 8px;font:italic 300 clamp(40px,11.5vw,84px)/.98 Fraunces,Georgia,serif;letter-spacing:-.02em;opacity:0;transform:translateY(16px);transition:opacity 1s ease .5s,transform 1.1s cubic-bezier(.2,.7,.2,1) .5s}\n#inm p{margin:0 0 22px;font-size:14px;color:rgba(255,255,255,.78);opacity:0;transition:opacity 1s ease .75s}\n#inm .acc{display:flex;gap:10px;opacity:0;transform:translateY(10px);transition:opacity .9s ease .9s,transform 1s cubic-bezier(.2,.7,.2,1) .9s}\n#inm.on small,#inm.on h2,#inm.on p,#inm.on .acc{opacity:1;transform:none}\n#inm .da{display:flex;flex-wrap:wrap;gap:6px 18px;margin:-10px 0 22px;padding:0;list-style:none;opacity:0;transition:opacity 1s ease .8s}#inm.on .da{opacity:1}#inm .da li{font-size:13px;color:#fff}#inm .da li small{display:block;margin-bottom:3px;font:600 9.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.16em;color:rgba(255,255,255,.6);opacity:1;transform:none}\n#inm .acc a{flex:1;display:grid;place-items:center;min-height:52px;border-radius:999px;font:800 15px/1 \"Nunito Sans\",sans-serif;text-decoration:none}\n#inm .acc a.p{background:#fff;color:var(--ink)}\n#inm .acc a.w{color:#fff;background:rgba(255,255,255,.12);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}\n#inm .nu{position:absolute;right:0;top:-2px;font:600 10.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.14em;color:rgba(255,255,255,.7)}#inm .pt{display:flex;gap:6px;margin:0 70px 18px 0}#inm .pt i{flex:1;max-width:44px;height:2px;border-radius:2px;background:rgba(255,255,255,.28);overflow:hidden}#inm .pt i b{display:block;height:100%;width:0;background:#fff}#inm .pt i.v b{width:100%;transition:width 5s linear}#inm .pt i.h b{width:100%}\n@media(min-width:900px){#inm .tx{left:64px;bottom:64px}#inm .vo{left:40px;top:32px}}\n@media(min-width:900px){#dial{justify-content:center;padding:26px 24px 8px;flex-wrap:wrap}#zona p{max-width:40ch}#pista{display:none}#pista.tour{display:block}#zona{left:48px;top:110px}#zona h1{font-size:76px}#t2080 nav{padding-bottom:28px}#ficha{left:auto;right:28px;bottom:120px;margin:0}}\n/* Respuesta al tocar: todo lo que se presiona se hunde un poco */\n#dial button,#bus,header a,#ficha .acc a,#inm .acc a,#inm .vo,#bh .re,#bh .ch button,#bh .ej button,#bh .in button,#bh .ca button,#ficha .x{transition:transform .22s cubic-bezier(.2,.8,.2,1),color .3s ease,background .2s ease;-webkit-tap-highlight-color:transparent}\n#dial button:active,#bus:active,header a:active,#ficha .acc a:active,#inm .acc a:active,#inm .vo:active,#bh .re:active,#bh .ch button:active,#bh .ej button:active,#bh .in button:active,#bh .ca button:active,#ficha .x:active{transform:scale(.95)}\n@media(hover:hover){#dial button:hover{color:var(--ink)}#bus:hover,header a:hover{background:#fff}#bh .re:hover b{color:var(--gd)}#bh .ch button:hover,#bh .ej button:hover{box-shadow:inset 0 0 0 1px rgba(35,31,32,.35)}#inm .acc a.p:hover{background:#F3F1EC}#inm .acc a.w:hover{background:rgba(255,255,255,.22)}}\n/* Carga: el mapa llega desenfocado y se aclara */\n.borroso{filter:blur(14px) saturate(.8);transform:scale(1.06)}\n#map,#t2080map{transition:filter 1.6s ease,transform 2.4s cubic-bezier(.2,.7,.2,1)}\n/* Entrada al proyecto: un círculo que se abre desde la torre */\n#inm{clip-path:circle(0 at var(--cx,50%) var(--cy,50%));transition:clip-path 1.05s cubic-bezier(.7,0,.2,1),opacity .3s ease,visibility 0s linear 1.05s}\n#inm.on{clip-path:circle(150% at var(--cx,50%) var(--cy,50%));transition:clip-path 1.05s cubic-bezier(.7,0,.2,1),opacity .2s ease}\n@media(hover:hover){.zn:hover{background:#fff;color:var(--gd)}}.zn{transition:opacity .7s ease,background .2s ease,color .2s ease}.zn:active{transform:scale(.95)}\n/* Guía: una sola pregunta y una tira de proyectos. Reemplaza el selector de zonas. */\nnav{display:none !important}\n#nota{top:calc(env(safe-area-inset-top) + 70px);bottom:auto !important}\n#guia{position:fixed;z-index:6;left:0;right:0;bottom:0;padding:0 0 calc(env(safe-area-inset-bottom) + 14px);background:linear-gradient(rgba(243,241,236,0),rgba(243,241,236,.96) 30%)}\n#guia .g1{padding:34px 16px 0}#guia .g1 p{margin:0 4px 12px;font:300 24px/1.15 Fraunces,Georgia,serif;color:var(--ink)}\n#guia .op{display:flex;gap:8px}#guia .op button{all:unset;cursor:pointer;flex:1;text-align:center;min-height:54px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(35,31,32,.08),0 8px 20px rgba(35,31,32,.08);font:700 15px/54px \"Nunito Sans\",sans-serif;color:var(--ink);transition:transform .2s cubic-bezier(.2,.8,.2,1),background .2s}\n#guia .op button:first-child,#guia .op button:nth-child(2){background:var(--gd);color:#fff;box-shadow:0 8px 20px rgba(46,107,69,.25)}#guia .op button:active{transform:scale(.95)}\n#guia .g2{display:none;padding-top:26px}#guia.paso2 .g1{display:none}#guia.paso2 .g2{display:block}\n#guia .gh{display:flex;align-items:baseline;justify-content:space-between;padding:0 20px 10px}#guia .gh b{font:300 20px/1.2 Fraunces,Georgia,serif}#guia .gh button{all:unset;cursor:pointer;min-height:40px;padding:0 4px;font:700 13px/40px \"Nunito Sans\",sans-serif;color:var(--gd)}\n#tira{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px calc(50% - 130px) 6px;scrollbar-width:none;overscroll-behavior-x:contain}#tira::-webkit-scrollbar{display:none}\n#tira .cd{all:unset;cursor:pointer;flex:none;scroll-snap-align:center;width:260px;box-sizing:border-box;padding:16px 18px;border-radius:22px;background:#fff;box-shadow:0 0 0 1px rgba(35,31,32,.07),0 10px 26px rgba(35,31,32,.10);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}\n#tira .cd.on{box-shadow:0 0 0 2px var(--g),0 14px 30px rgba(35,31,32,.14)}#tira .cd:active{transform:scale(.97)}\n#tira .cd small{display:block;font:600 10px/1 \"Nunito Sans\",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--mute)}#tira .cd b{display:block;margin:8px 0 6px;font:400 21px/1.1 Fraunces,Georgia,serif;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tira .cd span{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute)}#tira .cd span em{font-style:normal;font-weight:800;color:var(--gd)}\n@media(min-width:900px){#guia{left:28px;right:auto;bottom:28px;width:480px;padding:0 0 14px;border-radius:28px;background:rgba(250,249,246,.94);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 20px 50px rgba(35,31,32,.14)}#guia .g1{padding-top:22px}#guia .g2{padding-top:18px}#tira{padding:4px 20px 6px;scroll-snap-type:none}#zona{top:96px}}\n@media(prefers-reduced-motion:reduce){#t2080 *{transition:none !important;animation:none !important}}\n\n/* 0.10: menú del sitio y luna (TJ, 11 dic 2026) */\nheader .izq{display:flex;align-items:center;gap:12px;pointer-events:auto}\n.cb{all:unset;cursor:pointer;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.7);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 0 0 1px rgba(35,31,32,.06);color:var(--ink);transition:background .3s,color .3s}.cb svg{width:20px !important;height:20px !important}.cb:focus-visible{outline:2px solid var(--g)}\n#mn{position:fixed;inset:0;z-index:12;visibility:hidden}#mn.on{visibility:visible}\n#mn .fo{position:absolute;inset:0;background:rgba(35,31,32,.28);opacity:0;transition:opacity .35s ease}#mn.on .fo{opacity:1}\n#mn .pa{position:absolute;top:0;left:0;bottom:0;width:min(86vw,380px);display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 16px) 24px calc(env(safe-area-inset-bottom) + 24px);background:rgba(250,249,246,.98);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);box-shadow:20px 0 60px rgba(35,31,32,.18);transform:translateX(-102%);transition:transform .5s cubic-bezier(.2,.8,.2,1)}#mn.on .pa{transform:none}\n#mn .ca{display:flex;align-items:center;justify-content:space-between;height:44px}#mn .ca svg{width:22px;height:26px}#mn .x{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;font-size:24px;color:var(--ink)}\n#mn .li{display:flex;flex-direction:column;margin-top:34px}#mn .li a{display:block;padding:14px 0;border-bottom:1px solid rgba(35,31,32,.08);font:300 30px/1.15 Fraunces,Georgia,serif;color:var(--ink);text-decoration:none}#mn .li a small{display:block;margin-top:4px;font:600 12px/1.3 \"Nunito Sans\",sans-serif;color:var(--mute)}#mn .li a.s{font:600 14px/1.3 \"Nunito Sans\",sans-serif;padding:12px 0;color:var(--mute);border:0}#mn .li a.s:first-of-type{margin-top:18px}\n#mn .wa{margin-top:auto;display:block;text-align:center;min-height:52px;border-radius:999px;background:var(--gd);color:#fff;font:700 15px/52px \"Nunito Sans\",sans-serif;text-decoration:none}\n@media(hover:hover){.cb:hover{background:#fff}#mn .li a:hover{color:var(--gd)}}\n/* Noche */\nhtml.n2080 #t2080,html.n2080 body{background:#1E1A1B}\nhtml.n2080 #t2080 #velo{background:#1E1A1B}\nhtml.n2080 #t2080 #cielo{background:linear-gradient(#1E1A1B 0%,rgba(30,26,27,.82) 38%,rgba(30,26,27,0) 100%)}\nhtml.n2080 #t2080 #zona h1{color:#F4F2EE}html.n2080 #t2080 #zona p,html.n2080 #t2080 #zona p i{color:#A9ABAE}html.n2080 #t2080 #zona p b{color:#D8D6D2}\nhtml.n2080 #t2080 .cb,html.n2080 #t2080 header a,html.n2080 #t2080 #bus{background:rgba(46,41,42,.78);color:#F4F2EE;box-shadow:0 0 0 1px rgba(255,255,255,.08)}html.n2080 #t2080 header a svg{fill:#F4F2EE}\nhtml.n2080 #t2080 #luna{color:#E9C46A}\nhtml.n2080 #t2080 #guia{background:linear-gradient(rgba(30,26,27,0),rgba(30,26,27,.96) 30%)}html.n2080 #t2080 #guia .g1 p,html.n2080 #t2080 #guia .gh b{color:#F4F2EE}html.n2080 #t2080 #guia .gh button{color:#7FC495}\nhtml.n2080 #t2080 #guia .op button:last-child{background:#2E292A;color:#F4F2EE;box-shadow:0 0 0 1px rgba(255,255,255,.1)}\nhtml.n2080 #t2080 #tira .cd{background:#2A2526;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 10px 26px rgba(0,0,0,.35)}html.n2080 #t2080 #tira .cd b{color:#F4F2EE}html.n2080 #t2080 #tira .cd small,html.n2080 #t2080 #tira .cd span{color:#A9ABAE}html.n2080 #t2080 #tira .cd span em{color:#7FC495}html.n2080 #t2080 #tira .cd.on{box-shadow:0 0 0 2px var(--g),0 14px 30px rgba(0,0,0,.4)}\nhtml.n2080 #t2080 .zn{background:rgba(30,26,27,.78);color:#D8D6D2}\nhtml.n2080 #t2080 #nota{color:#6F7175}\nhtml.n2080 #t2080 #mn .pa,html.n2080 #t2080 #bh .ho{background:rgba(36,32,33,.98);color:#F4F2EE}html.n2080 #t2080 #mn .li a,html.n2080 #t2080 #mn .x{color:#F4F2EE}html.n2080 #t2080 #mn .li a{border-color:rgba(255,255,255,.1)}html.n2080 #t2080 #mn .li a.s,html.n2080 #t2080 #mn .li a small{color:#A9ABAE}\n@media(min-width:900px){html.n2080 #t2080 #guia{background:rgba(36,32,33,.94);box-shadow:0 20px 50px rgba(0,0,0,.4)}}\n\n#nota a{color:inherit;text-decoration:none}#nota a:hover{text-decoration:underline}\n\n/* 0.12: menos cosas en pantalla (TJ, 12 dic 2026). Logo a la izquierda; buscar y menú a la derecha, como Apple. */\n#bus{width:44px;padding:0;justify-content:center}\n#mn .pa{left:auto;right:0;transform:translateX(102%);box-shadow:-20px 0 60px rgba(35,31,32,.18)}\n#mn .sw{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:28px;padding:14px 0;border-top:1px solid rgba(35,31,32,.08)}\n#mn .sw span{font:700 15px/1.3 \"Nunito Sans\",sans-serif;color:var(--ink)}#mn .sw small{display:block;font-weight:600;font-size:12px;color:var(--mute)}\n#mn .sw i{flex:none;position:relative;width:50px;height:30px;border-radius:999px;background:#DAD7D0;transition:background .25s}#mn .sw i:after{content:\"\";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.2);transition:transform .25s cubic-bezier(.2,.8,.2,1)}\n#mn .sw[aria-checked=true] i{background:var(--g)}#mn .sw[aria-checked=true] i:after{transform:translateX(20px)}#mn .sw:focus-visible{outline:2px solid var(--g);border-radius:8px}\n#mn .pie{margin:12px 0 0;text-align:center;font-size:11px;color:var(--soft)}\n#nota{top:auto !important;bottom:auto !important;top:calc(env(safe-area-inset-top) + 64px) !important;font-size:9px;color:#C2C0BB;opacity:.9}\nhtml.n2080 #t2080 #mn .sw span{color:#F4F2EE}html.n2080 #t2080 #mn .sw i{background:#4A4446}html.n2080 #t2080 #mn .sw{border-color:rgba(255,255,255,.1)}\n\n/* 0.12: «Buscar» vive dentro de «¿Qué estás buscando?»: una barra y debajo tres atajos */\n#guia .qb{all:unset;cursor:pointer;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:0 20px;margin-bottom:10px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px rgba(35,31,32,.08),0 10px 28px rgba(35,31,32,.10);font:400 17px/1.2 Fraunces,Georgia,serif;color:var(--ink);transition:transform .2s cubic-bezier(.2,.8,.2,1)}#guia .qb svg{width:20px;height:20px;flex:none;color:var(--gd)}#guia .qb:active{transform:scale(.98)}#guia .qb:focus-visible{outline:2px solid var(--g)}\n#guia .op button,#guia .op button:first-child,#guia .op button:nth-child(2){min-height:42px;line-height:42px;border-radius:999px;font-size:14px;background:rgba(255,255,255,.75);color:var(--ink);box-shadow:inset 0 0 0 1px rgba(35,31,32,.1)}\n#guia .g1{padding-top:40px}\nhtml.n2080 #t2080 #guia .qb{background:#2A2526;color:#F4F2EE;box-shadow:0 0 0 1px rgba(255,255,255,.1)}html.n2080 #t2080 #guia .qb svg{color:#7FC495}\nhtml.n2080 #t2080 #guia .op button,html.n2080 #t2080 #guia .op button:first-child,html.n2080 #t2080 #guia .op button:nth-child(2){background:rgba(46,41,42,.8);color:#F4F2EE;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}\n@media(hover:hover){#guia .qb:hover{box-shadow:0 0 0 1px rgba(35,31,32,.2),0 12px 30px rgba(35,31,32,.14)}#guia .op button:hover{box-shadow:inset 0 0 0 1px rgba(35,31,32,.35)}}\n\n/* 0.13: logo oficial centrado; luna a la izquierda (TJ, 12 dic 2026) */\nheader{display:grid !important;grid-template-columns:96px 1fr 96px;align-items:center}\nheader .logo{grid-column:2}header .der{grid-column:3;justify-self:end}\n/* 0.21.1: luna/sol junto al menú (TJ, 12 dic 2026) */\nheader .logo{justify-self:center;display:grid;place-items:center;pointer-events:none}\nheader .logo img{display:block;height:30px;width:auto}\nimg.tlogo.ch{display:block;height:28px;width:auto}#velo img.tlogo{height:46px;animation:res 1.6s ease-in-out infinite alternate}\n#lunab{pointer-events:auto}#lunab svg{transition:transform .5s cubic-bezier(.2,.8,.2,1)}#lunab:active svg{transform:rotate(-30deg) scale(.9)}\nhtml.n2080 #t2080 #lunab{color:#E9C46A}\n\n/* 0.16: lugares conocidos con nombre sutil */\n.hito{pointer-events:none;display:flex;align-items:center;gap:6px;font:600 10px/1 \"Nunito Sans\",sans-serif;font-style:normal;letter-spacing:.06em;color:#8A8783;white-space:nowrap;text-shadow:0 0 4px #F3F1EC,0 0 2px #F3F1EC,0 0 8px #F3F1EC;transition:opacity .5s ease}\n.hito i{flex:none;width:5px;height:5px;border-radius:50%;background:#A9ABAE;box-shadow:0 0 0 2px rgba(255,255,255,.8)}\nhtml.n2080 #t2080 .hito{color:#8C8682;text-shadow:0 0 4px #1E1A1B,0 0 8px #1E1A1B}html.n2080 #t2080 .hito i{background:#6F7175;box-shadow:0 0 0 2px rgba(30,26,27,.8)}\n/* Panel: número en cada atajo y ejemplos que rotan */\n#guia .op button small{margin-left:6px;font-weight:600;font-size:12px;color:var(--soft)}\n#guia .qb span{transition:opacity .28s ease}#guia .qb span.fuera{opacity:0}#guia .qb span.ej{color:var(--mute);font-style:italic}\n@media(min-width:900px){#guia .g1{padding:16px 16px 0}#guia{padding-bottom:16px}}\n.hito.borde{opacity:0 !important}\n.hito{pointer-events:auto !important;cursor:pointer;background:none;border:0;padding:4px 2px}.hito:focus-visible{outline:2px solid var(--g);border-radius:6px}@media(hover:hover){.hito:hover{color:var(--gd)}}\n/* Vista general limpia: los nombres de lugares aparecen solo al acercarse */\n.hito.peq{opacity:0 !important;pointer-events:none !important}\n\n/* Ficha 2080 (TJ, 12 dic 2026): la torre queda a la vista y la ficha se abre en el espacio libre */\n#fx{position:fixed;z-index:11;left:0;right:0;bottom:0;height:58svh;display:flex;flex-direction:column;color:var(--ink);background:#FBFAF8;border-radius:28px 28px 0 0;box-shadow:0 -18px 60px rgba(35,31,32,.16);transform:translateY(104%);visibility:hidden;transition:transform .6s cubic-bezier(.2,.8,.2,1),height .5s cubic-bezier(.2,.8,.2,1),visibility 0s linear .6s;font-family:\"Nunito Sans\",sans-serif}\n#fx.on{transform:none;visibility:visible;transition:transform .7s cubic-bezier(.2,.8,.2,1) .9s,height .5s cubic-bezier(.2,.8,.2,1)}\n#fx.alta{height:calc(100svh - env(safe-area-inset-top) - 84px)}\n#fx:not(.alta){height:calc(34svh + env(safe-area-inset-bottom))}\n#fx:not(.alta) .gal{display:none}\n#fx:not(.alta) .cu{padding-top:30px}\n#fx:not(.alta) .ag:before{background:rgba(35,31,32,.22);box-shadow:none}\n#fx:not(.alta) h2{font-size:clamp(30px,8vw,38px);margin-top:6px}\n#fx:not(.alta) .ci{margin-top:14px}\nhtml.n2080 #t2080 #fx:not(.alta) .ag:before{background:rgba(255,255,255,.3)}\n#fx .ag{all:unset;cursor:pointer;position:absolute;z-index:3;left:50%;top:0;width:88px;height:26px;transform:translateX(-50%);display:grid;place-items:center}\n#fx .ag:before{content:\"\";width:38px;height:4px;border-radius:4px;background:rgba(255,255,255,.85);box-shadow:0 1px 6px rgba(0,0,0,.25)}\n#fx .x{all:unset;cursor:pointer;position:absolute;z-index:3;top:12px;right:12px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;color:#fff;background:rgba(20,18,19,.28);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}\n#fx .x svg{width:16px;height:16px}\n#fx .x:focus-visible,#fx .seg button:focus-visible,#fx .pie a:focus-visible,#fx .mas:focus-visible,#fx .gal:focus-visible{outline:2px solid var(--g);outline-offset:3px}\n#fx .ho{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;border-radius:28px 28px 0 0;scrollbar-width:none}\n#fx .ho::-webkit-scrollbar{display:none}\n#fx .gal{position:relative;aspect-ratio:16/10;background:#E9E6E1;overflow:hidden}\n#fx .pi{display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}\n#fx .pi::-webkit-scrollbar{display:none}\n#fx .pi button{all:unset;cursor:zoom-in;flex:0 0 100%;height:100%;scroll-snap-align:start;background:#E9E6E1 center/cover no-repeat}\n#fx .gal:after{content:\"\";position:absolute;inset:0;background:linear-gradient(rgba(20,18,19,.32),rgba(20,18,19,0) 34%,rgba(20,18,19,0) 70%,rgba(20,18,19,.28));pointer-events:none}\n#fx .nu{position:absolute;z-index:2;left:20px;bottom:14px;font:600 11px/1 \"Nunito Sans\",sans-serif;letter-spacing:.16em;color:rgba(255,255,255,.92);pointer-events:none}\n#fx .cu{padding:22px 24px 8px}\n#fx .ub{display:block;font:600 10.5px/1.3 \"Nunito Sans\",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--mute)}\n#fx h2{margin:10px 0 6px;font:italic 300 clamp(34px,9vw,46px)/1.02 Fraunces,Georgia,serif;letter-spacing:-.02em;text-wrap:balance}\n#fx .por{margin:0;font-size:14px;color:var(--mute)}\n#fx .ci{display:grid;grid-template-columns:1fr 1fr;margin:24px 0 0;border-top:1px solid rgba(35,31,32,.1)}\n#fx .ci div{padding:14px 0 14px;border-bottom:1px solid rgba(35,31,32,.1)}\n#fx .ci div:nth-child(even){padding-left:18px;border-left:1px solid rgba(35,31,32,.1)}\n#fx .ci dt{font:600 10px/1 \"Nunito Sans\",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);margin-bottom:8px}\n#fx .ci dd{margin:0;font:300 24px/1.1 Fraunces,Georgia,serif;letter-spacing:-.01em}\n#fx .re{margin:26px 0 0;font:300 18px/1.6 Fraunces,Georgia,serif;color:#3A3536;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}\n#fx .re.todo{display:block}\n#fx .mas{all:unset;cursor:pointer;margin-top:8px;min-height:40px;font:700 13px/40px \"Nunito Sans\",sans-serif;color:var(--gd)}\n#fx section{margin:30px 0 0;padding:26px 0 0;border-top:1px solid rgba(35,31,32,.1)}\n#fx h3{margin:0 0 16px;font:600 10.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--mute)}\n#fx .seg{display:flex;padding:4px;border-radius:999px;background:rgba(35,31,32,.06)}\n#fx .seg button{all:unset;cursor:pointer;flex:1;text-align:center;min-height:40px;line-height:40px;border-radius:999px;font:700 13.5px/40px \"Nunito Sans\",sans-serif;color:var(--mute);transition:background .25s ease,color .25s ease,box-shadow .25s ease}\n#fx .seg button[aria-pressed=true]{background:#fff;color:var(--ink);box-shadow:0 2px 10px rgba(35,31,32,.1)}\n#fx .me{margin:24px 0 4px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}\n#fx .me b{font:italic 300 54px/1 Fraunces,Georgia,serif;letter-spacing:-.025em;font-variant-numeric:lining-nums}\n#fx .me span{font-size:14px;color:var(--mute)}\n#fx .fi{margin-top:18px}\n#fx .fr{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:14px;color:var(--mute)}\n#fx .fr b{color:var(--ink);font-weight:700;white-space:nowrap}\n#fx input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:32px;margin:6px 0 10px;background:transparent;cursor:pointer}\n#fx input[type=range]::-webkit-slider-runnable-track{height:2px;border-radius:2px;background:linear-gradient(90deg,var(--gd) var(--v,0%),rgba(35,31,32,.15) var(--v,0%))}\n#fx input[type=range]::-moz-range-track{height:2px;background:rgba(35,31,32,.15)}\n#fx input[type=range]::-moz-range-progress{height:2px;background:var(--gd)}\n#fx input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-11px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(35,31,32,.18),0 4px 12px rgba(35,31,32,.18)}\n#fx input[type=range]::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(35,31,32,.18),0 4px 12px rgba(35,31,32,.18)}\n#fx input[type=range]:focus-visible{outline:2px solid var(--g);outline-offset:2px;border-radius:8px}\n#fx .no{margin:14px 0 0;font-size:12px;line-height:1.6;color:var(--soft)}\n#fx .ba{display:flex;gap:3px;height:4px;margin:0 0 6px;border-radius:4px;overflow:hidden}\n#fx .ba i{display:block}\n#fx ol{list-style:none;margin:0;padding:0}\n#fx ol li{display:grid;grid-template-columns:52px 1fr auto;align-items:baseline;gap:10px;padding:14px 0;border-bottom:1px solid rgba(35,31,32,.08)}\n#fx ol li:last-child{border-bottom:0}\n#fx ol li > b{font:300 22px/1 Fraunces,Georgia,serif}\n#fx ol li span{font-size:14px;font-weight:700}\n#fx ol li span small{display:block;margin-top:3px;font-size:12.5px;font-weight:400;color:var(--mute)}\n#fx ol li em{font-style:normal;font-size:14px;font-weight:700;white-space:nowrap}\n#fx .fin{height:18px}\n#fx .pie{display:flex;gap:10px;padding:12px 16px calc(env(safe-area-inset-bottom) + 12px);background:linear-gradient(rgba(251,250,248,0),#FBFAF8 30%);margin-top:-18px;position:relative;z-index:2}\n#fx .pie a{flex:1;display:grid;place-items:center;min-height:52px;border-radius:999px;font:800 15px/1 \"Nunito Sans\",sans-serif;text-decoration:none;transition:transform .22s cubic-bezier(.2,.8,.2,1),background .2s ease}\n#fx .pie a:active{transform:scale(.96)}\n#fx .pie a.p{background:var(--ink);color:#fff}\n#fx .pie a.w{color:var(--ink);box-shadow:inset 0 0 0 1px rgba(35,31,32,.16)}\nhtml.fx2080 #t2080 #guia,html.fx2080 #t2080 #nota{opacity:0;visibility:hidden;transition:opacity .3s ease,visibility 0s linear .3s}\n@media(hover:hover){#fx .pie a.p:hover{background:#000}#fx .pie a.w:hover{box-shadow:inset 0 0 0 1px rgba(35,31,32,.4)}#fx .x:hover{background:rgba(20,18,19,.45)}#fx .mas:hover{text-decoration:underline}}\n@media(min-width:900px){\n#fx{left:auto;right:20px;top:20px;bottom:20px;height:auto;width:min(420px,32vw);border-radius:28px;box-shadow:0 30px 80px rgba(35,31,32,.2);transform:translateX(calc(100% + 40px))}\n#fx.alta,#fx:not(.alta){height:auto}\n#fx:not(.alta) .gal{display:block}\n#fx:not(.alta) .cu{padding-top:26px}\n#fx:not(.alta) h2{font-size:44px}\n#fx .ag{display:none}\n#fx .ho{border-radius:28px 28px 0 0}\n#fx .cu{padding:26px 32px 8px}\n#fx h2{font-size:48px}\n#fx .pie{padding:12px 24px 22px;border-radius:0 0 28px 28px}\n}\nhtml.n2080 #t2080 #fx{background:#1F1B1C;color:#F4F2EE;box-shadow:0 -18px 60px rgba(0,0,0,.5)}\nhtml.n2080 #t2080 #fx .re{color:#D8D6D2}\nhtml.n2080 #t2080 #fx .ci,html.n2080 #t2080 #fx .ci div,html.n2080 #t2080 #fx .ci div:nth-child(even),html.n2080 #t2080 #fx section,html.n2080 #t2080 #fx ol li{border-color:rgba(255,255,255,.1)}\nhtml.n2080 #t2080 #fx .seg{background:rgba(255,255,255,.07)}\nhtml.n2080 #t2080 #fx .seg button[aria-pressed=true]{background:#3A3536;color:#F4F2EE}\nhtml.n2080 #t2080 #fx .fr b{color:#F4F2EE}\nhtml.n2080 #t2080 #fx .mas{color:#7FC495}\nhtml.n2080 #t2080 #fx .pie{background:linear-gradient(rgba(31,27,28,0),#1F1B1C 30%)}\nhtml.n2080 #t2080 #fx .pie a.p{background:#F4F2EE;color:#1F1B1C}\nhtml.n2080 #t2080 #fx .pie a.w{color:#F4F2EE;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}\n#fx .ve{display:none}\n#fx.on.sutil{left:50%;right:auto;top:auto;bottom:calc(18px + env(safe-area-inset-bottom));width:min(calc(100vw - 32px),360px);height:auto;transform:translateX(-50%);border-radius:24px;background:rgba(251,250,248,.66);-webkit-backdrop-filter:blur(20px) saturate(1.5);backdrop-filter:blur(20px) saturate(1.5);box-shadow:0 12px 40px rgba(20,18,19,.14);transition:opacity .8s ease 1.5s,transform .8s cubic-bezier(.2,.8,.2,1) 1.5s;opacity:1}\n#fx.sutil:not(.on){opacity:0}\n#fx.sutil .ag,#fx.sutil .tope,#fx.sutil .gal,#fx.sutil .pie,#fx.sutil .cu>*:not(.ub):not(h2),#fx.sutil .ho>*:not(.cu){display:none!important}\n#fx.sutil .ho{flex:none;overflow:visible;border-radius:24px}\n#fx.sutil .cu{padding:16px 62px 4px 20px}\n#fx.sutil h2{font-size:28px;margin:6px 0 0}\n#fx.sutil .x{top:12px;right:12px;width:40px;height:40px;color:var(--ink);background:rgba(35,31,32,.07)}\n#fx.sutil .ve{all:unset;display:inline-flex;align-items:center;gap:8px;order:3;cursor:pointer;margin:4px 20px 16px;min-height:40px;padding:0 18px;border-radius:999px;align-self:flex-start;font:700 13.5px/1 \"Nunito Sans\",sans-serif;color:#fff;background:var(--ink)}\n#fx.sutil .ve:focus-visible{outline:2px solid var(--g);outline-offset:3px}\nhtml.n2080 #t2080 #fx.on.sutil{background:rgba(31,27,28,.62)}\nhtml.n2080 #t2080 #fx.sutil .x{color:#F4F2EE;background:rgba(255,255,255,.1)}\nhtml.n2080 #t2080 #fx.sutil .ve{color:#1F1B1C;background:#F4F2EE}\n@media(min-width:900px){#fx.on.sutil{bottom:28px;width:380px}}\n@media(prefers-reduced-motion:reduce){#fx.on.sutil{transition:none}}\nhtml.n2080 #t2080 #fx input[type=range]::-webkit-slider-runnable-track{background:linear-gradient(90deg,#7FC495 var(--v,0%),rgba(255,255,255,.18) var(--v,0%))}\n\n#fx.baja .x{color:var(--ink);background:rgba(251,250,248,.9);box-shadow:0 0 0 1px rgba(35,31,32,.1),0 4px 14px rgba(35,31,32,.1)}\nhtml.n2080 #t2080 #fx.baja .x{color:#F4F2EE;background:rgba(31,27,28,.9);box-shadow:0 0 0 1px rgba(255,255,255,.12)}\n\n#fx .tope{position:absolute;z-index:2;left:0;right:0;top:0;height:68px;display:flex;align-items:center;padding:0 70px 0 24px;border-radius:28px 28px 0 0;background:rgba(251,250,248,.94);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 1px 0 rgba(35,31,32,.08);opacity:0;visibility:hidden;transition:opacity .25s ease,visibility 0s linear .25s}\n#fx .tope b{font:italic 300 21px/1.1 Fraunces,Georgia,serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#fx.baja .tope{opacity:1;visibility:visible;transition:opacity .25s ease}\n#fx.baja .x{top:12px}\nhtml.n2080 #t2080 #fx .tope{background:rgba(31,27,28,.94);box-shadow:0 1px 0 rgba(255,255,255,.08)}\nhtml.n2080 #t2080 #fx .ba i:last-child{background:#6F6A6B !important}\n\n#inm .vt{all:unset;cursor:pointer;position:absolute;z-index:2;right:16px;top:calc(env(safe-area-inset-top) + 16px);display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;font:600 13px/1 \"Nunito Sans\",sans-serif;color:#fff;background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}\n#inm .vt[hidden]{display:none}\n#inm .vt:focus-visible{outline:2px solid #fff}\n@media(min-width:900px){#inm .vt{right:40px;top:32px}}\n#fxb{all:unset;cursor:pointer;position:fixed;z-index:11;left:16px;top:calc(env(safe-area-inset-top) + 16px);display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;font:700 13px/1 \"Nunito Sans\",sans-serif;color:var(--ink);background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 0 0 1px rgba(35,31,32,.08),0 6px 18px rgba(35,31,32,.1);opacity:0;visibility:hidden;transition:opacity .4s ease,visibility 0s linear .4s}\nhtml.fx2080 #t2080 #fxb{opacity:1;visibility:visible;transition:opacity .4s ease .3s}\n@media(min-width:900px){html.fx2080 #t2080 #lunab,html.fx2080 #t2080 #mnb{opacity:0;pointer-events:none}}\n#fxb:focus-visible{outline:2px solid var(--g);outline-offset:3px}\n@media(min-width:900px){#fxb{left:28px;top:24px}}\nhtml.n2080 #t2080 #fxb{background:rgba(46,41,42,.86);color:#F4F2EE;box-shadow:0 0 0 1px rgba(255,255,255,.1)}\n#ayuda{position:fixed;z-index:7;left:50%;top:calc(env(safe-area-inset-top) + 76px);transform:translate(-50%,-6px);display:flex;align-items:center;gap:10px;padding:10px 18px 10px 14px;border-radius:999px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 0 0 1px rgba(35,31,32,.06),0 10px 26px rgba(35,31,32,.12);font:600 13.5px/1.2 \"Nunito Sans\",sans-serif;color:var(--ink);white-space:nowrap;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .6s ease,transform .6s cubic-bezier(.2,.7,.2,1),visibility 0s linear .6s}\n#ayuda.on{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .6s ease,transform .6s cubic-bezier(.2,.7,.2,1)}\n#ayuda i{width:10px;height:10px;border-radius:50%;background:var(--g);box-shadow:0 0 0 0 rgba(84,183,114,.6);animation:ayl 1.8s ease-out infinite}\n@keyframes ayl{0%{box-shadow:0 0 0 0 rgba(84,183,114,.55)}100%{box-shadow:0 0 0 12px rgba(84,183,114,0)}}\n@media(max-width:899px){#ayuda{top:auto;bottom:calc(env(safe-area-inset-bottom) + 132px)}}\n@media(min-width:900px){#ayuda{top:auto;bottom:36px;left:calc(50% + 260px)}}\nhtml.n2080 #t2080 #ayuda{background:rgba(46,41,42,.9);color:#F4F2EE}\n/* 0.22: la foto abre y pasa sola a la torre con su ficha (TJ, 12 dic 2026) */\n#inm .vt{overflow:hidden}\n#inm .vt:after{content:\"\";position:absolute;left:0;bottom:0;height:2px;width:100%;background:#fff;transform:scaleX(0);transform-origin:left}\n#inm.auto .vt:after{transform:scaleX(1);transition:transform 3.6s linear .2s}\n@media(max-width:899px){#inm .acc a{font-size:14px}}\n/* 0.23: foco en la torre elegida (TJ, 12 dic 2026) */\n#foco{position:fixed;inset:0;z-index:1;pointer-events:none;-webkit-backdrop-filter:blur(2.5px) saturate(.75);backdrop-filter:blur(2.5px) saturate(.75);-webkit-mask-image:radial-gradient(ellipse var(--rx,120px) var(--ry,220px) at var(--x,50%) var(--y,50%),transparent 55%,#000 100%);mask-image:radial-gradient(ellipse var(--rx,120px) var(--ry,220px) at var(--x,50%) var(--y,50%),transparent 55%,#000 100%);opacity:0;transition:opacity .9s ease}\n#foco.on{opacity:1}\n/* 0.24: pisos tocables (TJ, 12 dic 2026) */\n#piso{position:fixed;z-index:12;left:0;top:0;width:264px;max-height:calc(100svh - 90px);overflow-y:auto;scrollbar-width:none;padding:16px 18px 14px;border-radius:22px;color:#F4F2EE;background:rgba(28,25,26,.82);-webkit-backdrop-filter:blur(20px) saturate(1.2);backdrop-filter:blur(20px) saturate(1.2);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 20px 50px rgba(0,0,0,.3);font-family:\"Nunito Sans\",sans-serif;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s ease,visibility 0s linear .25s}\n#piso.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .25s ease,transform .18s ease-out}\n#piso small{display:block;font:600 10px/1 \"Nunito Sans\",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:rgba(244,242,238,.6)}\n#piso .nm{margin:8px 0 4px}#piso .nm b{font:italic 300 34px/1 Fraunces,Georgia,serif;letter-spacing:-.02em}#piso .nm .de{font-size:14px;color:rgba(244,242,238,.6)}\n#piso .ti{margin:0 0 12px;font-size:14px;color:rgba(244,242,238,.85)}#piso .ti:empty{display:none}\n#piso .bt{display:flex;flex-direction:column;gap:8px}\n#piso .bt button,#piso .bt a{all:unset;cursor:pointer;display:grid;place-items:center;min-height:44px;border-radius:999px;font:800 13.5px/1 \"Nunito Sans\",sans-serif;text-align:center}\n#piso .bt .ad{background:#F4F2EE;color:#231F20}#piso .bt .pr{color:#F4F2EE;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}\n#piso .re{margin:10px 0 0;font-size:11px;line-height:1.45;color:rgba(244,242,238,.5)}\n#piso .x{all:unset;cursor:pointer;position:absolute;top:6px;right:6px;width:40px;height:40px;display:grid;place-items:center;font-size:20px;color:rgba(244,242,238,.7)}\n#piso button:focus-visible,#piso a:focus-visible{outline:2px solid #7FC495;outline-offset:2px}\n#pisoA{position:fixed;z-index:11;left:16px;top:calc(env(safe-area-inset-top) + 76px);display:flex;align-items:center;gap:10px;padding:10px 16px 10px 13px;border-radius:999px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 0 0 1px rgba(35,31,32,.06),0 10px 26px rgba(35,31,32,.12);font:600 13px/1.2 \"Nunito Sans\",sans-serif;color:var(--ink);opacity:0;visibility:hidden;transform:translateY(-6px);transition:opacity .4s ease,transform .4s ease,visibility 0s linear .4s;pointer-events:none}\n#pisoA.on{opacity:1;visibility:visible;transform:none;transition:opacity .6s ease,transform .6s cubic-bezier(.2,.7,.2,1)}\n#pisoA i{width:9px;height:9px;border-radius:50%;background:var(--g);animation:ayl 1.8s ease-out infinite}\nhtml.n2080 #t2080 #pisoA{background:rgba(46,41,42,.9);color:#F4F2EE}\n@media(min-width:900px){#pisoA{left:28px;top:84px}}\n/* 0.25: ejemplo de plano 3D (TJ, 12 dic 2026) */\n#piso .ej{position:absolute;top:14px;right:48px;padding:4px 9px;border-radius:999px;font:800 9.5px/1 \"Nunito Sans\",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#1F1B1C;background:#E9C46A}\n#piso .un{display:grid;gap:6px;margin:0 0 10px}\n#piso .un button{all:unset;cursor:pointer;display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:8px;min-height:44px;padding:0 12px;border-radius:14px;background:rgba(255,255,255,.07);font-size:13px}\n#piso .un button b{font:italic 300 20px/1 Fraunces,Georgia,serif}\n#piso .un button span{color:rgba(244,242,238,.85)}\n#piso .un button em{font-style:normal;font-size:11px;font-weight:700;color:rgba(244,242,238,.5)}#piso .un button em.si{color:#7FC495}\n#piso .un button[disabled]{cursor:default;opacity:.45}\n#piso .un button:not([disabled]):hover{background:rgba(255,255,255,.14)}\n#piso .un button:focus-visible{outline:2px solid #7FC495}\n#plano{position:fixed;inset:0;z-index:14;background:#1B1819;color:#F4F2EE;font-family:\"Nunito Sans\",sans-serif;opacity:0;visibility:hidden;transition:opacity .5s ease,visibility 0s linear .5s}\n#plano.on{opacity:1;visibility:visible;transition:opacity .5s ease}\n#planoM{position:absolute;inset:0}\n#plano .vo{all:unset;cursor:pointer;position:absolute;z-index:3;left:16px;top:calc(env(safe-area-inset-top) + 16px);display:flex;align-items:center;min-height:44px;padding:0 16px 0 12px;border-radius:999px;font:700 13px/1 \"Nunito Sans\",sans-serif;color:#F4F2EE;background:rgba(255,255,255,.1);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}\n#plano .tt{position:absolute;z-index:2;left:20px;right:20px;top:calc(env(safe-area-inset-top) + 76px);pointer-events:none}\n#plano .tt .ej{display:inline-block;padding:5px 10px;border-radius:999px;font:800 10px/1 \"Nunito Sans\",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#1F1B1C;background:#E9C46A}\n#plano h2{margin:12px 0 6px;font:italic 300 clamp(40px,10vw,72px)/1 Fraunces,Georgia,serif;letter-spacing:-.02em}\n#plano .tt p{margin:0;font-size:14px;color:rgba(244,242,238,.7)}\n#plano .tt .nota{margin-top:8px;font-size:12px;color:rgba(244,242,238,.5);max-width:40ch}\n#plano .pa{position:absolute;z-index:2;left:50%;bottom:calc(env(safe-area-inset-bottom) + 92px);transform:translate(-50%,6px);padding:10px 16px;border-radius:999px;background:rgba(255,255,255,.1);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);font-size:13px;font-weight:600;opacity:0;transition:opacity .5s ease,transform .5s ease;pointer-events:none;white-space:nowrap}\n#plano .pa.on{opacity:1;transform:translate(-50%,0)}\n#plano .bt{position:absolute;z-index:2;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom) + 16px);display:flex;gap:8px;max-width:460px}\n#plano .bt a{flex:1;display:grid;place-items:center;min-height:52px;border-radius:999px;font:800 14.5px/1 \"Nunito Sans\",sans-serif;text-decoration:none}\n#plano .bt .p{background:#F4F2EE;color:#1F1B1C}#plano .bt .w{color:#F4F2EE;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}\n.plq{all:unset;position:absolute;top:0;left:0;cursor:pointer;padding:6px 10px;border-radius:999px;background:rgba(27,24,25,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#F4F2EE;font:700 11px/1 \"Nunito Sans\",sans-serif;white-space:nowrap;box-shadow:0 0 0 1px rgba(255,255,255,.14)}\n.plq:hover{background:rgba(84,183,114,.9)}\n#cuarto{position:absolute;z-index:3;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 84px);max-width:420px;border-radius:24px;overflow:hidden;background:rgba(28,25,26,.9);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 24px 60px rgba(0,0,0,.4);opacity:0;visibility:hidden;transform:translateY(14px);transition:opacity .35s ease,transform .45s cubic-bezier(.2,.8,.2,1),visibility 0s linear .45s}\n#cuarto.on{opacity:1;visibility:visible;transform:none;transition:opacity .35s ease,transform .45s cubic-bezier(.2,.8,.2,1)}\n#cuarto .fo{aspect-ratio:16/9;background:#2A2526 center/cover no-repeat}\n#cuarto .tx{padding:14px 18px 16px}\n#cuarto b{display:block;font:italic 300 28px/1.05 Fraunces,Georgia,serif}\n#cuarto .ar{display:block;margin-top:4px;font-size:13px;color:rgba(244,242,238,.7)}\n#cuarto small{display:block;margin-top:8px;font-size:11px;color:rgba(244,242,238,.45)}\n#cuarto .x{all:unset;cursor:pointer;position:absolute;top:10px;right:10px;width:40px;height:40px;display:grid;place-items:center;border-radius:50%;background:rgba(20,18,19,.45);color:#fff;font-size:20px}\n@media(min-width:900px){#plano .tt{left:48px;top:110px;right:auto;max-width:420px}#plano .vo{left:28px;top:24px}#cuarto{left:auto;right:28px;top:28px;bottom:auto;width:400px}#plano .bt{left:48px;bottom:40px}#plano .pa{bottom:48px}}\n\n#t2080 #foto2080{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;opacity:0;transition:opacity 1.4s ease;max-width:none;height:auto;z-index:1}\n#t2080 #foto2080.vis{opacity:1}\n@media (prefers-reduced-motion:reduce){#t2080 #foto2080{transition:none}}";
  var HTML = "<div id=\"velo\"><div>\n  <img class=\"tlogo ch\" src=\"https://cdn.prod.website-files.com/6ab477daa6aff4ac79007efc/6ac2d5861f1c3b89a4ad5b45_tero-isotipo-verde-marca%20(1).png\" alt=\"TERO Living\">\n  <p id=\"carga\">Preparando la ciudad</p>\n</div></div>\n<div id=\"t2080map\" class=\"borroso\" aria-label=\"Mapa 3D de Ciudad de Panamá\"></div>\n<header>\n  <span class=\"logo\"><img class=\"tlogo\" src=\"https://cdn.prod.website-files.com/6ab477daa6aff4ac79007efc/6ac2d5861f1c3b89a4ad5b45_tero-isotipo-verde-marca%20(1).png\" alt=\"TERO Living\"></span>\n  <div class=\"der\"><button id=\"lunab\" class=\"cb\" aria-label=\"Ver el mapa de noche\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z\"/></svg></button><button id=\"mnb\" class=\"cb\" aria-label=\"Abrir menú\" aria-haspopup=\"dialog\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M4 8h16M4 16h16\"/></svg></button></div>\n</header>\n<div id=\"cielo\"></div><div id=\"foco\" aria-hidden=\"true\"></div><div id=\"zona\" aria-live=\"polite\"><h1>Panamá</h1><p>Desliza abajo para recorrer las zonas</p></div>\n<p id=\"nota\"><a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">© OpenStreetMap</a> · <a href=\"https://overturemaps.org\" target=\"_blank\" rel=\"noopener\">Overture</a> · NASA SRTM</p>\n<nav><div id=\"dial\" role=\"tablist\" aria-label=\"Zonas\"></div><p id=\"pista\">Desliza para cambiar de zona</p></nav>\n<div id=\"guia\" aria-label=\"Encuentra tu proyecto\"><div class=\"g1\"><button id=\"bus\" class=\"qb\" aria-haspopup=\"dialog\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"M16 16l4.5 4.5\"/></svg><span>¿Qué estás buscando?</span></button><div class=\"op\"><button data-t=\"vivir\">Para vivir</button><button data-t=\"invertir\">Para invertir</button><button data-t=\"\">Ver todo</button></div></div><div class=\"g2\"><div class=\"gh\"><b id=\"gn\"></b><button id=\"gc\">Cambiar</button></div><div id=\"tira\" role=\"list\"></div></div></div>\n<div id=\"mn\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Menú\"><div class=\"fo\"></div><div class=\"pa\"><div class=\"ca\"><img class=\"tlogo ch\" src=\"https://cdn.prod.website-files.com/6ab477daa6aff4ac79007efc/6ac2d5861f1c3b89a4ad5b45_tero-isotipo-verde-marca%20(1).png\" alt=\"TERO Living\"><button class=\"x\" aria-label=\"Cerrar menú\">×</button></div><div class=\"li\"></div><button id=\"luna\" class=\"sw\" role=\"switch\" aria-checked=\"false\"><span>Modo noche<small>El mapa con la ciudad de noche</small></span><i></i></button><a class=\"wa\" href=\"https://wa.me/50765584478?text=Hola%2C%20vengo%20del%20mapa%20de%20TERO%20Living\">Hablar con un asesor</a><p class=\"pie\">Maqueta en prueba · pisos según fuentes públicas</p></div></div>\n<div id=\"bh\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"bht\"><div class=\"fo\"></div><div class=\"ho\"><div class=\"ca\"><h2 id=\"bht\">Encuentra tu lugar</h2><button aria-label=\"Cerrar\">×</button></div><div class=\"mo\" role=\"group\" aria-label=\"Cómo quieres buscar\"><button data-m=\"c\" aria-pressed=\"true\">Conversar</button><button data-m=\"e\" aria-pressed=\"false\">Elegir</button></div><div class=\"cu\"></div></div></div>\n<div id=\"inm\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"in\"><button class=\"vo\" aria-label=\"Volver al mapa\">← Mapa</button><button class=\"vt\">Ver la torre</button><div class=\"sh\"></div><div class=\"tx\"><div class=\"pt\" aria-hidden=\"true\"></div><span class=\"nu\" aria-hidden=\"true\"></span><small id=\"iz\"></small><h2 id=\"in\"></h2><p id=\"ie\"></p><ul class=\"da\" id=\"ida\"></ul><div class=\"acc\"><a class=\"p\" id=\"iw\" href=\"#\" target=\"_blank\" rel=\"noopener\">Hablar con un asesor</a><a class=\"w\" id=\"iv\" href=\"#\">Ver proyecto completo</a></div></div></div>\n<button id=\"fxb\" aria-label=\"Volver al mapa\">← Mapa</button><div id=\"piso\" role=\"dialog\" aria-label=\"Piso de la torre\"><button class=\"x\" aria-label=\"Cerrar\">×</button><span class=\"ej\">Ejemplo</span><small>Este nivel</small><p class=\"nm\"><b></b> <span class=\"de\"></span></p><p class=\"ti\"></p><div class=\"un\"></div><div class=\"bt\"><a class=\"pr\" href=\"#\" target=\"_blank\" rel=\"noopener\">Preguntar por este piso</a></div><p class=\"re\">Unidades y plano de ejemplo para mostrar la experiencia: no son datos reales del proyecto. Ubicación del piso aproximada.</p></div><div id=\"plano\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"plt\"><div id=\"planoM\"></div><button class=\"vo\" type=\"button\">← La torre</button><div class=\"tt\"><span class=\"ej\">Ejemplo ilustrativo</span><h2 id=\"plt\"></h2><p id=\"pls\"></p><p class=\"nota\">Plano inventado para mostrar cómo se verá. Los planos reales llegan con la información de la promotora.</p></div><p class=\"pa\">Toca un cuarto</p><div id=\"cuarto\"><div class=\"fo\"></div><button class=\"x\" aria-label=\"Cerrar\">×</button><div class=\"tx\"><b></b><span class=\"ar\"></span><small>Foto del proyecto, usada como ilustración.</small></div></div><div class=\"bt\"><a class=\"p\" id=\"plw\" href=\"#\" target=\"_blank\" rel=\"noopener\">Agendar visita</a><a class=\"w\" href=\"https://wa.me/50765584478?text=Hola%2C%20quiero%20hablar%20con%20un%20asesor%20(vengo%20del%20mapa%20de%20TERO%20Living)\" target=\"_blank\" rel=\"noopener\">Hablar con un asesor</a></div></div><div id=\"pisoA\" aria-live=\"polite\"><i></i>Toca un piso de la torre</div><div id=\"ayuda\" aria-live=\"polite\"><i></i>Toca una torre verde para entrar</div><div id=\"fx\" role=\"dialog\" aria-modal=\"false\" aria-labelledby=\"fxn\"><button class=\"ag\" aria-label=\"Ampliar la ficha\"></button><button class=\"x\" aria-label=\"Cerrar la ficha\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button><div class=\"tope\" aria-hidden=\"true\"><b></b></div><button class=\"ve\" type=\"button\">Ver detalles</button><div class=\"ho\"></div><div class=\"pie\"><a class=\"p\" id=\"fxw\" href=\"#\" target=\"_blank\" rel=\"noopener\">Hablar con un asesor</a><a class=\"w\" id=\"fxv\" href=\"#\">Ver proyecto completo</a></div></div>\n<div id=\"ficha\" role=\"dialog\" aria-modal=\"false\" aria-labelledby=\"fn\"><button class=\"x\" aria-label=\"Cerrar\">×</button><div class=\"ft\" id=\"ff\"></div><div class=\"tx\"><small id=\"fz\"></small><h2 id=\"fn\"></h2><p id=\"fe\"></p></div><div class=\"acc\"><a class=\"p\" id=\"fw\" href=\"#\">Agendar visita</a><a class=\"w\" id=\"fv\" href=\"#\">Ver proyecto</a></div></div>";
  function add(tag, a) { var e = document.createElement(tag); for (var k in a) { e[k] = a[k]; } (document.head || document.documentElement).appendChild(e); return e; }
  add('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;1,9..144,300&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,800&display=swap' });
  add('link', { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css' });
  add('style', { textContent: CSS });
  document.documentElement.classList.add('t2080');
  function montar() {
    var root = document.createElement('div'); root.id = 't2080'; root.innerHTML = HTML; document.body.appendChild(root);
    var run = function () { correr(BASE); };
    if (window.maplibregl) { run(); } else { var sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js'; sc.onload = run; sc.onerror = function () { document.getElementById('carga').textContent = 'No se pudo cargar el mapa. Recarga la página.'; }; document.head.appendChild(sc); }
  }
  function correr(BASE) {

{
/* Proyectos y zonas: tomados del sitio de prueba el 11 dic 2026. Ubicaciones y pisos: data/proyectos.json del mapa. */
const P = [["maison","La Maison by Fendi Casa","santa-maria","inmediata"],["puerto-ladera","Puerto Ladera","san-miguelito","futura"],["dieci","Dieci by Pininfarina","costa-del-este","futura"],["awa","AWA by Living","cinta-costera","futura"],["aurum","Aurum","costa-del-este","futura"],["be-living","Be Living","san-francisco","inmediata"],["bioma","Bioma","costa-del-este","futura"],["bosco-di-santa-maria","Bosco di Santa María","santa-maria","futura"],["casa-bosco","Casa Bosco","santa-maria","futura"],["celeste","Celeste","santa-maria","futura"],["corotu","Corotú","santa-maria","futura"],["euphoria","Euphoria","punta-pacifica","futura"],["generation-tower","Generation Tower","costa-del-este","futura"],["guayacan","Guayacán","santa-maria","futura"],["ipanema","Ipanema","costa-del-este","futura"],["madero","Madero","costa-del-este","futura"],["mova","MOVA","obarrio","futura"],["oceana","Oceana","santa-maria","futura"],["the-hub","The Hub","san-francisco","inmediata"],["the-ivy","The Ivy","santa-maria","inmediata"],["the-well-panama","The Well Panama","obarrio","futura"],["the-woods","The Woods","santa-maria","futura"],["wanders","Wanders & Yoo","cinta-costera","inmediata"],["vibe","VIBE","cinta-costera","futura"],["nuovo-by-armani-casa","Nuovo by Armani Casa","cinta-costera","inmediata"],["armonia","Armonía","cinta-costera","agotado"],["kyte","KYTE","obarrio","agotado"]];
/* En el sitio se usan los proyectos vivos del CMS (nombre, zona, foto, enlace); en la maqueta suelta, la lista de arriba */
const LIVE = (window.PROJECTS || []).filter(p => p && p.id);
const PP = LIVE.length ? LIVE.map(p => [p.id, p.name, p.zone, /agotado/i.test((window.__zwEstado || {})[p.id] || '') ? 'agotado' : (/inmediata/i.test(p.entrega || '') ? 'inmediata' : 'futura'), p.foto || '', p.url || '']) : P;
/* Una línea por zona para quien no conoce Panamá (descripción geográfica general; revisar con TJ) */
const D = { 'cinta-costera': 'Frente a la bahía, cerca del Casco Antiguo', 'punta-pacifica': 'Península frente al mar, junto a Punta Paitilla', 'obarrio': 'El centro financiero de la ciudad', 'san-francisco': 'Barrio céntrico, entre Obarrio y la costa', 'san-miguelito': 'Al norte del centro de la ciudad', 'costa-del-este': 'Barrio moderno frente al mar, al este', 'santa-maria': 'Comunidad con campo de golf, al este de la ciudad' };
/* De oeste a este, como se recorre la bahía */
const Z = [["ciudad","Panamá"],["cinta-costera","Cinta Costera"],["punta-pacifica","Punta Pacífica"],["obarrio","Obarrio"],["san-francisco","San Francisco"],["san-miguelito","San Miguelito"],["costa-del-este","Costa del Este"],["santa-maria","Santa María"]];
/* Lugares para orientarse. Coordenadas aproximadas (ESTIMADO). */
/* Lugares conocidos (TJ, 12 dic 2026). Coordenadas de la ficha de Google Maps de cada lugar (12 dic 2026); Tocumen: punto medio de la pista 03R/21L según la AIP de Panamá. */
/* Una línea sobre cada lugar (datos con fuente en data/hitos3d.geojson) */
const H3T = { 'Multiplaza': 'Centro comercial de cuatro niveles en Punta Pacífica', 'Casco Antiguo': 'La ciudad de 1673, patrimonio de la UNESCO', 'Biomuseo': 'Museo de la biodiversidad diseñado por Frank Gehry', 'Puente de las Américas': '1.654 m sobre la entrada del Canal; el arco sube a 117 m', 'Canal de Panamá': 'La entrada del Pacífico, rumbo a Miraflores', 'Aeropuerto de Tocumen': 'Dos pistas de 3.050 y 2.682 m; Terminal 2 de 26 m de alto' };
const H = [["Multiplaza",[-79.51178,8.98547]],["Casco Antiguo",[-79.53473,8.95247]],["Biomuseo",[-79.54464,8.93222]],["Puente de las Américas",[-79.56600,8.94274]],["Canal de Panamá",[-79.578,8.975]],["Aeropuerto de Tocumen",[-79.3858,9.0596]]];
const $ = s => document.querySelector(s);
/* Día y noche (TJ, 11 dic 2026: «hace falta la luna»). Se recuerda junto con el mapa de siempre (tm3dTema). */
let NOCHE = false; try { NOCHE = localStorage.getItem('tm3dTema') === 'noche'; } catch (e) {}
document.documentElement.classList.toggle('n2080', NOCHE);
const SOL_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
const LUNA_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
/* Barcos en la entrada del Canal y en el fondeadero de la bahía (TJ, 12 dic 2026).
   Ruta y posiciones aproximadas (ESTIMADO); el movimiento es ilustrativo, no es tráfico real. Tamaño exagerado para que se vean de lejos. */
/* Ruta calculada sobre el agua de los datos del mapa (camino más corto lejos de la orilla), de la bahía a Miraflores. Ningún punto cae en tierra. */
const RUTA = [[-79.525, 8.865], [-79.525, 8.90225], [-79.555, 8.93225], [-79.55575, 8.9345], [-79.5685, 8.948], [-79.569, 8.96075], [-79.57525, 8.967], [-79.578, 8.97425], [-79.578, 8.97625], [-79.58075, 8.981], [-79.581, 8.984], [-79.58275, 8.98575], [-79.584, 8.98575]];
const FONDEO = [[-79.505, 8.872, 40], [-79.488, 8.880, 75], [-79.470, 8.868, 20], [-79.515, 8.888, 120], [-79.478, 8.892, 160]];
function barcos() {
  if (map.getSource('barcos')) return;
  const R = 111320, mx = (a, b) => { const k = Math.cos(a[1] * Math.PI / 180); return Math.hypot((b[0] - a[0]) * R * k, (b[1] - a[1]) * R); };
  const acum = [0]; for (let i = 1; i < RUTA.length; i++) acum.push(acum[i - 1] + mx(RUTA[i - 1], RUTA[i]));
  const total = acum[acum.length - 1];
  const en = d => { let i = 1; while (i < acum.length - 1 && acum[i] < d) i++; const a = RUTA[i - 1], b = RUTA[i], f = (d - acum[i - 1]) / (acum[i] - acum[i - 1]); const k = Math.cos(a[1] * Math.PI / 180); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2((b[0] - a[0]) * k, b[1] - a[1])]; };
  const casco = (lon, lat, rumbo, L, W) => { const k = Math.cos(lat * Math.PI / 180), s = Math.sin(rumbo), c = Math.cos(rumbo);
    const p = (x, y) => [lon + (x * c + y * s) / (R * k), lat + (-x * s + y * c) / R];
    return [[p(-W / 2, -L / 2), p(W / 2, -L / 2), p(W / 2, L * 0.3), p(0, L / 2), p(-W / 2, L * 0.3), p(-W / 2, -L / 2)]]; };
  const flota = [{ f: 0.12, v: 1 }, { f: 0.55, v: 1 }, { f: 0.8, v: -1 }];
  const datos = t => ({ type: 'FeatureCollection', features: flota.map(b => { const fr = ((b.f + t / 240000 * b.v) % 1 + 1) % 1, d = fr * total, q = en(d), borde = Math.min(fr, 1 - fr) / 0.06; return { type: 'Feature', properties: { h: Math.max(0, Math.min(1, borde)) * 22 }, geometry: { type: 'Polygon', coordinates: casco(q[0], q[1], q[2] + (b.v < 0 ? Math.PI : 0), 300, 46) } }; })
    .concat(FONDEO.map((a, i) => ({ type: 'Feature', properties: { h: 20 }, geometry: { type: 'Polygon', coordinates: casco(a[0], a[1], (a[2] + 6 * Math.sin(t / 9000 + i)) * Math.PI / 180, 280, 44) } }))) });
  map.addSource('barcos', { type: 'geojson', data: datos(0) });
  map.addLayer({ id: 'barcos', type: 'fill-extrusion', source: 'barcos', paint: { 'fill-extrusion-color': '#6A6562', 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.95 } }, 'bld');
  if (RM) return;
  const t0 = performance.now();
  setInterval(() => { if (document.hidden || map.getZoom() > 14.5) return; const s = map.getSource('barcos'); if (s) s.setData(datos(performance.now() - t0)); }, 140);
}
/* Aviones llegando a Tocumen por la pista 03R (AIP de Panamá: umbral 09°02'51.23"N 079°23'33.52"W, rumbo 029,49°, senda de 3°).
   Velocidad real de aproximación (~75 m/s); tamaño exagerado para que se vean. Ilustrativo: no es tráfico en vivo. */
function aviones() {
  if (map.getSource('aviones')) return;
  const R = 111320, TH = [-79.392644, 9.047564], RB = 29.49 * Math.PI / 180, kk = Math.cos(TH[1] * Math.PI / 180);
  const pos = d => [TH[0] + d * Math.sin(RB) / (R * kk), TH[1] + d * Math.cos(RB) / R];   // d en metros a lo largo de la pista (negativo = antes del umbral)
  const forma = (c, alt) => { const s = Math.sin(RB), co = Math.cos(RB), p = (x, y) => [c[0] + (x * co + y * s) / (R * kk), c[1] + (-x * s + y * co) / R];
    const m = [[0, 130], [12, 100], [12, 22], [118, -12], [118, -30], [12, -18], [12, -92], [46, -118], [46, -132], [0, -122]];
    /* De lejos se agranda para que se vea; de cerca queda a tamaño real (~40 m) */ const E = Math.min(1.7, Math.max(0.16, 0.16 * Math.pow(2, 15.5 - map.getZoom()))); return [[...m.map(q => p(q[0] * E, q[1] * E)), ...m.slice(1, -1).reverse().map(q => p(-q[0] * E, q[1] * E)), p(0, 130 * E)]]; };
  const D0 = 18000, V = 75, TOUCH = 400, ROLL = 1900, ciclo = (D0 + TOUCH) / V + 40;
  const uno = t => { const s = t % ciclo; let d, alt;
    if (s * V < D0 + TOUCH) { d = -D0 + s * V; alt = Math.max(0, (TOUCH - d) * Math.tan(3 * Math.PI / 180)); }
    else { const r = (s - (D0 + TOUCH) / V) / 40; d = TOUCH + ROLL * (1 - Math.pow(1 - r, 2)); alt = 0; }
    const vis = s < 4 ? s / 4 : s > ciclo - 6 ? Math.max(0, (ciclo - s) / 6) : 1;
    return { d, alt, vis }; };
  const datos = t => ({ type: 'FeatureCollection', features: [0, 0.5].map(o => { const a = uno(t / 1000 + o * ciclo); return { type: 'Feature', properties: { b: a.alt * 1.6, h: a.alt * 1.6 + 26 * a.vis }, geometry: { type: 'Polygon', coordinates: forma(pos(a.d), a.alt) } }; }) });
  map.addSource('aviones', { type: 'geojson', data: datos(0) });
  map.addLayer({ id: 'aviones', type: 'fill-extrusion', source: 'aviones', paint: { 'fill-extrusion-color': '#FFFFFF', 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.95 } });
  if (RM) return;
  const t0 = performance.now() - 60000;
  setInterval(() => { if (document.hidden) return; const s = map.getSource('aviones'); if (s) s.setData(datos(performance.now() - t0)); }, 120);
}
/* ===== Piso real de la zona (TJ, 12 dic 2026: «el piso más que todo; cómo son las calles en Costa del Este») =====
   Datos: data/piso-cde.json, sacado de Overture/OpenStreetMap con /mnt/project-files/prototipos/mapa-3d/piso/piso.py. Guía de cómo es cada zona:
   /mnt/project-files/mapa/guia-piso-zonas-2026-12-12.md. Costa del Este según Street View (dic 2026): calzada de CONCRETO claro con juntas,
   avenidas de dos calzadas con mediana de césped y palmeras, bordillo pintado de amarillo, franja de césped con palmeras entre calle y acera,
   acera de concreto, pocas rayas pintadas (raya discontinua al centro) y pasos de cebra en los cruces. Anchos por carril ESTIMADO (3,4 m). */
const PISO_K = ['via', 'av', 'ter', 'res', 'serv'];
const metros = e => ['interpolate', ['exponential', 2], ['zoom'], 12, ['*', e, 0.0529], 22, ['*', e, 54.2]];  /* px por metro reales a 9° N (tesela de 512) */
const PISO_COL = n => ({ conc: n ? '#3B3833' : '#BDBAB2', asf: n ? '#2E2C2B' : '#6A6C70', acera: n ? '#3A3D43' : '#D3CEC3', verde: n ? '#1C2A20' : '#668A4C', amarillo: n ? '#6E5B2C' : '#E2B53E', bord: n ? '#4A4741' : '#E4E0D8', raya: n ? '#8E877A' : '#F4F2EC',
  cesped: n ? '#1D2D23' : '#79994F', cancha: n ? '#1F3326' : '#5E9447', tierra: n ? '#3A3127' : '#B39C7B', plaza: n ? '#3C3B39' : '#D9D3C7', parqueo: n ? '#34353A' : '#A7A6A1', pea: n ? '#45423D' : '#D8D1C2' });
function pintaPiso(n) {
  if (!map.getLayer('pCalle')) return; const C = PISO_COL(n);
  /* Pasto con matices (manchas grandes y pequeñas), dibujado una vez en un lienzo y repetido por MapLibre */
  const pasto = (nm, base, va, sem) => { nm += n ? 'N' : 'D'; if (map.hasImage(nm)) return nm; const W = 128, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), im = g.createImageData(W, W);
    const h = (x, y) => { let v = (x * 374761393 + y * 668265263 + sem * 1013) | 0; v = (v ^ (v >>> 13)) * 1274126177; return ((v ^ (v >>> 16)) >>> 0) / 4294967295; };
    const nz = (x, y, f) => { const X = x / f, Y = y / f, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, w = t => t * t * (3 - 2 * t), q = W / f, a = h(i % q, j % q), b = h((i + 1) % q, j % q), cc = h(i % q, (j + 1) % q), d = h((i + 1) % q, (j + 1) % q); return a + (b - a) * w(u) + (cc - a) * w(v) + (a - b - cc + d) * w(u) * w(v); };
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, m = 1 + va * ((nz(x, y, 64) - 0.5) * 1.3 + (nz(x, y, 16) - 0.5) * 0.7 + (h(x, y) - 0.5) * 0.5);
      im.data[k] = Math.min(255, base[0] * m * (n ? 0.3 : 1)); im.data[k + 1] = Math.min(255, base[1] * m * (n ? 0.3 : 1)); im.data[k + 2] = Math.min(255, base[2] * m * (n ? 0.34 : 1)); im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0); map.addImage(nm, g.getImageData(0, 0, W, W)); return nm; };
  map.setPaintProperty('pBase', 'fill-pattern', pasto('jardin', [118, 140, 88], 0.2, 11));
  map.setPaintProperty('pUso', 'fill-pattern', ['match', ['get', 'k'], 'cancha', pasto('cancha', [86, 138, 70], 0.07, 5), 'tierra', pasto('tierra', [176, 156, 124], 0.12, 9), 'plaza', pasto('plaza', [214, 208, 196], 0.04, 3), 'parqueo', pasto('parqueo', [160, 159, 154], 0.05, 4), pasto('cesped', [100, 136, 74], 0.16, 7)]);
  map.setPaintProperty('pAcera', 'line-color', C.acera); map.setPaintProperty('pVerde', 'line-color', C.verde);
  map.setPaintProperty('pBord', 'line-color', ['case', ['all', ['==', ['get', 'm'], 'c'], ['in', ['get', 'k'], ['literal', ['via', 'av', 'ter']]]], C.amarillo, C.bord]);
  map.setPaintProperty('pCalle', 'line-color', ['case', ['==', ['get', 'm'], 'c'], C.conc, C.asf]);
  map.setPaintProperty('pRaya', 'line-color', C.raya); map.setPaintProperty('pCebra', 'line-color', C.raya); map.setPaintProperty('pPea', 'line-color', C.pea);
  /* juntas del concreto: losas de ~4,5 m a lo largo, en una textura que MapLibre repite sobre la calle */
  const pat = (nm, col, juntas) => { if (map.hasImage(nm)) return nm; const c = document.createElement('canvas'); c.width = 24; c.height = 32; const g = c.getContext('2d');
    g.fillStyle = col; g.fillRect(0, 0, 24, 32); const im = g.getImageData(0, 0, 24, 32); let k = 7;
    for (let i = 0; i < im.data.length; i += 4) { k = (k * 16807) % 2147483647; const v = 1 + ((k / 2147483647) - 0.5) * (juntas ? 0.05 : 0.09); im.data[i] *= v; im.data[i + 1] *= v; im.data[i + 2] *= v; } g.putImageData(im, 0, 0);
    if (juntas) { g.fillStyle = n ? 'rgba(0,0,0,0.35)' : 'rgba(70,66,60,0.30)'; g.fillRect(0, 0, 1, 32); g.fillRect(0, 15.5, 24, 1); } map.addImage(nm, g.getImageData(0, 0, 24, 32)); return nm; };
  map.setPaintProperty('pCalle', 'line-pattern', ['case', ['==', ['get', 'm'], 'c'], pat('junta' + (n ? 'N' : 'D'), C.conc, true), pat('asfalto' + (n ? 'N' : 'D'), C.asf, false)]);
}
function ponPiso(piso) {
  const [a, b, c, d] = piso.caja, caja = { type: 'Polygon', coordinates: [[[a, b], [c, b], [c, d], [a, d], [a, b]]] };
  /* Dentro de la zona, las calles generales se apagan: manda el piso detallado */
  ['roads', 'aceras'].forEach(id => map.getLayer(id) && map.setFilter(id, ['!', ['within', caja]]));
  map.addSource('piso', { type: 'geojson', data: piso, maxzoom: 16, buffer: 64, tolerance: 0.2 });
  const Z = 13.2, op = ['interpolate', ['linear'], ['zoom'], Z, 0, Z + 0.8, 1], esCalle = ['in', ['get', 'k'], ['literal', PISO_K]];
  const VER = ['match', ['get', 'k'], 'via', 4, 'av', 3.5, 'ter', 3, 'res', 1.6, 0], ACE = ['match', ['get', 'k'], 'via', 2.5, 'av', 2.4, 'ter', 2, 'res', 1.6, 0.6];
  const L = { 'line-cap': 'butt', 'line-join': 'round' };
  map.addLayer({ id: 'pBase', type: 'fill', source: 'piso', minzoom: Z - 2, filter: ['==', ['get', 'k'], 'base'], paint: { 'fill-opacity': ['interpolate', ['linear'], ['zoom'], Z - 2, 0, Z - 1, 1] } }, 'aceras');
  map.addLayer({ id: 'pUso', type: 'fill', source: 'piso', minzoom: Z - 1, filter: ['in', ['get', 'k'], ['literal', ['cesped', 'cancha', 'tierra', 'plaza', 'parqueo']]], paint: { 'fill-opacity': ['interpolate', ['linear'], ['zoom'], Z - 1, 0, Z, 1] } }, 'aceras');
  map.addLayer({ id: 'pAcera', type: 'line', source: 'piso', minzoom: Z, filter: esCalle, layout: L, paint: { 'line-opacity': op, 'line-width': metros(['+', ['get', 'w'], ['*', 2, ['+', VER, ACE]]]) } });
  map.addLayer({ id: 'pVerde', type: 'line', source: 'piso', minzoom: Z, filter: ['all', esCalle, ['>', VER, 0]], layout: L, paint: { 'line-opacity': op, 'line-width': metros(['+', ['get', 'w'], ['*', 2, VER]]) } });
  map.addLayer({ id: 'pPea', type: 'line', source: 'piso', minzoom: Z + 1, filter: ['==', ['get', 'k'], 'pea'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-opacity': op, 'line-width': metros(['get', 'w']) } });
  map.addLayer({ id: 'pBord', type: 'line', source: 'piso', minzoom: Z, filter: esCalle, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-opacity': op, 'line-width': metros(['+', ['get', 'w'], 0.7]) } });
  map.addLayer({ id: 'pCalle', type: 'line', source: 'piso', minzoom: Z, filter: esCalle, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-opacity': op, 'line-width': metros(['get', 'w']) } });
  /* Raya discontinua: al centro en calles de doble sentido; entre carriles en calzadas de un sentido (avenidas y vías) */
  map.addLayer({ id: 'pRaya', type: 'line', source: 'piso', minzoom: 15.2, filter: ['all', ['in', ['get', 'k'], ['literal', ['via', 'av', 'ter']]], ['!=', ['get', 'p'], 1]], layout: { 'line-cap': 'butt' },
    paint: { 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15.2, 0, 16, 0.85], 'line-width': metros(0.15), 'line-dasharray': [20, 40] } });
  /* Pasos de cebra: franjas de 0,5 m paralelas a la calle (la línea cruza la calle y se pinta a trozos) */
  map.addLayer({ id: 'pCebra', type: 'line', source: 'piso', minzoom: 15.4, filter: ['==', ['get', 'k'], 'cebra'], layout: { 'line-cap': 'butt' },
    paint: { 'line-opacity': ['interpolate', ['linear'], ['zoom'], 15.4, 0, 16.2, 0.9], 'line-width': metros(3.2), 'line-dasharray': [0.16, 0.16] } });
  pintaPiso(NOCHE);
}
function pintaTema() {
  if (window.__fotoTema) setTimeout(window.__fotoTema, 0);
  const lu = $('#luna'); if (lu) lu.setAttribute('aria-checked', NOCHE ? 'true' : 'false');
  if (window.__m2080 && window.__m2080.getLayer('pisos')) window.__m2080.setPaintProperty('pisos', 'fill-extrusion-color', NOCHE ? '#FFE3A3' : '#F4FFF6');
  const lb = $('#lunab'); if (lb) { lb.innerHTML = NOCHE ? SOL_IC : LUNA_IC; lb.setAttribute('aria-label', NOCHE ? 'Ver el mapa de día' : 'Ver el mapa de noche'); }
  try { if (!map.getLayer('bld')) return; } catch (e) { return; }
  const n = NOCHE;
  map.setPaintProperty('bg', 'background-color', n ? '#172022' : '#DCE5E4');
  map.setPaintProperty('water', 'fill-color', n ? '#172022' : '#DCE5E4');
  ['satA', 'satN'].forEach(l => { if (map.getLayer(l)) { map.setPaintProperty(l, 'raster-brightness-max', n ? 0.26 : 1); map.setPaintProperty(l, 'raster-saturation', n ? -0.55 : -0.08); } });
  map.setPaintProperty('land', 'fill-color', ['match', ['get', 's'], ['forest', 'tree', 'grass', 'shrub', 'wetland'], n ? '#222A24' : '#E5EADF', n ? '#242021' : '#F3F1EC']);
  map.setPaintProperty('roads', 'line-color', n ? '#3A3436' : '#FBFAF7');
  /* Ciudad 3D: de noche es «hora azul» como el render oficial de Dieci (suelo gris azulado, calles más oscuras, agua azul profundo) */
  /* TJ (12 dic 2026): el día no debe verse blanco sino como un día real, y la noche no negra sino una noche real.
     Día: mar azul, concreto cálido, verde natural, asfalto. Noche: mar azul profundo, ciudad gris azulada, calles con tono de farol. */
  if (!/[?&]ciudad=0\b/.test(location.search)) {
    map.setPaintProperty('bg', 'background-color', n ? '#0E1E34' : '#2E6C8C'); map.setPaintProperty('water', 'fill-color', n ? '#0E1E34' : '#2E6C8C');
    map.setPaintProperty('land', 'fill-color', ['match', ['get', 's'], ['forest', 'tree', 'grass', 'shrub', 'wetland'], n ? '#1B2A21' : '#5F8C4B', n ? '#262C35' : '#A4A4A0']);
    /* Textura de suelo (TJ: «que se vea real todo»): concreto con manchas suaves y pasto con matices, como en una foto aérea o un render.
       Se dibuja una vez en un lienzo y MapLibre la repite en el suelo (fill-pattern, sin costo de cálculo). */
    const tx = (id, base, var1, sem) => { const nm = id + (n ? 'N' : 'D'); if (map.hasImage(nm)) return nm; const W = 128, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), im = g.createImageData(W, W);
      const h = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + sem) * 43758.5453; return v - Math.floor(v); };
      const nz = (x, y, f) => { const X = x / f, Y = y / f, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, w = t => t * t * (3 - 2 * t), a = h(i % (W / f), j % (W / f)), b = h((i + 1) % (W / f), j % (W / f)), cc = h(i % (W / f), (j + 1) % (W / f)), d = h((i + 1) % (W / f), (j + 1) % (W / f)); return a + (b - a) * w(u) + (cc - a) * w(v) + (a - b - cc + d) * w(u) * w(v); };
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, m = 1 + var1 * ((nz(x, y, 32) - 0.5) * 1.2 + (nz(x, y, 8) - 0.5) * 0.6 + (h(x, y) - 0.5) * 0.35);
        im.data[k] = Math.min(255, base[0] * m); im.data[k + 1] = Math.min(255, base[1] * m); im.data[k + 2] = Math.min(255, base[2] * m); im.data[k + 3] = 255; }
      g.putImageData(im, 0, 0); map.addImage(nm, g.getImageData(0, 0, W, W)); return nm; };
    if (!/[?&]ciudad=0\b/.test(location.search)) { try {
      map.setPaintProperty('land', 'fill-pattern', ['match', ['get', 's'], ['forest', 'tree', 'grass', 'shrub', 'wetland'], tx('sueloV', n ? [27, 42, 33] : [92, 136, 72], 0.22, 3.1), tx('sueloC', n ? [38, 44, 53] : [164, 163, 158], 0.06, 7.7)]); } catch (e) {} }
    map.setPaintProperty('roads', 'line-color', n ? '#3A3128' : '#45484D');
    pintaPiso(n);
  }
  cielo3d();
  if (map.getLayer('aceras')) map.setPaintProperty('aceras', 'line-color', n ? (!/[?&]ciudad=0\b/.test(location.search) ? '#3E434C' : '#2C2729') : (!/[?&]ciudad=0\b/.test(location.search) ? '#DCD7CC' : '#E6E2DA'));
  map.setPaintProperty('bld', 'fill-extrusion-color', ['interpolate', ['linear'], ['get', 'h'], 9, n ? '#3A3537' : '#F1EFEA', 60, n ? '#45403F' : '#E7E4DE', 180, n ? '#524C4A' : '#DAD7D0']);
  map.setLight({ anchor: 'map', position: [1.3, 210, 35], color: n ? '#C9D4E6' : '#FFF8EE', intensity: n ? 0.42 : 0.55 });
  if (map.getLayer('barcos')) map.setPaintProperty('barcos', 'fill-extrusion-color', n ? '#8C8682' : '#6A6562');
  if (map.getLayer('aviones')) map.setPaintProperty('aviones', 'fill-extrusion-color', n ? '#F4F2EE' : '#FFFFFF');
  if (map.getLayer('pistas')) map.setPaintProperty('pistas', 'fill-color', n ? '#3A3436' : '#D9D5CE');
  if (map.getLayer('losas')) map.setPaintProperty('losas', 'fill-extrusion-color', n ? '#5C5654' : '#FBFAF7');
  if (map.getLayer('modelo')) map.setPaintProperty('modelo', 'fill-extrusion-color', ['match', ['get', 'k'], 'n', n ? '#3B4650' : '#BFC8CD', 'p', n ? '#4A4442' : '#ECE6DC', 'v', n ? '#3F5A44' : '#7FA77F', 'w', n ? '#2F6F86' : '#8CC3D1', n ? '#E8D9BC' : '#F2EDE4']);
  if (map.getLayer('h3')) map.setPaintProperty('h3', 'fill-extrusion-color', ['match', ['get', 't'], 'puente', n ? '#6F6A66' : '#BDB7AE', 'bio', n ? '#5A524A' : '#E6DCCB', n ? '#4A4442' : '#E9E5DD']);
}
pintaTema();
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));


/* ===== Ciudad 3D propia (TJ, 12 dic 2026: «usemos el de nosotros y lo creemos como el de Google y mejor, como lo crean las personas») =====
   Prueba en Costa del Este y Santa María, activada con ?ciudad=3d (sin el parámetro el mapa queda igual que hoy).
   Todo propio y gratis: mismas huellas y alturas de siempre (OpenStreetMap/Overture + reglas de altura), dibujadas con three.js
   dentro de MapLibre (capa personalizada que comparte la profundidad con el resto del mapa).
   Qué agrega: fachadas con ventanas a escala (una ventana cada 3 m, un piso cada 3,5 m), vidrio que refleja el cielo, cubiertas,
   sombras reales según el sol, luz de cielo y árboles en parques y bordes de calle. Las torres TERO siguen siendo las verdes de siempre.
   Rapidez: toda la ciudad de la zona va en 3 piezas (paredes, techos, árboles), una sola textura dibujada en el teléfono (sin descargas). */
/* Cielo de la ciudad 3D: celeste de día, azul noche con horizonte más claro de noche (solo con ?ciudad=3d) */
function cielo3d() { const m = window.__m2080; if (!m || !m.setSky || !!/[?&]ciudad=0\b/.test(location.search)) return; const n = typeof NOCHE !== 'undefined' && NOCHE;
  try { m.setSky({ 'sky-color': n ? '#0F2350' : '#4F93D6', 'horizon-color': n ? '#4A6496' : '#D4E5F2', 'fog-color': n ? '#172440' : '#D9E4EC', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': n ? 0.7 : 0.45, 'fog-ground-blend': n ? 1 : 0.3, 'atmosphere-blend': 0 }); } catch (e) {} }
/* 0.38.0 (TJ, 12 dic 2026: «no es solo a las torres, es al mapa entero»): la caja cubre toda la ciudad */
/* Torres TERO de Costa del Este con su forma y materiales según los renders oficiales (Drive «Proyectos NEW», 12 dic 2026).
   Misma receta que Dieci, aplicada con parámetros (escala a cualquier proyecto nuevo con solo agregar su ficha aquí).
   Medidas de planta, podio y colores: ESTIMADO por lectura de renders; pisos: los de data/proyectos.json. */
const ESTILOS_TERO = {
  /* Lectura de renders oficiales (ESTIMADO): vidrio = tinte del muro cortina de día; acentoCada = cada cuántos pisos va el plafón de madera/acento */
  madero: { vol: [{ w: 36, d: 16, r: 1 }, { w: 16, d: 20, r: 1, dy: -17 }], losa: '#D6C6A8', vidrio: '#56636E', bar: 'vidrio', acento: '#B07A45', acentoCada: 2, corona: '#2B2B2B', remate: { tipo: 'lado', pisos: 2, paso: 2, techo: 'pergola' }, podio: { pisos: 4, w: 38, d: 26, color: '#6E4E3A' }, plantas: 0 },
  aurum: { vol: [{ w: 48, d: 16, r: 2, onda: true }], losa: '#F2F0EC', vidrio: '#4A4F55', bar: 'vidrio', corona: '#9A5A30', remate: { tipo: 'lado', pisos: 2, paso: 3, techo: 'alero' }, podio: { pisos: 5, w: 56, d: 30, color: '#A3927F' }, plantas: 0.05 },
  'generation-tower': { vol: [{ w: 16, d: 40, r: 1, dx: -10, dy: 12, hf: 0.86 }, { w: 16, d: 38, r: 1, dx: 8, dy: -12, rot: -37, remate: { tipo: 'lado', pisos: 8, paso: 3 } }], losa: '#6F93BE', vidrio: '#7FA3CF', bar: 'no', vuelo: 0, corona: '#7FA3CF', remate: {}, podio: { pisos: 7, w: 60, d: 56, color: '#3A3D42' }, plantas: 0 },
  /* Ipanema: 2 torres (Directorio de plantas p. 2, Mallol Arquitectos, nota de prensa); Torre 1 al ESTE hasta nivel 20, Torre 2 hasta 23; podio PB+100+200 */
  ipanema: { vol: [{ w: 16, d: 32, r: 8, dx: 20, dy: 2, hf: 0.87, onda: true, panza: 0.14 }, { w: 16, d: 32, r: 8, dx: -20, dy: -2, onda: true, panza: 0.14 }], losa: '#F4F1EA', vidrio: '#3A4450', bar: 'vidrio', remate: { tipo: 'arco', pisos: 10, paso: 1.2 }, podio: { pisos: 3, w: 64, d: 44, color: '#E8E2D6' }, plantas: 0.25 },
  bioma: { vol: [{ w: 22, d: 60, r: 3 }], losa: '#F1EEE8', vidrio: '#3E4A55', bar: 'vidrio', vuelo: 0.8, zigzag: 0, anillos: 7, remate: { tipo: 'lado', pisos: 6, paso: 9, techo: 'pergola' }, corona: '#F1EEE8', podio: { pisos: 6, w: 70, d: 50, color: '#ECE7DF' }, plantas: 0.1 }
};
const CIUDAD3D = { caja: [-79.62, 8.88, -79.30, 9.12], origen: [-79.4595, 9.02] };
function ciudad3d(map, feats, land, opts) {
  const T0 = performance.now();
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const hor = f => fetch(BASE + 'data/' + f);
  const pide = Promise.all([hor('dieci-horneado.json').then(r => r.json()), hor('dieci-horneado.bin').then(r => r.arrayBuffer())]).catch(() => null);
  /* Relieve real (TJ, 12 dic 2026: «las montañas, que se vea real todo»): SRTM de la NASA (AWS Terrain Tiles), cuadrícula de ~120 m, con la ciudad aplanada */
  const pideRel = Promise.all([hor('relieve.json').then(r => r.json()), hor('relieve.bin').then(r => r.arrayBuffer())]).catch(() => null);
  return Promise.all([import(THREE_URL), pide]).then(([THREE, HD]) => {
    if (HD && opts) { const tl = new THREE.TextureLoader(); tl.setCrossOrigin('anonymous'); const base = (/* El script de ESTE mapa (no el de TeroMapa3D, que también viene del repo): con el otro las texturas de Dieci no cargaban y se veía negra */ document.querySelector('script[src*="teroliving-mapa@"][src*="tero-2080.js"]') || {}).src;
      const url = f => base ? base.replace(/tero-2080\.js.*$/, 'data/' + f) : 'data/' + f;
      /* 0.46.0: se baja solo la textura del tema actual (antes las dos juntas, 3,6 MB) y la otra cuando se pide; mientras llega, Dieci no se ve negra */
      const texP = [null, null], pideTex = k => texP[k] || (texP[k] = new Promise(res => tl.load(url(k ? 'dieci-dia.jpg' : 'dieci-tarde.jpg'), res, undefined, () => { texP[k] = null; res(null); })));
      opts.horneado = { ll: [-79.46749, 9.01161], j: HD[0], bin: HD[1], pideTex }; }
    const O = maplibregl.MercatorCoordinate.fromLngLat(CIUDAD3D.origen, 0), M = O.meterInMercatorCoordinateUnits();
    const kx = 111320 * Math.cos(CIUDAD3D.origen[1] * Math.PI / 180), ky = 110570;
    const loc = p => [(p[0] - CIUDAD3D.origen[0]) * kx, (p[1] - CIUDAD3D.origen[1]) * ky];
    /* Puente con el mapa para encender pisos de las torres con forma propia (las dibuja three.js, no MapLibre) */
    const uFoco = { value: new THREE.Vector4(0, 0, 0, -1) }, uSel = { value: new THREE.Vector2(-1, -1) }, uApaga = { value: 0 }, uFocoA = { value: new THREE.Vector3(0, 0, 0) }; let tApaga = 0;
    window.__pisos3d = { foco: (ll, r, z) => { const q = loc(ll); uFoco.value.set(q[0], q[1], r, z); map.triggerRepaint(); }, sel: (b, t) => { uSel.value.set(b, t); map.triggerRepaint(); }, off: () => { uFoco.value.set(0, 0, 0, -1); uSel.value.set(-1, -1); map.triggerRepaint(); },
      /* Protagonista (TJ, 12 dic 2026): al elegir una torre, el resto de la ciudad se aclara y pierde color (como niebla), la torre queda nítida y a todo color */
      apaga: (ll, r, on) => { if (ll) { const q = loc(ll); uFocoA.value.set(q[0], q[1], r); } cancelAnimationFrame(tApaga); const a0 = uApaga.value, a1 = on ? 1 : 0, t0 = performance.now(), d = RM ? 1 : 900;
        const paso = t => { const k = Math.min(1, (t - t0) / d), e = k * k * (3 - 2 * k); uApaga.value = a0 + (a1 - a0) * e; map.triggerRepaint(); if (k < 1) tApaga = requestAnimationFrame(paso); }; tApaga = requestAnimationFrame(paso); } };
    /* Generador pseudoaleatorio fijo: cada edificio sale siempre igual */
    const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };

    /* Máscara de fachada para un módulo de 3 m × 3,5 m: R = vidrio, G = degradado del vidrio (reflejo de cielo arriba), B = losa.
       El color sale de cada edificio (marco y vidrio propios), así una sola textura sirve para toda la ciudad. */
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const g = cv.getContext('2d');
    g.fillStyle = 'rgb(0,0,0)'; g.fillRect(0, 0, 64, 128);
    for (let y = 14; y < 112; y++) { const t = (y - 14) / 98, gv = Math.round(235 - 190 * Math.pow(t, 0.8)); g.fillStyle = 'rgb(255,' + gv + ',0)'; g.fillRect(5, y, 54, 1); }
    g.fillStyle = 'rgb(0,0,0)'; g.fillRect(31, 14, 2, 98);
    g.fillStyle = 'rgb(0,0,255)'; g.fillRect(0, 116, 64, 12);
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = 4; tex.minFilter = THREE.LinearMipmapLinearFilter;
    /* Paletas reales de Panamá: marcos claros (blanco, crema, gris) y vidrio azul grisáceo, verde, bronce u oscuro */
    const MARCO = [[0.95, 0.94, 0.92], [0.93, 0.89, 0.83], [0.86, 0.86, 0.85], [0.79, 0.76, 0.72], [0.97, 0.97, 0.96], [0.36, 0.38, 0.40], [0.58, 0.55, 0.51], [0.22, 0.23, 0.25]];
    const VIDRIO = [[0.37, 0.48, 0.57], [0.43, 0.54, 0.53], [0.48, 0.42, 0.35], [0.26, 0.30, 0.34], [0.50, 0.64, 0.75], [0.33, 0.43, 0.50], [0.18, 0.30, 0.50], [0.22, 0.40, 0.38], [0.46, 0.36, 0.24]];
    const PM = [0.22, 0.16, 0.15, 0.12, 0.13, 0.08, 0.08, 0.06], PV = [0.2, 0.12, 0.08, 0.12, 0.1, 0.1, 0.14, 0.08, 0.06];  /* más variedad: concreto medio, grafito, vidrio azul profundo, verde y bronce */
    const elige = (w, r) => { let a = 0; for (let k = 0; k < w.length; k++) { a += w[k]; if (r < a) return k; } return w.length - 1; };
    /* Paredes y techos de todos los edificios de la zona en dos geometrías */
    const P = [], N = [], UV = [], C = [], R = [], RN = [], RC = [];
    const CG = [], TP = [], TG = [];
    const LS = [], LN = [], LC = [], GS = [], GN = [];   // losas de balcón y barandas de vidrio de toda la ciudad
    feats.forEach((f, i) => {
      const H = f.properties.h, B = f.properties.b || 0, ring = f.geometry.coordinates[0].map(loc), n = ring.length - 1;
      if (n < 3) return;
      let area = 0; for (let k = 0; k < n; k++) area += ring[k][0] * ring[k + 1][1] - ring[k + 1][0] * ring[k][1];
      const sg = area > 0 ? 1 : -1, cf = MARCO[elige(PM, rnd(i + 1))], cgl = VIDRIO[elige(PV, rnd(i * 3 + 7))], seed = rnd(i * 17 + 3) * 97;
      /* Bajo (menos de 20 m): más opaco y claro, ventanas pequeñas; torre: vidrio dominante */
      const bajo = H < 20, c = cf;
      let u = 0;
      for (let k = 0; k < n; k++) {
        const a = ring[k], b = ring[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.2) continue;
        const nx = sg * (b[1] - a[1]) / L, ny = -sg * (b[0] - a[0]) / L, u0 = u / 3, u1 = (u + L) / 3, v0 = B / 3.5, v1 = H / 3.5;
        const q = [[a[0], a[1], B, u0, v0], [b[0], b[1], B, u1, v0], [b[0], b[1], H, u1, v1], [a[0], a[1], B, u0, v0], [b[0], b[1], H, u1, v1], [a[0], a[1], H, u0, v1]];
        q.forEach(v => { P.push(v[0], v[1], v[2]); N.push(nx, ny, 0); UV.push(v[3], v[4]); C.push(c[0], c[1], c[2]); CG.push(cgl[0], cgl[1], cgl[2], seed); TP.push(H / 3.5); TG.push((b[0] - a[0]) / L, (b[1] - a[1]) / L, 0); });
        u += L;
      }
      /* Balcones de toda la ciudad (misma receta que Dieci): en torres de 30 m o más, losa clara que sobresale 0,8 m en cada piso
         y, en la mitad de ellas (residenciales), baranda de vidrio azul. De noche, el canto de la losa lleva LED en parte de las torres. */
      if (H >= 30 && n <= 40) {
        const off = d => ring.slice(0, n).map((p0, k) => { const pa = ring[(k - 1 + n) % n], pb = ring[k + 1];
          const e1 = [p0[0] - pa[0], p0[1] - pa[1]], e2 = [pb[0] - p0[0], pb[1] - p0[1]], l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
          const n1 = [sg * e1[1] / l1, -sg * e1[0] / l1], n2 = [sg * e2[1] / l2, -sg * e2[0] / l2]; let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
          const k_ = Math.min(2.5, 1 / Math.max(0.4, mx * n1[0] + my * n1[1])); return [p0[0] + mx * d * k_, p0[1] + my * d * k_]; });
        const R0 = off(0.0), R1 = off(0.8), Rg = off(0.7), balc = rnd(i * 29 + 5) < 0.55, led = rnd(i * 41 + 9) < 0.35 ? 1 : 0;
        const lc = [Math.min(1, cf[0] * 1.03 + 0.04), Math.min(1, cf[1] * 1.03 + 0.04), Math.min(1, cf[2] * 1.03 + 0.04)];
        for (let z = Math.max(B, 3.5) + 3.5; z < H - 1.5; z += 3.5) {
          for (let k = 0; k < n; k++) { const k2 = (k + 1) % n, a1 = R1[k], b1 = R1[k2], a0 = R0[k], b0 = R0[k2];
            const L = Math.hypot(b1[0] - a1[0], b1[1] - a1[1]); if (L < 0.3) continue; const nx = sg * (b1[1] - a1[1]) / L, ny = -sg * (b1[0] - a1[0]) / L;
            [[a1, z - 0.38], [b1, z - 0.38], [b1, z], [a1, z - 0.38], [b1, z], [a1, z]].forEach(v => { LS.push(v[0][0], v[0][1], v[1]); LN.push(nx, ny, 0); LC.push(lc[0], lc[1], lc[2], led); });
            [[a0, z], [b0, z], [b1, z], [a0, z], [b1, z], [a1, z]].forEach(v => { LS.push(v[0][0], v[0][1], v[1]); LN.push(0, 0, 1); LC.push(lc[0], lc[1], lc[2], 0); });
            if (balc) { const ag = Rg[k], bg = Rg[k2]; [[ag, z], [bg, z], [bg, z + 1.1], [ag, z], [bg, z + 1.1], [ag, z + 1.1]].forEach(v => { GS.push(v[0][0], v[0][1], v[1]); GN.push(nx, ny, 0); }); }
          }
        }
      }
      /* Techo: triangulación del polígono (sirve para formas cóncavas) */
      const pts = ring.slice(0, n).map(p => new THREE.Vector2(p[0], p[1])), tri = THREE.ShapeUtils.triangulateShape(pts, []);
      const rc = bajo ? [0.93, 0.92, 0.9] : [0.86, 0.86, 0.85];
      tri.forEach(tt => tt.forEach(j => { R.push(pts[j].x, pts[j].y, H); RN.push(0, 0, 1); RC.push(rc[0], rc[1], rc[2]); }));
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setAttribute('cf', new THREE.Float32BufferAttribute(C, 3)); geo.setAttribute('cg', new THREE.Float32BufferAttribute(CG, 4)); geo.setAttribute('tp', new THREE.Float32BufferAttribute(TP, 1)); geo.setAttribute('tg', new THREE.Float32BufferAttribute(TG, 3));
    const geoR = new THREE.BufferGeometry();
    geoR.setAttribute('position', new THREE.Float32BufferAttribute(R, 3)); geoR.setAttribute('normal', new THREE.Float32BufferAttribute(RN, 3)); geoR.setAttribute('color', new THREE.Float32BufferAttribute(RC, 3));

    /* Árboles: copas redondeadas en parques y zonas verdes de la caja (posiciones fijas, no aleatorias en cada carga) */
    const arb = [], [x0, y0, x1, y1] = CIUDAD3D.caja;
    /* Con la ciudad entera hay topes de árboles y faroles: se reparten primero cerca de las torres TERO (lo que la gente mira de cerca) */
    const focos = (opts && opts.torres || []).map(t => t.geometry.coordinates[0][0]).concat(opts && opts.modelo && opts.modelo.length ? [opts.modelo[0].geometry.coordinates[0][0]] : []);
    const cerca = c => { let d = 1e9; focos.forEach(q => { d = Math.min(d, Math.hypot(c[0] - q[0], c[1] - q[1])); }); return d; };
    const primero = g => g.type === 'LineString' ? g.coordinates[0] : g.type === 'MultiLineString' || g.type === 'Polygon' ? g.coordinates[0][0] : g.coordinates[0][0][0];
    const porCercania = fs => fs.map(f => [cerca(primero(f.geometry)), f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    porCercania(land.features.filter(f => ['forest', 'tree', 'grass', 'shrub', 'park'].includes(f.properties.s))).forEach((f, fi) => {
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
      polys.forEach(pc => { const r = pc[0]; let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; r.forEach(p => { bx0 = Math.min(bx0, p[0]); by0 = Math.min(by0, p[1]); bx1 = Math.max(bx1, p[0]); by1 = Math.max(by1, p[1]); });
        if (bx1 < x0 || bx0 > x1 || by1 < y0 || by0 > y1) return;
        const paso = 0.00018; let k = 0;
        for (let x = Math.max(bx0, x0); x < Math.min(bx1, x1); x += paso) for (let y = Math.max(by0, y0); y < Math.min(by1, y1); y += paso) {
          k++; const jx = x + (rnd(fi * 7 + k) - 0.5) * paso, jy = y + (rnd(fi * 13 + k) - 0.5) * paso;
          if (inRing([jx, jy], r) && arb.length < 9000) arb.push(loc([jx, jy]).concat(4 + rnd(k) * 5)); } });
    });
    /* Árboles de calle: uno cada ~14 m a ambos lados de avenidas y calles principales (aceras arboladas, como en Costa del Este) */
    const arbP = [];
    /* Calles para árboles y faroles: donde hay piso detallado (Costa del Este) se usan sus calles reales, con ancho por carril y medianas;
       en el resto, las calles generales. Costa del Este (Street View, dic 2026): palmeras altas en franjas de césped a ambos lados y en las medianas. */
    const PZ = opts && opts.piso && opts.piso.caja, enPZ = c => PZ && c[0] > PZ[0] && c[0] < PZ[2] && c[1] > PZ[1] && c[1] < PZ[3];
    const KC = { via: 'trunk', av: 'primary', ter: 'tertiary', res: 'residential' }, VERJA = { via: 4, av: 3.5, ter: 3, res: 1.6 };
    const callesA = opts && opts.calles ? opts.calles.features.filter(f => !enPZ(primero(f.geometry))).map(f => ({ f, c: f.properties.c, off: null, palma: ['trunk', 'primary'].includes(f.properties.c) }))
      .concat(PZ ? opts.piso.features.filter(f => KC[f.properties.k]).map(f => ({ f, c: KC[f.properties.k], off: f.properties.w / 2 + VERJA[f.properties.k] / 2, offF: f.properties.w / 2 + 0.7, palma: f.properties.m === 'c', u: f.properties.u })) : []) : [];
    if (opts && opts.calles) porCercania(callesA.filter(o => ['primary', 'secondary', 'tertiary', 'trunk'].includes(o.c)).map(o => Object.assign(o.f, { _o: o }))).forEach((f, fi) => {
      const o = f._o, ls = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [];
      const off = o.off != null ? o.off : f.properties.c === 'trunk' ? 17 : f.properties.c === 'primary' ? 12 : 9, dest = o.palma ? arbP : arb;
      ls.forEach(l => { let resto = 0; for (let k = 0; k < l.length - 1; k++) { const a = l[k], b = l[k + 1];
        if ((a[0] < x0 || a[0] > x1 || a[1] < y0 || a[1] > y1)) continue;
        const A = loc(a), B = loc(b), L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 1) continue; const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
        for (let d = resto; d < L; d += 12) { [1, -1].forEach(sd => { if (dest.length < 18000) dest.push([A[0] + ux * d - uy * off * sd, A[1] + uy * d + ux * off * sd, 3.5 + rnd(fi * 31 + d) * 2.5]); }); }
        resto = (resto + 12 - (L % 12)) % 12; } });
    });
    /* Sombras de las torres TERO y de Dieci: piezas invisibles que solo proyectan sombra (las torres se siguen viendo como siempre) */
    const S = [];
    if (opts && opts.torres) opts.torres.forEach(t => { const r = t.geometry.coordinates[0], p0 = r[0]; if (p0[0] < x0 || p0[0] > x1 || p0[1] < y0 || p0[1] > y1) return;
      const ring = r.map(loc), n = ring.length - 1, H = t.properties.h;
      for (let k = 0; k < n; k++) { const a = ring[k], b = ring[k + 1]; [[a, 0], [b, 0], [b, H], [a, 0], [b, H], [a, H]].forEach(v => S.push(v[0][0], v[0][1], v[1])); }
      const pts = ring.slice(0, n).map(q => new THREE.Vector2(q[0], q[1])); THREE.ShapeUtils.triangulateShape(pts, []).forEach(tt => tt.forEach(j => S.push(pts[j].x, pts[j].y, H))); });
    const geoS = new THREE.BufferGeometry(); geoS.setAttribute('position', new THREE.Float32BufferAttribute(S, 3)); geoS.computeVertexNormals();
    const sombraTero = new THREE.Mesh(geoS, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); sombraTero.castShadow = true;
    const copa = new THREE.IcosahedronGeometry(1, 1); { const pa = copa.attributes.position; for (let i = 0; i < pa.count; i++) { const k = 0.82 + 0.3 * rnd(Math.round(pa.getX(i) * 50) * 7 + Math.round(pa.getY(i) * 50) * 131 + Math.round(pa.getZ(i) * 50) * 17);  /* por posición: los vértices repetidos se mueven igual (sin grietas) */ pa.setXYZ(i, pa.getX(i) * k, pa.getY(i) * k, pa.getZ(i) * k); } copa.computeVertexNormals(); const nn = copa.attributes.normal, vv = new THREE.Vector3(); for (let i = 0; i < pa.count; i++) { vv.set(pa.getX(i), pa.getY(i), pa.getZ(i)).normalize(); nn.setXYZ(i, vv.x, vv.y, vv.z); } }  /* normales de esfera: copa redonda y suave */ copa.translate(0, 0, 1.2); copa.scale(1, 1, 0.85);
    const tronco = new THREE.CylinderGeometry(0.12, 0.16, 1.4, 5); tronco.rotateX(Math.PI / 2); tronco.translate(0, 0, 0.7);
    const matA = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, color: 0xFFFFFF, roughness: 0.9, flatShading: false });
    /* Follaje: la parte baja de la copa más oscura (sombra propia) y la alta con brillo de sol, como en los renders */
    matA.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZc = position.z;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vZc;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= 0.55 + 0.6 * smoothstep(0.4, 2.0, vZc);'); };
    const arboles = new THREE.InstancedMesh(copa, matA, arb.length);
    const m4 = new THREE.Matrix4(), qz = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color();
    arb.forEach((a, i) => { const s = a[2]; ps.set(a[0], a[1], 0); sc.set(s * 0.55, s * 0.55, s * 0.8); qz.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rnd(i) * 6.28);
      m4.compose(ps, qz, sc); arboles.setMatrixAt(i, m4); col.setHSL(0.25 + rnd(i * 3) * 0.07, 0.38 + rnd(i * 5) * 0.14, 0.30 + rnd(i * 11) * 0.08); arboles.setColorAt(i, col); });

    /* Materiales: fachada con reflejo (ambiente de cielo), techos mate */
    const uNoche = { value: 0 }, uCam = { value: new THREE.Vector3() }, uTiempo = { value: 0 };
    const CUARTO = `
/* Cuarto detrás de cada ventana (técnica de «interior mapping»): el rayo de la cámara entra por el vidrio y choca con el piso, techo,
   paredes y muebles de un cuarto de W x H x D metros que no existe como geometría. Se ve en 3D y cambia con el ángulo, sin costo de modelos. */
uniform vec3 uCam;
vec3 cuartoC(vec2 uvc, vec3 P, vec3 N, vec3 T, float W, float H, float D, float sd, float lit) {
  vec3 V = normalize(P - uCam);
  vec3 d = vec3(dot(V, T), V.z, -dot(V, N)); d.z = max(d.z, 0.05);
  vec3 p = vec3(fract(uvc.x) * W, fract(uvc.y) * H, 0.);
  float dx = abs(d.x) < 1e-4 ? 1e-4 : d.x, dy = abs(d.y) < 1e-4 ? 1e-4 : d.y;
  float tx = (d.x > 0. ? W - p.x : -p.x) / dx, ty = (d.y > 0. ? H - p.y : -p.y) / dy, tz = D / d.z;
  float t = min(tx, min(ty, tz)); vec3 h = p + d * t;
  float r1 = hs(vec2(sd, 1.7)), r2 = hs(vec2(sd, 5.3)), r3 = hs(vec2(sd, 9.1));
  vec3 pared = mix(vec3(0.84, 0.78, 0.68), vec3(0.72, 0.73, 0.74), step(0.6, r1)); pared = mix(pared, vec3(0.50, 0.38, 0.27), step(0.86, r1));
  vec3 col;
  if (t == tz) { col = pared;
    if (h.y < 0.85 && h.x > W * 0.15 && h.x < W * 0.85) col = mix(vec3(0.78, 0.72, 0.62), vec3(0.24, 0.21, 0.19), step(0.5, r2)) * (h.y < 0.42 ? 0.75 : 1.);
    else if (h.y > 1.25 && h.y < 2.05 && abs(h.x - W * 0.5) < W * 0.2) col = r3 > 0.5 ? vec3(0.04) : vec3(0.36, 0.24, 0.16);
  } else if (t == tx) { col = pared * 0.82; if (h.y < 2.1 && h.z > D * 0.55 && h.z < D * 0.85) col = vec3(0.40, 0.30, 0.22); }
  else if (d.y < 0.) { col = mix(vec3(0.40, 0.28, 0.18), vec3(0.78, 0.75, 0.70), step(0.5, r3));
    if (abs(h.x - W * 0.5) < W * 0.22 && abs(h.z - D * 0.45) < D * 0.16) col = vec3(0.28, 0.23, 0.20); }
  else col = vec3(0.93, 0.91, 0.87);
  vec3 lp = vec3(W * 0.5, H - 0.12, D * 0.5); float dl = length(h - lp);
  float luz = lit * (0.30 + 2.4 / (1. + dl * dl * 0.55)) + (1. - lit) * 0.035;
  if (t == ty && d.y > 0. && length(h.xz - lp.xz) < 0.32) luz += lit * 5.;
  return col * luz * (1. - 0.3 * h.z / D);
}`;
    const matF = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: tex, roughness: 0.9, metalness: 0.0, envMapIntensity: 0.3 });
    /* Sombreado de fachada: marco + vidrio del edificio, losa marcada, planta baja vidriada más oscura, remate macizo en los últimos
       pisos y, de noche, ventanas encendidas al azar (fijas por edificio) */
    matF.onBeforeCompile = sh => {
      sh.uniforms.uNoche = uNoche; sh.uniforms.uCam = uCam;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 cf; attribute vec4 cg; attribute float tp; attribute vec3 tg; varying vec3 vCf; varying vec4 vCg; varying float vTp; varying vec3 vPosL; varying vec3 vNl; varying vec3 vTg;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCf = pow(cf, vec3(2.2)); vCg = vec4(pow(cg.rgb, vec3(2.2)), cg.a); vTp = tp; vPosL = position; vNl = normal; vTg = tg;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche; varying vec3 vCf; varying vec4 vCg; varying float vTp; varying vec3 vPosL; varying vec3 vNl; varying vec3 vTg; float vidr = 0., gradN = 0.;\nfloat hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }' + CUARTO)
        .replace('#include <map_fragment>', `vec4 mk = texture2D(map, vMapUv); float glass = mk.r, grad = mk.g, slab = mk.b;
          bool remate = vMapUv.y > vTp - 0.8 && vTp > 6.; bool base = vMapUv.y < 1.;
          /* Realismo (TJ, 12 dic 2026: «que se vea vida real, los edificios»): en Panamá la mayoría de las torres altas son de muro cortina.
             55 % de las torres de más de 15 pisos se vuelven vidrio casi completo (solo queda la losa), con vidrio más profundo. */
          float cw = step(0.45, hs(vec2(vCg.a, 3.3))) * step(15., vTp); glass = mix(glass, max(glass, 1. - slab * 0.9), cw);
          vec3 gcol = mix(vCg.rgb, vec3(0.09, 0.16, 0.25), 0.55) * mix(0.55 + 0.45 * grad, 0.45 + 0.35 * grad, cw);  /* vidrio azul profundo como en los renders */  /* vidrio más profundo (como los renders): contraste con las losas claras */
          vec3 col = mix(vCf, gcol, glass); col = mix(col, mix(vCf * 0.84, vCg.rgb * 0.55 + 0.12, cw), slab * 0.85);
          if (remate) { col = vCf * 0.97; glass = 0.; }
          if (base) col = mix(col, vec3(0.20, 0.22, 0.24), glass * 0.75);
          /* Oclusión de contacto: el pie de cada edificio se oscurece suave (como la luz rebotada en un render) */
          col *= 0.6 + 0.4 * smoothstep(0., 2.2, vMapUv.y);
          col = mix(col, mix(vCf * 0.32, vec3(0.035, 0.07, 0.16), glass), uNoche);
          diffuseColor.rgb = col; vidr = glass; gradN = grad;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.9, mix(0.5, 0.18, uNoche), vidr);')
        /* Vidrio de la ciudad de día: reflejo de cielo azul que crece al mirar de lado (como en las fotos reales), sin volverse blanco */
        .replace('#include <opaque_fragment>', 'if (abs(vNl.z) < 0.5) { float vdC = vidr * (1. - uNoche); float frC = pow(1. - abs(dot(normalize(vNl), normalize(uCam - vPosL))), 2.); vec3 cieloC = mix(vec3(0.13, 0.25, 0.42), vec3(0.48, 0.64, 0.84), frC) * (0.8 + 0.35 * smoothstep(0., 170., vPosL.z)) * (0.94 + 0.12 * hs(floor(vPosL.xy / 6.) + floor(vPosL.z / 7.))); outgoingLight = mix(outgoingLight, mix(outgoingLight * 0.7, cieloC, 0.12 + 0.55 * frC), vdC * 0.85); }\n#include <opaque_fragment>')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float fw = fwidth(vMapUv.y), rr = hs(floor(vMapUv) + vCg.a);
          float on = step(0.6, rr) * (0.45 + 0.55 * hs(floor(vMapUv) * 3.1 + vCg.a)) * vidr * uNoche;
          vec3 calido = mix(vec3(1.0, 0.55, 0.26), vec3(1.0, 0.78, 0.55), hs(floor(vMapUv) * 1.7 + vCg.a));
          float litR = uNoche > 0.5 ? step(0.82, rr) : 1.;
          vec3 room = cuartoC(vMapUv, vPosL, vNl, vTg, 3., 3.5, 4.5, floor(vMapUv.x) * 7.1 + floor(vMapUv.y) * 13.7 + vCg.a, litR);
          float lejos = smoothstep(0.12, 0.45, fw); room = mix(room, vec3(0.55, 0.48, 0.40) * (litR * 0.75 + 0.01), lejos);
          vec3 tinte = mix(calido, vec3(1.0, 0.85, 0.7), 0.3) * (0.7 + 0.3 * hs(floor(vMapUv) * 3.1 + vCg.a));
          if (abs(vNl.z) < 0.5) totalEmissiveRadiance += vidr * room * mix(vec3(0.16), tinte * 0.95, uNoche);`);
    };
    const matR = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: 0.9 });
    const muros = new THREE.Mesh(geo, matF), techos = new THREE.Mesh(geoR, matR);
    /* Losas y barandas de la ciudad */
    const geoL = new THREE.BufferGeometry(); geoL.setAttribute('position', new THREE.Float32BufferAttribute(LS, 3)); geoL.setAttribute('normal', new THREE.Float32BufferAttribute(LN, 3)); geoL.setAttribute('lc', new THREE.Float32BufferAttribute(LC, 4));
    const matL = new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide });
    matL.onBeforeCompile = sh => { sh.uniforms.uNoche = uNoche; sh.uniforms.uFoco = uFoco; sh.uniforms.uSel = uSel;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 lc; varying vec4 vLc; varying vec3 vPl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLc = vec4(pow(lc.rgb, vec3(2.2)), lc.a); vPl = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche; uniform vec4 uFoco; uniform vec2 uSel; varying vec4 vLc; varying vec3 vPl;')
        .replace('#include <map_fragment>', 'diffuseColor.rgb = vLc.rgb * mix(1., 0.55, uNoche);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat cant = step(abs(normal.z), 0.5); totalEmissiveRadiance += uNoche * (vLc.a * vec3(1.0, 0.80, 0.55) * 1.4 + cant * vec3(0.035, 0.04, 0.05));  /* de noche solo brillan los LED de algunos balcones, como en los renders */\nfloat fo = step(length(vPl.xy - uFoco.xy), uFoco.z); float sl = fo * step(uSel.x - 0.6, vPl.z) * step(vPl.z, uSel.y + 0.6); totalEmissiveRadiance += fo * step(vPl.z, uFoco.w) * cant * vec3(1.0, 0.55, 0.2) * 0.35 + sl * vec3(1.0, 0.72, 0.22) * 1.2;'); };
    const losasC = new THREE.Mesh(geoL, matL); losasC.castShadow = true; losasC.receiveShadow = true;
    const geoG = new THREE.BufferGeometry(); geoG.setAttribute('position', new THREE.Float32BufferAttribute(GS, 3)); geoG.setAttribute('normal', new THREE.Float32BufferAttribute(GN, 3));
    const matG = new THREE.MeshStandardMaterial({ color: 0x8CB3DA, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
    matG.onBeforeCompile = sh => { sh.uniforms.uNoche = uNoche; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uNoche * vec3(0.04, 0.09, 0.2);'); };
    const barandasC = new THREE.Mesh(geoG, matG);
    [muros, techos, arboles].forEach(o => { o.castShadow = true; o.receiveShadow = true; });
    arboles.receiveShadow = false;
    /* Suelo que solo recibe sombra (el color del suelo sigue siendo el del mapa) */
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.ShadowMaterial({ opacity: 0.34, side: THREE.DoubleSide })); suelo.position.z = 0.15; suelo.receiveShadow = true;

    const escena = new THREE.Scene();
    escena.add(muros, techos, arboles, suelo, sombraTero, losasC, barandasC);
    /* Mar con calidad de render (TJ, 12 dic 2026: «llevar el mapa al máximo nivel»): superficie que refleja el cielo (más al mirar de lado),
       con oleaje fino que rompe el reflejo. Va sobre el agua del mapa; de noche refleja el cielo azul profundo. */
    if (opts && opts.agua) { const WP = [];
      opts.agua.features.forEach(f => { const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
        polys.forEach(pc => { try { const cont = pc[0].slice(0, -1).map(q => { const v = loc(q); return new THREE.Vector2(v[0], v[1]); }), hol = pc.slice(1).map(h => h.slice(0, -1).map(q => { const v = loc(q); return new THREE.Vector2(v[0], v[1]); }));
          const all = cont.concat(...hol); THREE.ShapeUtils.triangulateShape(cont, hol).forEach(tt => tt.forEach(j => WP.push(all[j].x, all[j].y, 0.25))); } catch (e) {} }); });
      const gW = new THREE.BufferGeometry(); gW.setAttribute('position', new THREE.Float32BufferAttribute(WP, 3)); const nW = new Float32Array(WP.length); for (let i = 2; i < nW.length; i += 3) nW[i] = 1; gW.setAttribute('normal', new THREE.BufferAttribute(nW, 3));
      const matW = new THREE.MeshStandardMaterial({ color: 0x1D5A74, roughness: 0.12, metalness: 0.0, envMapIntensity: 0.55 });
      matW.onBeforeCompile = sh => { sh.uniforms.uNoche = uNoche; sh.uniforms.uT = uTiempo; sh.uniforms.uCam = uCam;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = position.xy;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche; uniform float uT; uniform vec3 uCam; varying vec2 vWp; vec3 nWg = vec3(0., 0., 1.);\nfloat hw(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat nw(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hw(i), hw(i+vec2(1,0)), f.x), mix(hw(i+vec2(0,1)), hw(i+vec2(1,1)), f.x), f.y); }')
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec2 q = vWp * 0.018 + vec2(uT * 0.01, uT * 0.007); float e = 0.35; float h0 = nw(q) + 0.5 * nw(q * 2.3 + 7.1); float hx = nw(q + vec2(e, 0.)) + 0.5 * nw((q + vec2(e, 0.)) * 2.3 + 7.1); float hy = nw(q + vec2(0., e)) + 0.5 * nw((q + vec2(0., e)) * 2.3 + 7.1);\n  vec3 nW = normalize(vec3((h0 - hx) * 0.16, (h0 - hy) * 0.16, 1.)); nWg = nW; }')
          /* Reflejo propio (la cámara de la capa no está en el origen): fresnel con la posición real de la cámara, cielo según la dirección reflejada y brillo de sol */
          .replace('#include <opaque_fragment>', 'vec3 Vw = normalize(uCam - vec3(vWp, 0.25)); float cs = max(dot(nWg, Vw), 0.); float fr = 0.03 + 0.97 * pow(1. - cs, 5.); vec3 Rw = reflect(-Vw, nWg); float ez = clamp(Rw.z, 0., 1.);\nvec3 cieD = mix(vec3(0.28, 0.50, 0.70), vec3(0.16, 0.36, 0.62), pow(ez, 0.6)); vec3 cieN = mix(vec3(0.05, 0.08, 0.17), vec3(0.015, 0.035, 0.10), pow(ez, 0.5)); fr *= 0.6;\nvec3 prof = mix(vec3(0.015, 0.16, 0.24), vec3(0.006, 0.02, 0.045), uNoche); outgoingLight = mix(prof * (0.6 + 0.4 * cs) + outgoingLight * 0.25, mix(cieD, cieN, uNoche), fr);\nvec3 sd = normalize(vec3(-0.5, -0.86, 1.1)); outgoingLight += (1. - uNoche) * vec3(1.0, 0.95, 0.85) * pow(max(dot(Rw, sd), 0.), 180.) * 1.6;\n#include <opaque_fragment>')
          .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(vec3(0.045, 0.20, 0.27), vec3(0.01, 0.03, 0.06), uNoche);'); };
      const mar = new THREE.Mesh(gW, matW); mar.receiveShadow = true; escena.add(mar); }
    /* Montañas y cerros: malla de relieve (solo donde el terreno sube; el llano y el mar siguen siendo los del mapa). Verde de bosque según altura,
       más claro y azulado a lo lejos (perspectiva aérea), como se ven los cerros desde la ciudad */
    /* El relieve toma el color de la foto satelital donde la hay (bosque real, potreros, caminos) */
    /* Satélite: TJ lo rechazó (12 dic 2026, «se ve horrible»); queda solo como opción de prueba con ?sat=1 */
    const SAT = /[?&]sat=1\b/.test(location.search);
    const satImg = !SAT ? Promise.resolve(null) : new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { try { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); res({ w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data }); } catch (e) { res(null); } }; im.onerror = () => res(null);
      im.src = (typeof BASE !== 'undefined' ? BASE : '') + 'data/sat-amplio.jpg'; });
    Promise.all([pideRel, satImg]).then(([R, SI]) => { if (!R) return; const J = R[0], E = new Uint16Array(R[1]), nx = J.nx, ny = J.ny, P = new Float32Array(nx * ny * 3), Cc = new Float32Array(nx * ny * 3), ix = [];
      const cV = new THREE.Color(), bajo = new THREE.Color(0x7E9F68), medio = new THREE.Color(0x4C7444), alto = new THREE.Color(0x3B5E3C), lejos = new THREE.Color(0xA9BCC6);
      for (let i = 0; i < ny; i++) for (let j = 0; j < nx; j++) { const k = i * nx + j, h = E[k] * J.esc, q = loc([J.lon0 + j * J.d, J.lat0 + i * J.d]);
        P[k * 3] = q[0]; P[k * 3 + 1] = q[1]; P[k * 3 + 2] = h > 0.3 ? h : -2;
        cV.copy(bajo).lerp(medio, Math.min(1, h / 120)); if (h > 250) cV.lerp(alto, Math.min(1, (h - 250) / 400));
        const rr = Math.sin(j * 12.9898 + i * 78.233) * 43758.5453; cV.multiplyScalar(0.93 + 0.12 * (rr - Math.floor(rr)));
        const lo = J.lon0 + j * J.d, la = J.lat0 + i * J.d;
        if (SI && lo >= -79.75 && lo <= -79.28 && la >= 8.85 && la <= 9.22) { const mx = (lo + 79.75) / 0.47, my0 = Math.log(Math.tan((90 + 9.22) * Math.PI / 360)), my1 = Math.log(Math.tan((90 + 8.85) * Math.PI / 360)), my = (my0 - Math.log(Math.tan((90 + la) * Math.PI / 360))) / (my0 - my1);
          const px = Math.min(SI.w - 1, Math.max(0, Math.round(mx * (SI.w - 1)))), py = Math.min(SI.h - 1, Math.max(0, Math.round(my * (SI.h - 1)))), o = (py * SI.w + px) * 4;
          cV.setRGB(SI.d[o] / 255, SI.d[o + 1] / 255, SI.d[o + 2] / 255, THREE.SRGBColorSpace); }
        cV.lerp(lejos, Math.min(0.55, Math.max(0, (Math.hypot(q[0], q[1]) - 12000) / 26000))); Cc[k * 3] = cV.r; Cc[k * 3 + 1] = cV.g; Cc[k * 3 + 2] = cV.b; }
      for (let i = 0; i < ny - 1; i++) for (let j = 0; j < nx - 1; j++) { const a = i * nx + j, b = a + 1, c = a + nx, d = c + 1;
        if (E[a] > 3 || E[b] > 3 || E[c] > 3 || E[d] > 3) ix.push(a, b, d, a, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.setIndex(ix); g.computeVertexNormals();
      const mR = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })); mR.receiveShadow = true; mR.name = 'relieve';
      escena.add(mR); map.triggerRepaint(); });
    /* Torres con modelo propio (Dieci): cada pieza del modelo se levanta aquí con su material. Núcleo = vidrio de piso a techo con
       interiores (luz cálida de techo, muebles en silueta, cortinas), losas de balcón crema que de noche reciben la luz de los
       departamentos, corona dorada iluminada y piscina azul en la azotea. Ventanas de 1,6 m y piso del modelo (2,8 m). */
    const dieci = [];
    /* Dieci con luz horneada (0.39.0, TJ 12 dic 2026: «la calidad del render, que se vea la realidad»). Modelo hecho en Blender igual al render
       oficial (losas con LED, barandas de vidrio, jardineras, lamas del podio, azotea con plantas) y su luz calculada con trazado real
       (Cycles) guardada en una textura de día y otra de tarde/noche. Losas, plantas y lamas se ven con esa luz; el muro cortina,
       el LED y las barandas se dibujan en vivo (cuartos detrás del vidrio, reflejo). Medidas ESTIMADO salvo pisos y 2,8 m por piso. */
    const H3 = opts && opts.horneado;
    if (H3) {
      const off = loc(H3.ll), fh = opts.fh || 2.8, G = {};
      const pz = (r0, b, h, k) => { const r = r0.map(q => [q[0] + off[0], q[1] + off[1]]); r.push(r[0]); const n = r.length - 1; const g = G[k] || (G[k] = { P: [], N: [], U: [], T: [] });
        let area = 0; for (let i = 0; i < n; i++) area += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; const sg = area > 0 ? 1 : -1; let u = 0;
        for (let i = 0; i < n; i++) { const a = r[i], c = r[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.01) continue;
          const nx = sg * (c[1] - a[1]) / L, ny = -sg * (c[0] - a[0]) / L, u0 = u / 1.6, u1 = (u + L) / 1.6, v0 = b / fh, v1 = h / fh;
          [[a, b, u0, v0], [c, b, u1, v0], [c, h, u1, v1], [a, b, u0, v0], [c, h, u1, v1], [a, h, u0, v1]].forEach(v => { g.P.push(v[0][0], v[0][1], v[1]); g.N.push(nx, ny, 0); g.U.push(v[2], v[3]); g.T.push((c[0] - a[0]) / L, (c[1] - a[1]) / L, 0); }); u += L; } };
      H3.j.cortina.forEach(c => pz(c.r, c.b, c.h, 'n')); pz(H3.j.lobby.r, H3.j.lobby.b, H3.j.lobby.h, 'l');
      H3.j.led.forEach(c => pz(c.r, c.b, c.h, 'e')); H3.j.baranda.forEach(c => pz(c.r, c.b, c.h, 'g'));
      opts.modeloVivo = G;
      /* Losas, plantas y lamas con la luz horneada */
      const nV = H3.j.n, nI = H3.j.i, b = H3.bin, q = new Int16Array(b, 0, nV * 3), uv = new Uint16Array(b, nV * 6, nV * 2), ix = new Uint32Array(b.slice(nV * 10), 0, nI);
      const P = new Float32Array(nV * 3); for (let i = 0; i < nV; i++) { P[i * 3] = q[i * 3] / 50 + off[0]; P[i * 3 + 1] = q[i * 3 + 1] / 50 + off[1]; P[i * 3 + 2] = q[i * 3 + 2] / 50; }
      const gH = new THREE.BufferGeometry(); gH.setAttribute('position', new THREE.BufferAttribute(P, 3)); gH.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); gH.setIndex(new THREE.BufferAttribute(ix, 1));
      const prepT = t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; /* Sin mipmaps: el atlas horneado tiene islas pequeñas y al promediar de lejos se mezclaban con texeles oscuros (Dieci se veía negra) */ t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
      /* Textura según el tema ACTUAL. 0.46.0 (TJ, 12 dic 2026: «el color de DH sigue negro»): un material con textura que todavía no llegó se dibuja NEGRO
         (eran 3,6 MB y en el teléfono tardaban). Ahora, mientras baja, Dieci se ve en el tono de sus losas (crema de día, gris azulado de noche) y se cambia sola */
      const nocheYa = typeof NOCHE !== 'undefined' && NOCHE ? 1 : 0;
      const matH = new THREE.MeshBasicMaterial({ color: nocheYa ? 0x4A5262 : 0xE6E1D8, side: THREE.DoubleSide });
      const cacheT = [null, null], ponT = (k, t) => { if (!t.userData.listo) { prepT(t); t.userData.listo = 1; } matH.map = t; matH.color.set(0xFFFFFF); matH.needsUpdate = true; map.triggerRepaint(); /* sin esto, con el mapa quieto el cambio no se veía hasta mover la cámara */ };
      matH.userData.usa = n => { const k = n ? 0 : 1; matH.userData.k = k; if (cacheT[k]) { if (matH.map !== cacheT[k]) ponT(k, cacheT[k]); return; }
        if (matH.map) { matH.map = null; matH.needsUpdate = true; } matH.color.set(n ? 0x4A5262 : 0xE6E1D8);
        H3.pideTex(k).then(t => { if (!t) return; cacheT[k] = t; if (matH.userData.k === k) ponT(k, t); }); };
      matH.userData.usa(nocheYa); uNoche.value = -1; /* fuerza que el primer cuadro aplique el tema (luz, cielo) con la textura correcta */
      const mH = new THREE.Mesh(gH, matH); mH.castShadow = true; dieci.push(mH); escena.add(mH); opts.matH = matH;
    }
    /* Vidrio de Dieci: muro cortina con cuartos detrás (sirve al modelo horneado y al plano) */
    /* DoubleSide: en torres generadas parte del muro cortina quedaba de espaldas a la cámara y desaparecía (se veía a través de la torre) */ if (opts) opts.vidMat = new THREE.MeshStandardMaterial({ roughness: 0.12, metalness: 0.0, envMapIntensity: 0.22, side: THREE.DoubleSide }); /* reflejo moderado: con 1.0 el vidrio copiaba el cielo claro y la torre parecía transparente */
    if (opts && opts.modelo && opts.modelo.length) {
      const fh = opts.fh || 2.8, G = {};
      const pieza = (ring, b, h, k) => { const r = ring.map(loc), n = r.length - 1; if (n < 3) return; const g = G[k] || (G[k] = { P: [], N: [], U: [], T: [] });
        let area = 0; for (let i = 0; i < n; i++) area += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; const sg = area > 0 ? 1 : -1; let u = 0;
        for (let i = 0; i < n; i++) { const a = r[i], c = r[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.01) continue;
          const nx = sg * (c[1] - a[1]) / L, ny = -sg * (c[0] - a[0]) / L, u0 = u / 1.6, u1 = (u + L) / 1.6, v0 = b / fh, v1 = h / fh;
          [[a, b, u0, v0], [c, b, u1, v0], [c, h, u1, v1], [a, b, u0, v0], [c, h, u1, v1], [a, h, u0, v1]].forEach(v => { g.P.push(v[0][0], v[0][1], v[1]); g.N.push(nx, ny, 0); g.U.push(v[2], v[3]); g.T.push((c[0] - a[0]) / L, (c[1] - a[1]) / L, 0); }); u += L; }
        const pts = r.slice(0, n).map(q => new THREE.Vector2(q[0], q[1])); THREE.ShapeUtils.triangulateShape(pts, []).forEach(tt => {
          tt.forEach(j => { g.P.push(pts[j].x, pts[j].y, h); g.N.push(0, 0, 1); g.U.push(0, 0); g.T.push(1, 0, 0); });
          if (k === 'b' || k === 'c') [tt[0], tt[2], tt[1]].forEach(j => { g.P.push(pts[j].x, pts[j].y, b); g.N.push(0, 0, -1); g.U.push(0, -1); g.T.push(1, 0, 0); }); }); };
      opts.modelo.forEach(f => { const c = f.geometry.coordinates, k = f.properties.k; if (k === 'c') { pieza(c[0], f.properties.b, f.properties.h, 'c'); return; } pieza(c[0], f.properties.b, f.properties.h, k); });
      const vid = opts.vidMat;
      vid.onBeforeCompile = sh => { sh.uniforms.uNoche = uNoche; sh.uniforms.uCam = uCam; sh.uniforms.uFoco = uFoco; sh.uniforms.uSel = uSel;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 du; attribute vec3 tg; attribute vec3 vt; varying vec3 vVt; varying vec2 vDu; varying vec3 vPosL; varying vec3 vNl; varying vec3 vTg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDu = du; vVt = vt; vPosL = position; vNl = normal; vTg = tg;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche; uniform vec4 uFoco; uniform vec2 uSel; varying vec3 vVt; varying vec2 vDu; varying vec3 vPosL; varying vec3 vNl; varying vec3 vTg; float hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } vec3 dEm = vec3(0.);' + CUARTO)
          .replace('#include <map_fragment>', `vec2 id = floor(vDu), f = fract(vDu); float cuarto = floor(id.x / 3.);
            float tope = step(0.5, vNl.z * vNl.z); /* normal del OBJETO: con la del vista, al mirar desde arriba los muros contaban como techo y el vidrio salía blanco (torre «invisible») */
            float mullon = 1. - step(0.045, f.x) * step(f.x, 0.955);
            float prende = step(0.7, hs(vec2(cuarto, id.y)));
            float tono = hs(vec2(cuarto * 1.3, id.y * 0.7));
            vec3 luz = mix(vec3(1.0, 0.50, 0.20), vec3(1.0, 0.70, 0.40), tono);
            float techo = smoothstep(0.35, 0.98, f.y);
            float mueble = step(f.y, 0.34) * step(0.45, hs(vec2(id.x * 2.1, id.y))) * step(0.15, f.x) * step(f.x, 0.85);
            float cortina = step(0.72, hs(vec2(id.x * 0.9 + 4., id.y))) * 0.55;
            vec3 room = cuartoC(vec2(vDu.x / 3., vDu.y), vPosL, vNl, vTg, 4.8, 2.8, 5.5, cuarto * 3.7 + id.y * 11.3, uNoche > 0.5 ? prende : 1.);
            vec3 interior = room * mix(vec3(0.16 / 0.8), mix(luz, vec3(1.0, 0.85, 0.7), 0.3) * 1.1, uNoche) * (1. - cortina * 0.3);
            vec3 dia = mix(vec3(0.24, 0.31, 0.38), vec3(0.52, 0.47, 0.40) * (0.6 + 0.5 * techo) * (1. - 0.6 * mueble), 0.14);
            if (vVt.x + vVt.y + vVt.z > 0.01) dia = mix(dia, vVt, 0.75);
            vec3 col = mix(dia, vec3(0.03, 0.05, 0.10), uNoche);
            col = mix(col, mix(vec3(0.62, 0.63, 0.63), vec3(0.06, 0.06, 0.07), uNoche), mullon);
            if (tope > 0.5) col = mix(vec3(0.86, 0.84, 0.80), vec3(0.08, 0.08, 0.09), uNoche);
            diffuseColor.rgb = col;
            dEm = (1. - mullon) * (1. - tope) * interior * mix(0.12, 1.0, uNoche); /* de día los cuartos apenas se intuyen: con 0.8 el vidrio parecía hueco/transparente */
            /* Pisos que se encienden (al tocar la torre) y piso elegido: luz cálida en el vidrio de ESA torre */
            float fo = step(length(vPosL.xy - uFoco.xy), uFoco.z), lit = fo * step(vPosL.z, uFoco.w), sel = fo * step(uSel.x, vPosL.z) * step(vPosL.z, uSel.y);
            /* Ámbar (no blanco): de día una luz blanca se perdía con el sol; el ámbar se lee como «piso encendido» */
            float vd = (1. - tope) * (1. - mullon);
            if (lit > 0.5) { diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.55, 0.20), 0.8 * vd); dEm += vd * vec3(1.0, 0.52, 0.16) * mix(0.45, 1.3, uNoche); }
            if (sel > 0.5) { diffuseColor.rgb = vec3(1.0, 0.78, 0.30); dEm += (1. - tope) * vec3(1.0, 0.72, 0.22) * 1.6; }`)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(0.32, 0.10, uNoche), 0.85, max(mullon, tope));')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += dEm;')
          /* Vidrio de DÍA con cuerpo: el reflejo rasante del cielo claro lo dejaba casi blanco y la torre parecía hueca («una parte se pone invisible», TJ).
             Se fija un tono de vidrio entintado con un reflejo de cielo AZUL que crece al mirar de lado, como en los renders. */
          .replace('#include <opaque_fragment>', 'float vdG = (1. - mullon) * (1. - tope) * (1. - uNoche); float frG = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.); vec3 cieloG = mix(vec3(0.30, 0.42, 0.56), vec3(0.62, 0.74, 0.86), frG); outgoingLight = mix(outgoingLight, mix(diffuseColor.rgb * 0.9, cieloG, 0.30 + 0.45 * frG) + dEm, vdG * 0.9);\n#include <opaque_fragment>'); };
      /* Losas de balcón: crema de día; de noche la cara de abajo y el canto reciben la luz cálida de los departamentos */
      const losa = new THREE.MeshStandardMaterial({ color: 0xF1ECE2, roughness: 0.7 });
      losa.onBeforeCompile = sh => { sh.uniforms.uNoche = uNoche; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat canto = step(abs(vNormal.z), 0.5), abajo = step(vNormal.z, -0.5); diffuseColor.rgb *= mix(1., 0.75, uNoche); totalEmissiveRadiance += uNoche * (canto * vec3(1.0, 0.92, 0.80) * 0.55 + abajo * vec3(1.0, 0.85, 0.65) * 0.25);'); };
      const corona = new THREE.MeshStandardMaterial({ color: 0xE9DFCB, roughness: 0.4, metalness: 0.2 });
      corona.onBeforeCompile = sh => { sh.uniforms.uNoche = uNoche; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ndiffuseColor.rgb *= mix(1., 0.3, uNoche); totalEmissiveRadiance += uNoche * vec3(1.0, 0.72, 0.38) * (step(vNormal.z, -0.5) * 2.2 + 0.9);'); };
      const agua = new THREE.MeshStandardMaterial({ color: 0x7FC3D4, roughness: 0.1 });
      agua.onBeforeCompile = sh => { sh.uniforms.uNoche = uNoche; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uNoche * vec3(0.10, 0.55, 0.85) * 0.9;'); };
      const verde = new THREE.MeshStandardMaterial({ color: 0x6F9A6A, roughness: 0.95, flatShading: true });
      /* Podio y lobby de 3 pisos: vidrio con luz cálida de vestíbulo de noche */
      const podio = new THREE.MeshStandardMaterial({ color: 0xECE6DC, roughness: 0.8 });
      podio.onBeforeCompile = sh => { sh.uniforms.uNoche = uNoche; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat lado = step(abs(vNormal.z), 0.5); diffuseColor.rgb *= mix(1., 0.12, uNoche); totalEmissiveRadiance += uNoche * lado * vec3(1.0, 0.62, 0.32) * 0.55;'); };
      const MAT = { n: vid, b: losa, c: corona, w: agua, v: verde, p: podio };
      if (opts.modeloVivo) Object.keys(G).forEach(k => delete G[k]);
      Object.keys(G).forEach(k => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G[k].P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(G[k].N, 3));
        g.setAttribute('du', new THREE.Float32BufferAttribute(G[k].U, 2)); g.setAttribute('tg', new THREE.Float32BufferAttribute(G[k].T, 3)); const m = new THREE.Mesh(g, MAT[k] || losa); m.castShadow = true; m.receiveShadow = true; dieci.push(m); escena.add(m); });
    }
    if (opts && opts.modeloVivo) { const G = opts.modeloVivo;
      const vid2 = dieci.length ? null : null;
      const ledM = new THREE.MeshBasicMaterial({ color: 0xFFF1DC, toneMapped: false });
      const barM = new THREE.MeshStandardMaterial({ color: 0x8CB3DA, transparent: true, opacity: 0.4, roughness: 0.06, metalness: 0, depthWrite: false, side: THREE.DoubleSide });
      Object.keys(G).forEach(k => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G[k].P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(G[k].N, 3));
        g.setAttribute('du', new THREE.Float32BufferAttribute(G[k].U, 2)); g.setAttribute('tg', new THREE.Float32BufferAttribute(G[k].T, 3));
        const m = new THREE.Mesh(g, k === 'e' ? ledM : k === 'g' ? barM : opts.vidMat); if (k !== 'g') m.castShadow = true; m.receiveShadow = k === 'n' || k === 'l'; dieci.push(m); escena.add(m); });
      /* Arbustos de los balcones (posiciones del modelo de Blender): grupos de copas verdes, vivos, para que la textura horneada quede nítida */
      const H3b = opts.horneado; if (H3b && H3b.j.plantas) { const off = loc(H3b.ll), pp = H3b.j.plantas, gm = new THREE.IcosahedronGeometry(0.6, 1), jm = new THREE.InstancedMesh(gm, new THREE.MeshStandardMaterial({ roughness: 0.85 }), pp.length * 3);
        let k = 0; pp.forEach((q, i) => { for (let c = 0; c < 3; c++) { const s_ = 0.7 + rnd(i * 7 + c) * 0.8; ps.set(q[0] + off[0] + (rnd(i * 3 + c) - 0.5) * 1.4, q[1] + off[1] + (rnd(i * 5 + c) - 0.5) * 1.4, q[2] + 0.6 + s_ * 0.6);
          sc.set(s_, s_, s_ * 1.15); qz.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rnd(i + c) * 6.28); m4.compose(ps, qz, sc); jm.setMatrixAt(k, m4); col.setHSL(0.27 + rnd(i * 11 + c) * 0.05, 0.45, 0.22 + rnd(i * 13 + c) * 0.12); jm.setColorAt(k, col); k++; } });
        jm.castShadow = true; dieci.push(jm); escena.add(jm); }
      opts.ledM = ledM; }
    /* Torres TERO con estilo (ESTILOS_TERO): núcleo de vidrio con cuartos, losa por piso que vuela, baranda, plantas, corona y podio */
    if (opts && opts.torresEstilo && opts.torresEstilo.length && opts.vidMat) {
      const rrJ = (cx, cy, w, d, r, o, fase) => { const W = w / 2 + o, D = d / 2 + o, R = Math.max(0.3, Math.min(r + o * 0.4, W, D)), pts = [];
        [[W - R, D - R, 0], [-W + R, D - R, 90], [-W + R, -D + R, 180], [W - R, -D + R, 270]].forEach(([x, y, a0]) => {
          for (let k = 0; k <= 6; k++) { const a = (a0 + 15 * k) * Math.PI / 180; pts.push([cx + x + R * Math.cos(a), cy + y + R * Math.sin(a)]); }
          if (fase !== undefined && (a0 === 0 || a0 === 180)) { const sg = a0 === 0 ? 1 : -1; for (let i = 1; i < 12; i++) { const u = i / 12, x2 = sg * (W - R - 2 * (W - R) * u); pts.push([cx + x2, cy + sg * (D + 1.3 * Math.max(0, Math.sin(Math.PI * (2 * u + fase)))) ]); } } });
        return pts; };
      const GV = { P: [], N: [], U: [], T: [], V: [] }, GL = { P: [], N: [], C: [] }, GB = { P: [], N: [] }, PL = [];
      const hex = c => { const v = new THREE.Color(c); return [v.r, v.g, v.b]; };
      let tinte = [0, 0, 0]; const pinta = () => { while (GV.V.length < GV.P.length) GV.V.push(...tinte); };
      const muro = (g, r, z0, z1, fh, conUV) => { const n = r.length; let u = 0; let area = 0; for (let i = 0; i < n; i++) { const a = r[i], b = r[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } const sg = area > 0 ? 1 : -1;
        for (let i = 0; i < n; i++) { const a = r[i], b = r[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; const nx = sg * (b[1] - a[1]) / L, ny = -sg * (b[0] - a[0]) / L;
          [[a, z0, u], [b, z0, u + L], [b, z1, u + L], [a, z0, u], [b, z1, u + L], [a, z1, u]].forEach(v => { g.P.push(v[0][0], v[0][1], v[1]); g.N.push(nx, ny, 0); if (conUV) { g.U.push(v[2] / 1.6, v[1] / fh); g.T.push((b[0] - a[0]) / L, (b[1] - a[1]) / L, 0); } }); u += L; } if (g === GV) pinta(); return sg; };
      const losaJ = (rOut, rIn, z, esp, c, led) => { const n = rOut.length; let area = 0; for (let i = 0; i < n; i++) { const a = rOut[i], b = rOut[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } const sg = area > 0 ? 1 : -1;
        for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, a = rOut[i], b = rOut[i2], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; const nx = sg * (b[1] - a[1]) / L, ny = -sg * (b[0] - a[0]) / L;
          [[a, z - esp], [b, z - esp], [b, z], [a, z - esp], [b, z], [a, z]].forEach(v => { GL.P.push(v[0][0], v[0][1], v[1]); GL.N.push(nx, ny, 0); GL.C.push(c[0], c[1], c[2], led); });
          const ai = rIn[i], bi = rIn[i2]; [[ai, z], [bi, z], [b, z], [ai, z], [b, z], [a, z]].forEach(v => { GL.P.push(v[0][0], v[0][1], v[1]); GL.N.push(0, 0, 1); GL.C.push(c[0], c[1], c[2], 0); }); } };
      /* Alineación con la calle: cada torre toma el rumbo de la calle más cercana (la grilla de Costa del Este está girada ~20°); antes quedaban a norte-sur y se veían torcidas */
      const segs = []; if (opts.calles) opts.calles.features.forEach(f => { const g = f.geometry; (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : []).forEach(l => { for (let i = 0; i + 1 < l.length; i++) segs.push([loc(l[i]), loc(l[i + 1])]); }); });
      const rumboCalle = (x, y) => { let best = 1e9, ang = 0; segs.forEach(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; if (L2 < 100) return; const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), d = Math.hypot(a[0] + u * dx - x, a[1] + u * dy - y); if (d < best) { best = d; ang = Math.atan2(dy, dx); } });
        if (best > 250) return 0; ang = ang % (Math.PI / 2); if (ang > Math.PI / 4) ang -= Math.PI / 2; if (ang < -Math.PI / 4) ang += Math.PI / 2; return ang; };
      opts.torresEstilo.forEach((t, ti) => { const E = ESTILOS_TERO[t.properties.id]; const r0 = t.geometry.coordinates[0].slice(0, -1).map(loc);
        const cx = r0.reduce((a, q) => a + q[0], 0) / r0.length, cy = r0.reduce((a, q) => a + q[1], 0) / r0.length, base = E.rumbo !== undefined ? E.rumbo * Math.PI / 180 : rumboCalle(cx, cy),
          giraB = (pts, extra) => { const a = base + (extra || 0); if (!a) return pts; const c = Math.cos(a), s_ = Math.sin(a); return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s_, cy + (q[0] - cx) * s_ + (q[1] - cy) * c]); }, H = t.properties.h, pisos = Math.max(8, Math.round(H / 3.5)), fh = H / (pisos + 1);
        tinte = E.vidrio ? hex(E.vidrio) : [0, 0, 0]; const cL = hex(E.losa), vuelo = E.vuelo === undefined ? 1.4 : E.vuelo, ret = vuelo + 0.6;
        const P0 = E.podio || { pisos: 0 }, zP = P0.pisos * 4.2;
        if (P0.pisos) { const rp = giraB(rrJ(cx, cy, P0.w, P0.d, 3, 0)); muro(GV, giraB(rrJ(cx, cy, P0.w, P0.d, 3, -0.8)), 0, zP, 4.2, true); const cp = hex(P0.color);
          for (let k = 1; k <= P0.pisos; k++) losaJ(rp, giraB(rrJ(cx, cy, P0.w, P0.d, 3, -0.8)), k * 4.2, k === P0.pisos ? 0.9 : 0.45, cp, 0);
          if (E.plantas) for (let k = 0; k < 40; k++) { const q = rp[Math.floor(rnd(ti * 97 + k) * rp.length)]; PL.push([q[0] + (cx - q[0]) * 0.06, q[1] + (cy - q[1]) * 0.06, zP]); } }
        E.vol.forEach((v, vi) => { const Hv = zP + (H - zP) * (v.hf || 1), seed = ti * 31 + vi * 7, nk = Math.round((Hv - zP) / fh);
          /* Giro del volumen (ala en ángulo de Generation) alrededor del centro del lote */
          const gira = pts => giraB(pts, (v.rot || 0) * Math.PI / 180);
          /* Forma del piso k: remate (arco = se cierra por los dos lados; lado = se escalona desde un extremo), zigzag de balcones (Bioma) */
          const RV = v.remate || E.remate || {}; const forma = (k, o, fase) => { let w = v.w, d = v.d, ox = v.dx || 0, oy = v.dy || 0; const R = RV, t = k - (nk - (R.pisos || 0));
            if (v.panza) { const pz = 1 + v.panza * Math.sin(Math.PI * Math.min(1, k / (nk * 0.76))); w *= pz; d *= pz; }
            if (t > 0 && R.tipo === 'arco') { w -= 2 * R.paso * t * 0.6; d -= 2 * R.paso * t; }
            if (t > 0 && R.tipo === 'lado') { d -= R.paso * t; oy -= R.paso * t / 2; }
            if (E.zigzag && o >= -0.01) ox += (Math.floor(k / 2) % 2 ? 1 : -1) * E.zigzag;
            return gira(rrJ(cx + ox, cy + oy, Math.max(4, w), Math.max(4, d), Math.min(v.r, Math.max(4, w) / 2, Math.max(4, d) / 2), o, fase)); };
          let z = zP;
          for (let k = 0; k < nk; k++) { z = zP + (k + 1) * fh; const fase = v.onda ? (k % 2) * 0.5 : undefined;
            const rO = forma(k, 0, fase), rI = forma(k, -ret, fase), rC = forma(k, -ret - 0.01);
            muro(GV, rC, z - fh, z - 0.38, fh, true);   /* vidrio de este piso (sigue la forma del piso: sirve para remates escalonados) */
            const anillo = E.anillos && k > 0 && k % E.anillos === 0;
            const cc = E.acento && k % (E.acentoCada || 3) === 0 ? hex(E.acento) : cL; losaJ(anillo ? forma(k, 1.5) : rO, rI, z, anillo ? 1.9 : E.bar === 'maciza' ? 0.5 : 0.38, cc, rnd(seed + k) < 0.3 ? 1 : 0);
            if (k < nk - 1) { if (E.bar === 'vidrio') muro(GB, forma(k, -0.2, fase), z, z + 1.1, fh, false);
              else if (E.bar === 'maciza') muro(GL.__m || (GL.__m = { P: [], N: [] }), forma(k, -0.15, fase), z, z + 0.95, fh, false);
              if (E.plantas) rO.forEach((q, qi) => { if (rnd(seed * 13 + k * 101 + qi) < E.plantas * 0.18) PL.push([q[0] + (cx - q[0]) * 0.04, q[1] + (cy - q[1]) * 0.04, z]); }); } }
          /* Techo según el render: losa cerrada; corona = pretil pegado al borde; pérgola = marco abierto con vigas, plantas y piscina; alero = losa que vuela */
          const R = RV, rT = forma(nk - 1, 0), zT = z + 0.05, tri = (ring, zz, c) => { const pts = ring.map(q => new THREE.Vector2(q[0], q[1])); THREE.ShapeUtils.triangulateShape(pts, []).forEach(tt => tt.forEach(j => { GL.P.push(pts[j].x, pts[j].y, zz); GL.N.push(0, 0, 1); GL.C.push(c[0], c[1], c[2], 0); })); };
          tri(rT, zT, cL.map(x => x * 0.9));
          const cT = E.corona ? hex(E.corona) : cL;
          if (R.techo === 'pergola' || R.techo === 'alero') { const rM = forma(nk - 1, R.techo === 'alero' ? 1.8 : 0.3), rM2 = forma(nk - 1, R.techo === 'alero' ? -1.5 : -0.5);
            losaJ(rM, rM2, z + 4.6, R.techo === 'alero' ? 0.9 : 0.5, cT, 0);
            rM.forEach((q, qi) => { if (qi % 5 === 0) { const a = [q[0] + (cx - q[0]) * 0.02, q[1] + (cy - q[1]) * 0.02]; losaJ([[a[0] - 0.2, a[1] - 0.2], [a[0] + 0.2, a[1] - 0.2], [a[0] + 0.2, a[1] + 0.2], [a[0] - 0.2, a[1] + 0.2]], [[a[0], a[1]], [a[0], a[1]], [a[0], a[1]], [a[0], a[1]]], z + 4.6, 4.6, cT, 0); } });
            tri(forma(nk - 1, -Math.min(v.w, v.d) * 0.3), zT + 0.25, [0.36, 0.66, 0.80]);   /* piscina */
            for (let k = 0; k < 14; k++) { const q = rT[Math.floor(rnd(seed * 7 + k) * rT.length)]; PL.push([q[0] + (cx - q[0]) * 0.25, q[1] + (cy - q[1]) * 0.25, zT]); } }
          else if (E.corona) losaJ(forma(nk - 1, 0.2), forma(nk - 1, -0.7), z + (R.alto || 3.5), R.alto || 3.5, cT, 0); }); });
      const mk = (g, mat, conUV) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.N, 3));
        if (conUV) { b.setAttribute('du', new THREE.Float32BufferAttribute(g.U, 2)); b.setAttribute('tg', new THREE.Float32BufferAttribute(g.T, 3)); if (g.V) b.setAttribute('vt', new THREE.Float32BufferAttribute(g.V, 3)); }
        if (g.C) b.setAttribute('lc', new THREE.Float32BufferAttribute(g.C, 4)); const m = new THREE.Mesh(b, mat); m.castShadow = true; m.receiveShadow = true; escena.add(m); dieci.push(m); return m; };
      mk(GV, opts.vidMat, true); mk(GL, matL, false); if (GB.P.length) mk(GB, matG, false).castShadow = false;
      if (GL.__m) { const g = GL.__m; g.C = []; for (let i = 0; i < g.P.length / 3; i++) g.C.push(0.93, 0.9, 0.84, 0); mk(g, matL, false); }
      if (PL.length) { const jm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.6, 1), new THREE.MeshStandardMaterial({ roughness: 0.85 }), PL.length * 2); let k = 0;
        PL.forEach((q, i) => { for (let c = 0; c < 2; c++) { const s_ = 0.7 + rnd(i * 7 + c) * 0.7; ps.set(q[0] + (rnd(i * 3 + c) - 0.5) * 1.2, q[1] + (rnd(i * 5 + c) - 0.5) * 1.2, q[2] + 0.5 + s_ * 0.5); sc.set(s_, s_, s_ * 1.15); qz.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rnd(i + c) * 6.28); m4.compose(ps, qz, sc); jm.setMatrixAt(k, m4); col.setHSL(0.27 + rnd(i * 11 + c) * 0.05, 0.45, 0.22 + rnd(i * 13 + c) * 0.12); jm.setColorAt(k, col); k++; } });
        jm.castShadow = true; escena.add(jm); dieci.push(jm); } }
    /* Jardineras en los balcones de Dieci (render oficial: plantas colgando en el borde de cada losa) */
    if (opts && opts.modelo && !opts.modeloVivo) { const pl = []; opts.modelo.filter(f => f.properties.k === 'b' && f.properties.h > 10).forEach((f, fi) => { const r = f.geometry.coordinates[0].map(loc);
        for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < L; d += 2.6) if (rnd(fi * 131 + i * 17 + d) < 0.33) pl.push([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L, f.properties.h]); } });
      const jm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.55, 0), new THREE.MeshStandardMaterial({ color: 0x3E6B3A, roughness: 0.9, flatShading: true }), pl.length);
      pl.forEach((q, i) => { const k = 0.7 + rnd(i * 3) * 0.7; ps.set(q[0], q[1], q[2] + 0.35 * k); sc.set(k, k, k * 0.8); qz.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rnd(i) * 6.28); m4.compose(ps, qz, sc); jm.setMatrixAt(i, m4); });
      escena.add(jm); }
    /* Faroles de calle: de noche, luz cálida y su charco de luz en el pavimento (como calle recién mojada) */
    const far = [];
    if (opts && opts.calles) porCercania(callesA.filter(o => ['primary', 'secondary', 'tertiary', 'trunk', 'residential'].includes(o.c)).map(o => Object.assign(o.f, { _o: o }))).forEach((f, fi) => {
      const o = f._o, ls = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [];
      const off = o.offF != null ? o.offF : f.properties.c === 'trunk' ? 13 : f.properties.c === 'primary' ? 9 : f.properties.c === 'residential' ? 5 : 7;
      ls.forEach(l => { let resto = 0; for (let k = 0; k < l.length - 1; k++) { const a = l[k], b = l[k + 1];
        if ((a[0] < x0 || a[0] > x1 || a[1] < y0 || a[1] > y1)) continue;
        const A = loc(a), B = loc(b), L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 1) continue; const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
        for (let d = resto; d < L; d += 32) { [1, -1].forEach(sd => { if (far.length < 22000) far.push([A[0] + ux * d - uy * off * sd, A[1] + uy * d + ux * off * sd]); }); }
        resto = (resto + 32 - (L % 32)) % 32; } });
    });
    const cvL = document.createElement('canvas'); cvL.width = cvL.height = 64; const gL = cvL.getContext('2d'), rg = gL.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,214,150,1)'); rg.addColorStop(0.35, 'rgba(255,180,105,0.45)'); rg.addColorStop(1, 'rgba(255,160,80,0)'); gL.fillStyle = rg; gL.fillRect(0, 0, 64, 64);
    const texL = new THREE.CanvasTexture(cvL);
    const charco = new THREE.InstancedMesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ map: texL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, toneMapped: false }), far.length);
    const foco = new THREE.InstancedMesh(new THREE.SphereGeometry(0.55, 8, 6), new THREE.MeshBasicMaterial({ color: 0xFFE2B0, toneMapped: false }), far.length);
    const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: texL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6, toneMapped: false }), far.length);
    far.forEach((q, i) => { m4.makeTranslation(q[0], q[1], 0.35); charco.setMatrixAt(i, m4); m4.makeTranslation(q[0], q[1], 8); foco.setMatrixAt(i, m4); halo.setMatrixAt(i, m4); });
    const noche = [charco, foco, halo]; noche.forEach(o => { o.visible = false; o.frustumCulled = false; escena.add(o); });
    /* Palmeras en avenidas (Costa del Este y Santa María): tronco delgado y penacho de hojas que caen */
    const palmG = (() => { const P2 = [], C2 = [], tr = [0.42, 0.36, 0.30], ho = [0.28, 0.45, 0.24];
      for (let k = 0; k < 6; k++) { const a0 = k / 6 * 6.283, a1 = (k + 1) / 6 * 6.283; [[a0, 0], [a1, 0], [a1, 1], [a0, 0], [a1, 1], [a0, 1]].forEach(([a, z]) => { const r = z ? 0.16 : 0.24; P2.push(Math.cos(a) * r, Math.sin(a) * r, z * 9); C2.push(...tr); }); }
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + 0.3, ca = Math.cos(a), sa = Math.sin(a), cae = 0.7 + (k % 3) * 0.35; let prev = null;
        for (let j = 1; j <= 4; j++) { const t = j / 4, r = 4.6 * t, z = 9 + 1.3 * t - cae * 2.4 * t * t, wd = 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.1)), px = -sa * wd, py = ca * wd;
          const L1 = [ca * r + px, sa * r + py, z], R1 = [ca * r - px, sa * r - py, z - 0.12];
          const tri = prev ? [prev[0], L1, R1, prev[0], R1, prev[1]] : [[0, 0, 9], L1, R1];
          tri.forEach(v => { P2.push(...v); C2.push(ho[0] * (0.8 + 0.2 * t), ho[1] * (0.8 + 0.25 * t), ho[2]); }); prev = [L1, R1]; } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C2, 3)); g.computeVertexNormals(); return g; })();
    const palmas = new THREE.InstancedMesh(palmG, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, flatShading: true }), arbP.length);
    arbP.forEach((a, i) => { const s = 0.85 + rnd(i * 7) * 0.35; ps.set(a[0], a[1], 0); sc.set(s, s, s); qz.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rnd(i) * 6.28); m4.compose(ps, qz, sc); palmas.setMatrixAt(i, m4); });
    palmas.castShadow = true; escena.add(palmas);
    const cielo = new THREE.HemisphereLight(0xEAF2FA, 0xBFB6A6, 0.75); cielo.up.set(0, 0, 1); cielo.position.set(0, 0, 1); escena.add(cielo);
    /* Sol: el mismo de la luz del mapa (azimut 210°, 35° de altura), con sombra suave */
    const sol = new THREE.DirectionalLight(0xFFF3E0, 1.5), az = 210 * Math.PI / 180, al = 48 * Math.PI / 180;
    sol.position.set(-Math.sin(az) * Math.cos(al) * 3000, -Math.cos(az) * Math.cos(al) * 3000, Math.sin(al) * 3000); sol.castShadow = true;
    const movil = matchMedia('(max-width: 760px)').matches;
    sol.shadow.mapSize.set(movil ? 2048 : 4096, movil ? 2048 : 4096); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.6;
    Object.assign(sol.shadow.camera, { left: -2600, right: 2600, top: 2600, bottom: -2600, near: 10, far: 7000 });
    const solDir = sol.position.clone(); let solC = null;
    escena.add(sol, sol.target);

    let renderer, camara = new THREE.Camera(), listo = false, envDia = null, envNoche = null;
    const capa = { id: 'ciudad3d', type: 'custom', renderingMode: '3d',
      onAdd(m, gl) {
        renderer = new THREE.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true });
        renderer.autoClear = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
        renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;  /* Neutral (Khronos PBR): contraste de render sin lavar los colores (AgX volvía gris el mar) */ renderer.outputColorSpace = THREE.SRGBColorSpace;
        /* Reflejo del cielo para el vidrio: gradiente de cielo convertido a mapa de ambiente */
        const pm = new THREE.PMREMGenerator(renderer), env = new THREE.Scene();
        const domo = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: {},
          vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
          fragmentShader: 'varying vec3 p; void main(){ float t = clamp(p.z*0.5+0.5,0.,1.); vec3 c = mix(vec3(.80,.78,.74), vec3(.62,.74,.86), smoothstep(.45,.9,t)); c = mix(c, vec3(1.,.97,.9), smoothstep(.48,.52,t)*.35); gl_FragColor = vec4(c,1.); }' }));
        env.add(domo); envDia = pm.fromScene(env, 0.02).texture;
        /* Noche: cielo azul profundo con el último resplandor cálido en el horizonte; el vidrio lo refleja como en los renders */
        domo.material = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: domo.material.vertexShader,
          fragmentShader: 'varying vec3 p; void main(){ float t = clamp(p.z*0.5+0.5,0.,1.); vec3 c = mix(vec3(.05,.06,.08), vec3(.42,.48,.62), smoothstep(.38,.5,t)); c = mix(c, vec3(.26,.38,.62), smoothstep(.5,.65,t)); c = mix(c, vec3(.12,.22,.45), smoothstep(.65,.9,t)); gl_FragColor = vec4(c,1.); }' });
        envNoche = pm.fromScene(env, 0.02).texture; escena.environment = envDia;
        renderer.shadowMap.needsUpdate = true; listo = true;
      },
      render(gl, args) {
        if (!listo) return;
        const mat = args.defaultProjectionData ? args.defaultProjectionData.mainMatrix : args;
        const base = new THREE.Matrix4().fromArray(mat), tr = new THREE.Matrix4().makeTranslation(O.x, O.y, O.z).scale(new THREE.Vector3(M, -M, M));
        camara.projectionMatrix = base.multiply(tr);
        { /* Posición real de la cámara en metros locales (para reflejos y cuartos): se calcula desde la cámara de MapLibre */
          const ce = map.getCenter(), zz = map.getZoom(), la = ce.lat * Math.PI / 180, mpp = 40075016.7 * Math.cos(la) / (512 * Math.pow(2, zz)), D = map.transform.cameraToCenterDistance * mpp,
            pr = map.getPitch() * Math.PI / 180, br = map.getBearing() * Math.PI / 180, hd = D * Math.sin(pr), q = loc([ce.lng - hd * Math.sin(br) / (111320 * Math.cos(la)), ce.lat - hd * Math.cos(br) / 110570]);
          uCam.value.set(q[0], q[1], D * Math.cos(pr)); }
        const n = typeof NOCHE !== 'undefined' && NOCHE ? 1 : 0; if (n !== uNoche.value) { uNoche.value = n; /* Día con más contraste (sol fuerte, cielo más suave, menos neblina): TJ pide «más calidad», la ciudad se veía lavada */ sol.intensity = n ? 0.0 : 3.0; cielo.intensity = n ? 0.3 : 0.36; cielo.color.set(n ? 0x7F9BD0 : 0xEAF2FA); cielo.groundColor.set(n ? 0x2A2E38 : 0xBFB6A6);
          escena.environment = n ? envNoche : envDia; matR.color.set(n ? 0x3A3E46 : 0xDEDCD6); if (opts && opts.matH) opts.matH.userData.usa(n); if (opts && opts.ledM) opts.ledM.color.set(n ? 0xFFF1DC : 0xE8E6E2); escena.environmentIntensity = n ? 0.4 : 0.55; noche.forEach(o => o.visible = !!n); suelo.material.opacity = n ? 0.05 : 0.34; renderer.shadowMap.needsUpdate = true; }
        /* La sombra sigue al centro de la vista (la ciudad entera no cabe en un solo mapa de sombra con buena definición) */
        const cc = loc(map.getCenter().toArray()); if (!solC || Math.hypot(cc[0] - solC[0], cc[1] - solC[1]) > 700) { solC = cc; sol.target.position.set(cc[0], cc[1], 0); sol.position.set(cc[0] + solDir.x, cc[1] + solDir.y, solDir.z); sol.target.updateMatrixWorld(); sol.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; }
        uTiempo.value = performance.now() / 1000; renderer.resetState(); renderer.render(escena, camara); map.triggerRepaint && 0;
      } };
    /* Niebla de foco en TODOS los materiales de la ciudad: fuera del radio de la torre elegida, color desaturado y aclarado según uApaga */
    const mats = new Set(); escena.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mats.add(m)); });
    mats.forEach(m => { const ob = m.onBeforeCompile, key = (ob ? ob.toString() : '') + (m.type || '');
      m.onBeforeCompile = (sh, r) => { if (ob) ob.call(m, sh, r); sh.uniforms.uApaga = uApaga; sh.uniforms.uFocoA = uFocoA; sh.uniforms.uNocheA = uNoche;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPa;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wpA = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwpA = instanceMatrix * wpA;\n#endif\nvPa = (modelMatrix * wpA).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uApaga; uniform vec3 uFocoA; uniform float uNocheA; varying vec3 vPa;')
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (uApaga > 0.001) { float fa = 1. - smoothstep(uFocoA.z, uFocoA.z + 25., length(vPa.xy - uFocoA.xy)); float gA = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114)); vec3 nb = mix(vec3(0.90, 0.91, 0.92), vec3(0.07, 0.09, 0.15), uNocheA); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(gA), nb, 0.55), uApaga * (1. - fa) * 0.78); }'); };
      m.customProgramCacheKey = () => key + '|apaga'; m.needsUpdate = true; });
    map.addLayer(capa, opts && opts.antes);
    window.__ciudad3d = { n: feats.length, arboles: arb.length, palmas: arbP.length, faroles: far.length, dieci: dieci.length, ms: Math.round(performance.now() - T0), tri: (P.length + R.length) / 9, losas: LS.length / 9, barandas: GS.length / 9 };
    return window.__ciudad3d;
  });
}

const map = new maplibregl.Map({ container: 't2080map', attributionControl: false,
  style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#DCE5E4' } }] },
  center: [-79.49, 9.0], zoom: 11.2, pitch: 0, bearing: 0, maxPitch: 80, maxZoom: 18.3, antialias: true });

/* Se anota cuándo el mapa terminó de arrancar: con los datos precargados pueden llegar antes o después, y map.loaded() puede dar falso aunque ya haya arrancado */
let arrancó = false; map.once('load', () => { arrancó = true; });
let done = 0;
/* Rapidez: tierra, agua y calles son los mismos archivos que la página ya precargó en la cabecera; si están, se reusan (sin bajar dos veces) */
const PRE = {}; document.querySelectorAll('link[rel=preload][href*="/data/"]').forEach(l => { const n = l.href.split('/').pop(); if (/^(land|water|roads)\.geojson$/.test(n)) PRE[n] = l.href; });
const get = f => (PRE[f] ? fetch(PRE[f]).catch(() => fetch(BASE + 'data/' + f)) : fetch(BASE + 'data/' + f)).then(r => r.json()).then(j => { $('#carga').textContent = 'Preparando la ciudad · ' + (++done) + ' de 6'; return j; });
function decode(b) {
  return { type: 'FeatureCollection', features: b.b.map(r => { let x = r[1], y = r[2]; const ring = [[b.x0 + x / b.q, b.y0 + y / b.q]];
    for (let j = 3; j < r.length; j += 2) { x += r[j]; y += r[j + 1]; ring.push([b.x0 + x / b.q, b.y0 + y / b.q]); }
    ring.push(ring[0]); return { type: 'Feature', properties: { h: r[0] }, geometry: { type: 'Polygon', coordinates: [ring] } }; }) };
}
function inRing(p, r) { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) s = !s; } return s; }

Promise.all(['land.geojson', 'water.geojson', 'roads.geojson', 'bld9.json', 'proyectos.json'].map(get).concat(get('hitos3d.geojson').catch(() => ({ type: 'FeatureCollection', features: [] }))).concat(/[?&]ciudad=0\b/.test(location.search) ? Promise.resolve(null) : get('piso-cde.json').catch(() => null))).then(([land, water, roads, bj, pj, h3, piso]) => {
  const U = pj.ubicaciones, bld = decode(bj), kx = 1 / (111320 * Math.cos(9 * Math.PI / 180)), ky = 1 / 110570;
  /* Alturas verificadas de torres vecinas (CTBUH / Wikipedia, 12 dic 2026): corrigen la altura de Overture del edificio que contiene el punto */
  /* Ten Tower: 0.35.1 (TJ, 12 dic 2026: con 54 pisos no puede ser más alta que la Torre Uno de Dieci, 56). Las listas (Wikipedia, SKYDB, scraperbase)
     dicen 221 m, que daría 4,1 m por piso, fuera de lo normal; OpenStreetMap/Overture dice 160 m (≈ 3 m por piso, coherente con Dieci). Se usa 160 m, PENDIENTE de confirmar. */
  [[[-79.46723, 9.01029], 160, 'Ten Tower, 54 p (OSM; listas dicen 221)'], [[-79.46826, 9.01066], 214, 'The Paramount, 59 p (CTBUH)'], [[-79.466, 9.01046], 242, 'Pearl Tower, 70 p'],
   [[-79.46425, 9.01069], 257, 'Ocean Two, 73 p (CTBUH)'], [[-79.46374, 9.01078], 260, 'Vitri, 74 p (CTBUH)']].forEach(([c, h]) => {
    const f = bld.features.find(f => inRing(c, f.geometry.coordinates[0])); if (f) f.properties.h = h; });
  const proj = PP.map(([id, n, z, e, f, url]) => ({ id, n, z, e, f, url, u: U[id] })).filter(p => p.u && p.u.ll);
  /* Torres TERO: huella real si cae en un edificio, si no un cuadrado de 32 m. Altura publicada, o pisos x 3,25 m, o 90 m de ejemplo. */
  /* Torres con forma propia (TJ, 12 dic 2026: «renderizar la torre para ver cómo se ve el proyecto»).
     Dieci by Pininfarina: dos torres gemelas con balcones curvos que se alternan piso a piso, como en los renders del proyecto.
     Medidas y orientación ESTIMADAS a partir de los renders (núcleo ~28 × 20 m, 12 m entre torres, eje a 20°); pisos según data/proyectos.json. */
  const MODELOS = {
    /* Dieci (Pininfarina, Costa del Este). Forma leída de los renders oficiales de la ficha (12 dic 2026): dos torres casi pegadas
       sobre un podio común, la alta (47 pisos) angosta con puntas redondeadas y la baja (42 pisos) casi cuadrada, losas de balcón
       blancas en cada piso (en la baja con onda) y remate abierto con jardín. Pisos 47 y 42: foro SkyscraperCity (ESTIMADO).
       Medidas en metros ESTIMADO por proporción en los renders; exactas solo con planos de la promotora. */
    dieci: {
      /* Altura: regla única (47 x 3,5 m ≈ 165 m y 42 x 3,5 ≈ 147 m, ESTIMADO). Anchos medidos por proporción alto/ancho en los dos renders oficiales. */
      /* Lote: al sur del Panama Design Center, frente a la avenida (lado oeste). Las torres van en línea norte-sur paralelas a la avenida:
         la alta al norte, junto al PDC; la baja al sur. Deducido de los renders (el PDC de vidrio a su lado y la ciudad y el cerro Ancón al fondo). ESTIMADO. */
      /* Plano de ubicación del brochure completo (DIECI.pdf, p. 38–45, 12 dic 2026): Torre 1 (alta) alargada norte-sur junto a la avenida,
         Torre 2 (baja) alargada este-oeste al suroeste, en L, alineadas por el lado sur; podio ≈ 71 × 50 m. Medidas a escala con la
         unidad A1 (113 m², ≈ 11,4 × 10 m): T1 ≈ 20 × 36 m, T2 ≈ 36 × 19 m (ESTIMADO, ±10 %). Ejes alineados con la avenida (≈ 5°).
         Altura: el brochure da el piso 37 a ≈ 103–104 m (p. 46–47, VERIFICADO) → 2,8 m por piso; con 47 y 42 pisos (foro, ESTIMADO)
         la Torre 1 llega a ≈ 132 m. Conteo de losas en el render oficial de fachada (3.840 px, 12 dic 2026): Torre 1 = 44 losas sobre el lobby
         de doble altura (≈ 46–47 niveles, coincide con 47); Torre 2 = 38 losas (≈ 40 niveles; el foro decía 42). ESTIMADO hasta la ficha técnica. */
      /* 0.34.0: misma regla que todas las torres (pisos x 3,5 m, ESTIMADO) para comparar parejo con las vecinas, cuyas alturas CTBUH
         incluyen lobby, remate y corona (Ten Tower 221 m / 54 pisos ≈ 4,1 m por piso). La cifra del brochure (piso 37 ≈ 104 m, 2,8 m) daba
         ≈ 157 m y hacía ver a Dieci mucho más baja que torres con menos pisos. Altura oficial: pendiente con Marjalizo. */
      /* 0.35.0 (TJ, 12 dic 2026): 2,8 m por piso VERIFICADO por TJ en la ficha técnica del Drive (coincide con piso 37 ≈ 104 m del brochure).
         Torre Uno 56 pisos ≈ 157 m y Torre Due 49 ≈ 137 m, más el remate abierto. El lobby ocupa 3 pisos (podio de 3 niveles).
         ?piso=3.5 permite comparar en el sitio de prueba (solo Dieci). */
      eje: 5, podio: 3, fh: (function () { const v = parseFloat(new URLSearchParams(location.search).get('piso')); return v > 2 && v < 5 ? v : 2.8; })(),
      /* x a lo largo de la línea entre torres. 0 = alta (la que se toca), 1 = baja */
      /* Brochure oficial (DIECI New Brochure 2025-1-19, p. 19) y plano «Torre Due» 183 m² (Drive comercial, 12 dic 2026):
         Torre 1 (alta) tipologías A1/A2 113 m², B1/B2 113 m², E 184 m²; Torre 2 (baja) A1/A2, B1/B2, F 183 m² (VERIFICADO).
         Planta tipo ≈ 4 × 113 + 184 ≈ 640 m² vendibles + núcleo y pasillos ≈ 800 m² por torre (ESTIMADO). El plano de ubicación
         del 183 m² muestra la Torre 1 alargada de frente y la Torre 2 alargada de lado (ESTIMADO). */
      /* PISOS VERIFICADOS (calculadora oficial diecipanama.com/calculator, 12 dic 2026): unidades en venta de la Torre Uno del piso 11 al 56
         y de la Torre Due del 11 al 49 (11–16 con unidades C y D). Son las que quedan a la venta: puede haber pisos más altos ya vendidos.
         El conteo de losas en el render y el «47p 42p» del foro estaban MAL. Altura: 56 x 3,5 m ≈ 196 m la Torre Uno y 49 x 3,5 ≈ 172 m la Due, más el remate abierto (ESTIMADO). */
      /* LOTE CONFIRMADO POR TJ (12 dic 2026, captura de Google Maps y Street View): esquina noroeste de Av. Costa del Mar con
         C. Villanueva, entre el PDC (norte) y la avenida (sur), frente a Botánica Costa del Este y a PH Ten Tower. El lote mide
         ≈ 42 m de norte a sur entre el PDC y la calle, por eso el podio va a 71 × 42 m (ESTIMADO). */
      torres: [{ cx: 25.7, cy: -2, w: 20, d: 36, r: 6, pisos: 56 }, { cx: -11, cy: -11.5, w: 36, d: 19, r: 3.5, pisos: 49, onda: 1 }],
      punto(p, x, y) { const a = this.eje * Math.PI / 180, kx = 1 / (111320 * Math.cos(p.u.ll[1] * Math.PI / 180)), ky = 1 / 110570;
        return [p.u.ll[0] + (x * Math.cos(a) - y * Math.sin(a)) * kx, p.u.ll[1] + (x * Math.sin(a) + y * Math.cos(a)) * ky]; },
      /* Rectángulo de esquinas redondeadas, crecido "o" metros; "onda" saca los lados largos en olas que cambian de fase por piso */
      rr(t, o, fase) { const W = t.w / 2 + o, D = t.d / 2 + o, r = Math.min(t.r + o, Math.min(W, D)), pts = [], C = [[W - r, D - r, 0], [-W + r, D - r, 90], [-W + r, -D + r, 180], [W - r, -D + r, 270]];
        C.forEach(([x, y, a0]) => { for (let k = 0; k <= 6; k++) { const a = (a0 + 15 * k) * Math.PI / 180; pts.push([t.cx + x + r * Math.cos(a), (t.cy || 0) + y + r * Math.sin(a)]); }
          if (fase != null && (a0 === 0 || a0 === 180)) { const s = a0 === 0 ? 1 : -1; for (let i = 1; i < 12; i++) { const u = i / 12, x2 = s * (W - r - 2 * (W - r) * u);
            pts.push([t.cx + x2, (t.cy || 0) + s * (D + 1.1 * Math.max(0, Math.sin(Math.PI * (2 * u + fase))))]); } } });
        pts.push(pts[0]); return pts; },
      anillo(p, pts) { return pts.map(q => this.punto(p, q[0], q[1])); },
      nucleos(p) { return this.torres.map(t => this.anillo(p, this.rr(t, 0))); },
      piezas(p) { const n = p.u.pisos || 56, fh = p.h / n, out = [], f = (b, h, k, ring, hoyo) => out.push({ type: 'Feature', properties: { b, h, k }, geometry: { type: 'Polygon', coordinates: hoyo ? [ring, hoyo] : [ring] } });
        const P = this.podio * fh;
        /* Podio común con jardín en la cubierta */
        f(0, P, 'p', this.anillo(p, [[-35.5, -21], [35.5, -21], [35.5, 21], [-35.5, 21], [-35.5, -21]]));
        f(P, P + 0.6, 'v', this.anillo(p, [[-34.5, -20], [34.5, -20], [34.5, 20], [-34.5, 20], [-34.5, -20]]));
        this.torres.forEach((t, j) => { const H = j === 0 ? p.h : Math.round(t.pisos * fh);
          /* Fachada con su color real (vidrio gris azulado), también sobre la torre que se toca, para que no se vea verde */
          f(0, H, 'n', this.anillo(p, this.rr(t, 0.08)));
          /* 0.35.0 según el render oficial (TJ: «la torre tal cual»): losas de balcón crema que sobresalen ≈ 1,6 m en cada piso residencial,
             lobby de 3 pisos con pilastras verticales blancas, y remate con marco abierto, postes en las esquinas y árboles en la azotea. Medidas ESTIMADO. */
          for (let i = 1; i < t.pisos; i++) { if (i < this.podio) continue; f(i * fh - 0.85, i * fh, 'b', this.anillo(p, this.rr(t, 1.6, t.onda ? (i % 2) * 0.5 : null))); }
          { const W = t.w / 2 + 0.6, D = t.d / 2 + 0.6, L = this.podio * fh, aleta = (x, y) => f(0, L, 'b', this.anillo(p, [[t.cx + x - 0.25, (t.cy || 0) + y - 0.25], [t.cx + x + 0.25, (t.cy || 0) + y - 0.25], [t.cx + x + 0.25, (t.cy || 0) + y + 0.25], [t.cx + x - 0.25, (t.cy || 0) + y + 0.25], [t.cx + x - 0.25, (t.cy || 0) + y - 0.25]]));
            for (let x = -W + t.r; x <= W - t.r; x += 3) { aleta(x, D); aleta(x, -D); } for (let y = -D + t.r; y <= D - t.r; y += 3) { aleta(W, y); aleta(-W, y); } }
          { const W = t.w / 2 + 0.2 - t.r * 0.3, D = t.d / 2 + 0.2 - t.r * 0.3, poste = (x, y) => f(H, H + 5.2, 'b', this.anillo(p, [[t.cx + x - 0.35, (t.cy || 0) + y - 0.35], [t.cx + x + 0.35, (t.cy || 0) + y - 0.35], [t.cx + x + 0.35, (t.cy || 0) + y + 0.35], [t.cx + x - 0.35, (t.cy || 0) + y + 0.35], [t.cx + x - 0.35, (t.cy || 0) + y - 0.35]]));
            poste(W, D); poste(-W, D); poste(W, -D); poste(-W, -D); poste(0, D); poste(0, -D);
            const arbol = (x, y, r) => { const c = []; for (let k = 0; k <= 8; k++) { const a = k * Math.PI / 4; c.push([t.cx + x + r * Math.cos(a), (t.cy || 0) + y + r * Math.sin(a)]); } f(H + 1.3, H + 5.5, 'v', this.anillo(p, c)); };
            arbol(W * 0.55, D * 0.5, 1.6); arbol(-W * 0.5, D * 0.55, 1.3); arbol(-W * 0.45, -D * 0.5, 1.7); arbol(W * 0.4, -D * 0.6, 1.2); }
          /* Piso de piscina sobre el último piso residencial, en cada torre (TJ, 12 dic 2026). Altura del nivel ≈ 5 m ESTIMADO:
             losa, agua y el marco abierto del remate que se ve en los renders. */
          f(H, H + 0.9, 'p', this.anillo(p, this.rr(t, 0)));
          f(H + 0.9, H + 1.3, 'w', this.anillo(p, this.rr(t, -4)));
          f(H + 4.6, H + 5.2, 'c', this.anillo(p, this.rr(t, 1.5)), this.anillo(p, this.rr(t, 0.2)).reverse()); });
        return out; }
    }
  };
  const towers = proj.map(p => {
    let ring = null; const ll = p.u.ll;
    for (let i = 0; i < bld.features.length; i++) { const r = bld.features[i].geometry.coordinates[0]; if (inRing(ll, r) && bld.features[i].properties.h > 15) { ring = r; bld.features.splice(i, 1); break; } }
    if (!ring) { const dx = 16 * kx, dy = 16 * ky, [x, y] = ll; ring = [[x - dx, y - dy], [x + dx, y - dy], [x + dx, y + dy], [x - dx, y + dy], [x - dx, y - dy]]; }
    /* Regla única de altura (TJ, 12 dic 2026: «todo con el mismo formato, tamaños reales»): altura publicada; si no hay, pisos x 3,5 m.
       3,5 m sale de torres de Panamá con altura oficial (CTBUH/Wikipedia): Pearl 242 m/70 p, Ocean Two 257/73, Vitri 260/74, Sky Residences 180/51, La Maison 235/62 → 3,4–3,6 m por piso con remate (ESTIMADO). */
    p.h = Math.round(p.u.alto || (p.u.pisos ? p.u.pisos * 3.5 : 90));
    if (MODELOS[p.id]) { ring = MODELOS[p.id].nucleos(p)[0]; if (MODELOS[p.id].alto && !p.u.alto) p.h = MODELOS[p.id].alto; if (MODELOS[p.id].fh && p.u.pisos) p.h = Math.round(p.u.pisos * MODELOS[p.id].fh); }
    return { type: 'Feature', properties: { id: p.id, z: p.z, h: p.h }, geometry: { type: 'Polygon', coordinates: [ring] } };
  });
  /* Torres sobre podio (TJ, 12 dic 2026: «la torre de enfrente se ve gigante», «todo proporcional»). En OpenStreetMap/Overture la huella
     de muchas torres altas es el lote completo con su podio; al subirla entera a 200+ m sale un bloque macizo varias veces más grueso
     que la torre real. Regla única para todas: si la huella pasa de 1.300 m² y la altura de 60 m, la huella completa queda como podio
     de 24 m (≈ 7 pisos) y la torre sube desde el centro con una planta de 1.000 m², típica de las torres residenciales de Panamá
     (Dieci ≈ 720 m² según su brochure). ESTIMADO hasta tener la huella de cada torre. */
  const areaM2 = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += (r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]); return Math.abs(a / 2) / (kx * ky); };
  const centroK = (r, k) => { const n0 = r.length - 1; let cx = 0, cy = 0; for (let i = 0; i < n0; i++) { cx += r[i][0]; cy += r[i][1]; } cx /= n0; cy /= n0; return r.map(q => [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k]); };
  const podios = [];
  bld.features.forEach(f => { const h = f.properties.h, r = f.geometry.coordinates[0]; if (h < 60) return; const A = areaM2(r); if (A < 1300) return;
    podios.push({ type: 'Feature', properties: Object.assign({}, f.properties, { h: Math.min(24, h) }), geometry: { type: 'Polygon', coordinates: [r] } });
    f.geometry = { type: 'Polygon', coordinates: [centroK(r, Math.sqrt(1000 / A))] }; });
  bld.features.push(...podios);
  towers.forEach(t => { const p = proj.find(q => q.id === t.properties.id); if (!p || MODELOS[p.id]) return; const r = t.geometry.coordinates[0], A = areaM2(r);
    if (t.properties.h >= 60 && A > 1300) t.geometry.coordinates = [centroK(r, Math.sqrt(1000 / A))]; });
  /* Lugares conocidos en 3D: se quita la huella genérica que ya existía debajo y el Casco Antiguo se muestra completo (también lo bajo) */
  const edif = h3.features.filter(f => f.properties.t === 'edif' || f.properties.t === 'bio');
  bld.features = bld.features.filter(f => { const p = f.geometry.coordinates[0][0]; return !edif.some(e => inRing(p, e.geometry.coordinates[0])); });
  bld.features.forEach(f => { const [x, y] = f.geometry.coordinates[0][0]; if (x > -79.539 && x < -79.530 && y > 8.9495 && y < 8.9575) f.properties.c = 1; });
  const halo = { type: 'FeatureCollection', features: proj.map(p => ({ type: 'Feature', properties: { z: p.z }, geometry: { type: 'Point', coordinates: p.u.ll } })) };

  const go = () => {
    /* ?ciudad=3d: los edificios de la zona de prueba los dibuja la ciudad 3D propia (ver ciudad3d); fuera de la caja todo sigue igual */
    const C3 = !/[?&]ciudad=0\b/.test(location.search), zona3 = [];
    if (C3) { const [x0, y0, x1, y1] = CIUDAD3D.caja; bld.features.forEach(f => { const r = f.geometry.coordinates[0], p = r[0]; if (p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1) { f.properties.z3 = 1; zona3.push(f); } }); }
    /* maxzoom bajo: el mapa corta los datos en cuadros una sola vez y al acercar los reusa (antes los recortaba en cada nivel y se demoraba) */
    map.addSource('land', { type: 'geojson', data: land, maxzoom: 13, buffer: 32 }); map.addSource('water', { type: 'geojson', data: water, maxzoom: 13, buffer: 32 });
    /* Ancho de calle en METROS reales (crece x2 por nivel de zoom, como los edificios): antes se quedaba fijo en píxeles desde zoom 17 y de cerca las calles se veían como hilos.
       Carril por sentido ESTIMADO: autopista 14 m, avenida 11, terciaria 9, residencial 7, otras 5; la acera suma ext metros. */
    const anchoCalle = (z0, a0, b0, ext) => { const m = k => ['match', ['get', 'c'], ['motorway', 'trunk'], (14 + ext) * k, ['primary', 'secondary'], (11 + ext) * k, 'tertiary', (9 + ext) * k, 'residential', (7 + ext) * k, (5 + ext) * k];
      return ['interpolate', ['exponential', 2], ['zoom'], z0, ['match', ['get', 'c'], ['motorway', 'trunk'], a0, b0], 15, m(0.212), 22, m(27.1)]; };
    map.addSource('roads', { type: 'geojson', data: roads, maxzoom: 14, buffer: 32 }); map.addSource('bld', { type: 'geojson', data: bld, maxzoom: 15, buffer: 32 });
    map.addSource('t', { type: 'geojson', data: { type: 'FeatureCollection', features: towers } }); map.addSource('halo', { type: 'geojson', data: halo });
    map.addLayer({ id: 'land', type: 'fill', source: 'land', filter: ['!', ['in', ['get', 's'], ['literal', ['reef', 'physical']]]], paint: { 'fill-color': ['match', ['get', 's'], ['forest', 'tree', 'grass', 'shrub', 'wetland'], '#E5EADF', '#F3F1EC'] } });
    map.addLayer({ id: 'water', type: 'fill', source: 'water', filter: ['!=', ['get', 's'], 'physical'], paint: { 'fill-color': '#DCE5E4' } });
    /* Suelo y mar REALES (TJ eligió «A + B», 12 dic 2026): foto satelital propia hecha con Sentinel-2 de Copernicus (datos libres, uso comercial permitido
       con atribución), mediana de escenas de ene–mar 2026 sin nubes. Amplio ~25 m/px y núcleo de la ciudad ~9 m/px. Las calles, árboles y edificios van encima. */
    const DSAT = (typeof BASE !== 'undefined' ? BASE : '') + 'data/';
    if (/[?&]sat=1\b/.test(location.search)) {
    map.addSource('satA', { type: 'image', url: DSAT + 'sat-amplio.jpg', coordinates: [[-79.75, 9.22], [-79.28, 9.22], [-79.28, 8.85], [-79.75, 8.85]] });
    map.addSource('satN', { type: 'image', url: DSAT + 'sat-nucleo.jpg', coordinates: [[-79.56, 9.04], [-79.43, 9.04], [-79.43, 8.95], [-79.56, 8.95]] });
    ['satA', 'satN'].forEach(id => map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 0, 'raster-saturation': -0.08, 'raster-contrast': 0.04, 'raster-brightness-max': 1, /* de muy cerca la foto (9 m/px) se ve borrosa: se mezcla con el suelo limpio */ 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 1, 16.8, 0.5] } })); }
    /* Aceras: borde fino y un poco más oscuro bajo cada calle, para que las vías se lean como calles con acera (sutil) */
    map.addLayer({ id: 'aceras', type: 'line', source: 'roads', minzoom: 13, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#E6E2DA', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, 1],
      'line-width': anchoCalle(13, 2.4, 1, 5) } });
    map.addLayer({ id: 'roads', type: 'line', source: 'roads', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#FBFAF7',
      'line-width': anchoCalle(11, 1.2, 0.3, 0) } });
    if (piso && piso.caja) ponPiso(piso);
    map.addLayer({ id: 'halo', type: 'circle', source: 'halo', paint: { 'circle-color': '#54B772', 'circle-blur': 1, 'circle-opacity': 0.0,
      'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 11, 5, 16, 70] } });
    map.addSource('h3', { type: 'geojson', data: h3, maxzoom: 15 });
    map.addLayer({ id: 'pistas', type: 'fill', source: 'h3', filter: ['==', ['get', 't'], 'pista'], paint: { 'fill-color': '#D9D5CE' } });
    /* Carga: mientras la ciudad 3D se arma, los edificios de la zona se ven como volúmenes simples (antes quedaba vacío varios segundos) */ const fBld = ['all', ['!=', ['get', 'z3'], 1], ['any', ['>=', ['get', 'h'], 9], ['==', ['get', 'c'], 1]]];
    map.addLayer({ id: 'bld', type: 'fill-extrusion', source: 'bld', filter: C3 ? fBld.slice(0, 1).concat([fBld[2]]) : fBld, paint: { 'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'h'], 9, '#F1EFEA', 60, '#E7E4DE', 180, '#DAD7D0'],
      'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.9, 'fill-extrusion-vertical-gradient': true } });
    map.addLayer({ id: 't', type: 'fill-extrusion', source: 't', paint: { 'fill-extrusion-color': '#CDE6D4', 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 1, 'fill-extrusion-vertical-gradient': true } });
    /* 0.46.0 (TJ: «haciendo zoom no me deja seleccionar DH»): las torres que dibuja la ciudad 3D (Dieci y las TERO con forma propia) dejaban su prisma verde
       a ras de piso y solo se podían tocar en la base. Esta capa invisible tiene la altura completa de cada torre y solo sirve para tocarla. */
    /* Dieci son dos torres sobre un podio: se puede tocar cualquiera de las dos (antes solo respondía la huella de una) */
    const hits = []; towers.forEach(t => { const id = t.properties.id, M = MODELOS[id], p = proj.find(q => q.id === id);
      if (!M || !p || !M.nucleos) { hits.push(t); return; } const fh = p.h / (p.u.pisos || 56);
      M.nucleos(p).forEach((r, j) => hits.push({ type: 'Feature', properties: { id, h: j === 0 ? p.h : Math.round(M.torres[j].pisos * fh) }, geometry: { type: 'Polygon', coordinates: [r] } }));
      hits.push({ type: 'Feature', properties: { id, h: (M.podio || 3) * fh }, geometry: { type: 'Polygon', coordinates: [M.anillo(p, [[-35.5, -21], [35.5, -21], [35.5, 21], [-35.5, 21], [-35.5, -21]])] } }); });
    map.addSource('tHit', { type: 'geojson', data: { type: 'FeatureCollection', features: hits } });
    map.addLayer({ id: 'tHit', type: 'fill-extrusion', source: 'tHit', paint: { 'fill-extrusion-color': '#000000', 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0 } });
    /* Torres modeladas: núcleo de la gemela y balcones (ver MODELOS) */
    const piezas = []; proj.forEach(p => { if (MODELOS[p.id]) piezas.push(...MODELOS[p.id].piezas(p)); });
    /* Mismo formato para todas las torres (TJ, 12 dic 2026: «todo proporcional, como en la realidad»):
       cada piso se marca con una losa fina, en las vecinas de 40 m o más y en las torres TERO sin modelo propio, con la misma regla de 3,5 m.
       Así ninguna se ve como un bloque liso y las alturas se pueden comparar contando pisos. */
    const escala = (r, k) => { const n0 = r.length - 1; let cx = 0, cy = 0; for (let i = 0; i < n0; i++) { cx += r[i][0]; cy += r[i][1]; } cx /= n0; cy /= n0; return r.map(q => [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k]); };
    const losas = [];
    bld.features.forEach(f => { const h = f.properties.h; if (h < 40 || f.properties.z3) return; const n = Math.round(h / 3.5), fh = h / n, r = escala(f.geometry.coordinates[0], 1.012);
      for (let i = 1; i < n; i++) losas.push({ type: 'Feature', properties: { b: i * fh - 0.45, h: i * fh }, geometry: { type: 'Polygon', coordinates: [r] } });
      losas.push({ type: 'Feature', properties: { b: h, h: h + 1.6 }, geometry: { type: 'Polygon', coordinates: [escala(f.geometry.coordinates[0], 1.02)] } }); });
    towers.forEach(t => { const p = proj.find(q => q.id === t.properties.id); if (!p || MODELOS[p.id]) return; const h = p.h, n = Math.max(4, Math.round(p.u.pisos || h / 3.5)), fh = h / n, r0 = t.geometry.coordinates[0];
      for (let i = 1; i < n; i++) piezas.push({ type: 'Feature', properties: { b: i * fh - 0.5, h: i * fh, k: 'b' }, geometry: { type: 'Polygon', coordinates: [escala(r0, 1.035)] } });
      piezas.push({ type: 'Feature', properties: { b: h + 3.5, h: h + 4.1, k: 'c' }, geometry: { type: 'Polygon', coordinates: [escala(r0, 1.05), escala(r0, 0.98).reverse()] } }); });
    map.addSource('losas', { type: 'geojson', data: { type: 'FeatureCollection', features: losas }, maxzoom: 15 });
    map.addLayer({ id: 'losas', type: 'fill-extrusion', source: 'losas', minzoom: 13.8, paint: { 'fill-extrusion-color': '#FBFAF7', 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.9 } }, 't');
    { const sp = map.setPaintProperty.bind(map); map.setPaintProperty = (l, k, v, o) => { sp(l, k, v, o); if (l === 'bld' && k === 'fill-extrusion-opacity' && map.getLayer('losas')) sp('losas', k, v == null ? 0.9 : v, o); }; }
    map.addSource('modelo', { type: 'geojson', data: { type: 'FeatureCollection', features: piezas } });
    map.addLayer({ id: 'modelo', type: 'fill-extrusion', source: 'modelo', minzoom: 13.5, paint: { 'fill-extrusion-color': ['match', ['get', 'k'], 'n', '#BFC8CD', 'p', '#ECE6DC', 'v', '#7FA77F', 'w', '#8CC3D1', '#F2EDE4'], 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 1, 'fill-extrusion-vertical-gradient': true } });
    map.setLight({ anchor: 'map', position: [1.3, 210, 35], color: '#FFF8EE', intensity: 0.55 });
    map.addLayer({ id: 'h3', type: 'fill-extrusion', source: 'h3', filter: ['!=', ['get', 't'], 'pista'], paint: { 'fill-extrusion-color': ['match', ['get', 't'], 'puente', '#BDB7AE', 'bio', '#E6DCCB', '#E9E5DD'], 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.95, 'fill-extrusion-vertical-gradient': true } }, 't');
    barcos(); aviones();
    if (C3) ciudad3d(map, zona3, land, { agua: water, antes: 't', torres: towers.filter(t => !MODELOS[t.properties.id] && !ESTILOS_TERO[t.properties.id]), torresEstilo: towers.filter(t => ESTILOS_TERO[t.properties.id]), calles: roads, piso, modelo: piezas, fh: MODELOS.dieci.fh }).then(r => { map.setFilter('bld', fBld); if (piezas.length) { map.setLayoutProperty('modelo', 'visibility', 'none'); /* La torre de Dieci la dibuja la ciudad 3D: el prisma verde queda a ras de piso (se sigue pudiendo tocar en su base) */ map.setPaintProperty('t', 'fill-extrusion-height', ['case', ['in', ['get', 'id'], ['literal', Object.keys(MODELOS).concat(Object.keys(ESTILOS_TERO))]], 0.5, ['get', 'h']]); } cielo3d(); console.log('ciudad3d', JSON.stringify(r)); }).catch(e => console.warn('ciudad3d no cargó', e));
    pintaTema();

    /* Nombres de proyecto (solo en la zona elegida), nombres de zona (solo en la vista de ciudad), lugares conocidos */
    /* Un nombre por torre, flotando sobre su punta. Proyectos en el mismo edificio comparten la etiqueta. */
    const grupos = {};
    proj.forEach(p => { const k = p.u.ll.join(); (grupos[k] = grupos[k] || []).push(p); });
    const vistoZ = {};
    const labels = Object.values(grupos).map(ps => { const el = document.createElement('div'); el.className = 'pm lejos'; vistoZ[ps[0].z] = (vistoZ[ps[0].z] || 0) + 1; el.style.setProperty('--d', (vistoZ[ps[0].z] - 1) * 0.07 + 's');
      el.innerHTML = '<span>' + ps.map(p => '<button data-id="' + esc(p.id) + '">' + esc(p.n) + '</button>').join('') + '</span><i></i>';
      el.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); ficha(proj.find(p => p.id === b.dataset.id)); });
      const L = { ps, el, z: ps[0].z, h: Math.max(...ps.map(p => p.h)), m: new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(ps[0].u.ll).addTo(map) };
      ps.forEach(p => p.L = L); return L; });
    /* Altura en pantalla de la punta de la torre y nombres que no se tapan entre sí */
    let ult = 0;
    function alza(e) {
      const ahora = performance.now(), choca = !e || e.type === 'moveend' || ahora - ult > 450; if (choca) ult = ahora;
      const zr = $('#zona').getBoundingClientRect(), hr = $('#zona').parentElement.querySelector('header').getBoundingClientRect();
      const ppm = 512 * Math.pow(2, map.getZoom()) / (40075016.7 * Math.cos(9 * Math.PI / 180)), sp = Math.sin(map.getPitch() * Math.PI / 180), cajas = $('#zona').classList.contains('tapado') ? [hr] : [zr, hr];
      if (actual === 'ciudad' && choca) [...Z.slice(1)].sort((a, b) => b.n - a.n).forEach(z => {
        const r = z.el.getBoundingClientRect(), no = r.left < 6 || r.right > innerWidth - 6 || cajas.some(c => r.left < c.right + 8 && r.right > c.left - 8 && r.top < c.bottom + 6 && r.bottom > c.top - 6);
        z.el.classList.toggle('tapa', no); if (!no) cajas.push(r); });
      labels.filter(L => L.z === actual).sort((a, b) => (b.ps.some(p => p.id === sel) - a.ps.some(p => p.id === sel)) || b.h - a.h).forEach(L => {
        L.m.setOffset([0, -Math.min(L.h * ppm * sp, innerHeight * 0.45)]);
        if (!choca) return;
        const r = L.el.getBoundingClientRect(), tapa = cajas.some(c => r.left < c.right + 4 && r.right > c.left - 4 && r.top < c.bottom + 2 && r.bottom > c.top - 2);
        const fuera = r.left < 4 || r.right > innerWidth - 4; const no = tapa || fuera || cajas.length >= (innerWidth > 900 ? 8 : 5); L.el.classList.toggle('tapa', no); if (!no) cajas.push(r);
      });
    }
    map.on('move', alza); map.on('moveend', alza);
    /* Caja de la zona sin las torres sueltas que quedan muy lejos del grupo: así el foco es el conjunto principal */
    const caja = id => { const ps = proj.filter(p => p.z === id), med = k => ps.map(p => p.u.ll[k]).sort((x, y) => x - y)[ps.length >> 1];
      const m = [med(0), med(1)], dd = p => Math.hypot((p.u.ll[0] - m[0]) * 0.988, p.u.ll[1] - m[1]), ds = ps.map(dd).sort((x, y) => x - y), lim = Math.max(ds[ds.length >> 1] * 2.2, 0.006);
      const b = new maplibregl.LngLatBounds(); ps.filter(p => dd(p) <= lim).forEach(p => b.extend(p.u.ll)); return b; };
    const centro = id => { const ps = proj.filter(p => p.z === id); return [ps.reduce((a, p) => a + p.u.ll[0], 0) / ps.length, ps.reduce((a, p) => a + p.u.ll[1], 0) / ps.length]; };
    Z.slice(1).forEach(z => { z.c = centro(z[0]); z.n = proj.filter(p => p.z === z[0]).length; const el = document.createElement('div'); el.className = 'zn'; el.setAttribute('role', 'button'); el.tabIndex = 0; el.onclick = e => { e.stopPropagation(); vib(6); para(); zona(Z.indexOf(z)); }; el.onkeydown = e => { if (e.key === 'Enter') el.onclick(e); };
      el.innerHTML = esc(z[1]) + '<small>' + z.n + (z.n === 1 ? ' proyecto' : ' proyectos') + '</small>'; z.el = el; new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -14] }).setLngLat(z.c).addTo(map); });
    $('#zona').parentElement.classList.add('vuela');
    /* Nombres sutiles de lugares conocidos: solo en la vista de la ciudad */
    const hitos = H.map(h => { const el = document.createElement('button'); el.className = 'hito'; el.type = 'button'; el.setAttribute('aria-label', 'Ver ' + h[0] + ' de cerca'); el.innerHTML = '<i></i>' + esc(h[0]); new maplibregl.Marker({ element: el, anchor: 'left', offset: [-3, 0] }).setLngLat(h[1]).addTo(map);
      /* Tocar el nombre acerca la cámara al lugar */
      el.onclick = e => { e.stopPropagation(); para(); vib(8); ver++; const lejos = /Tocumen/.test(h[0]), canal = /Canal/.test(h[0]);
        const zt = $('#zona'); zt.classList.add('cambia'); setTimeout(() => { zt.querySelector('h1').textContent = h[0]; zt.querySelector('p').innerHTML = '<b>' + (H3T[h[0]] || '') + '</b>'; zt.classList.remove('cambia'); }, 240);
        hitos.forEach(x => x.classList.add('oculto')); Z.slice(1).forEach(q => q.el.classList.add('oculto'));
        map.flyTo({ center: h[1], zoom: lejos ? 14.2 : canal ? 14.6 : 16, pitch: 62, bearing: map.getBearing() + 25, duration: RM ? 0 : 2600, curve: 1.4, essential: true }); };
      return el; });
    /* A primera vista solo torres y zonas; al acercar (zoom 12,7 o más) se muestran los lugares */
    const nivel = () => { const lj = map.getZoom() < 12.7; hitos.forEach(x => x.classList.toggle('peq', lj)); };
    map.on('zoom', nivel); nivel();
    if (/[?&]dbg\b/.test(location.search)) window.__m = map;

    /* Brillo que respira en las torres de la zona elegida */
    let actual = 'ciudad', t0 = performance.now();
    (function respira(t) { if (map.getLayer('halo')) { const a = RM ? 0.16 : 0.1 + 0.08 * (1 + Math.sin((t - t0) / 900)) / 2; map.setPaintProperty('halo', 'circle-opacity', ['case', ['==', ['get', 'z'], actual], a, actual === 'ciudad' ? a * 0.8 : 0]); } requestAnimationFrame(respira); })(t0);

    /* Selector de zonas */
    const dial = $('#dial');
    dial.innerHTML = Z.map((z, i) => '<button role="tab" data-i="' + i + '">' + esc(z[1] === 'Panamá' ? 'Toda la ciudad' : z[1]) + '</button>').join('');
    const btns = [...dial.children];
    let girando = false, tocado = false, ver = 0, auto = 0, sel = null;
    /* Computador: toda la ciudad (de la entrada del Canal a Santa María) en el espacio libre a la derecha del panel y bajo el título */
    function vistaPC() {
      const g = $('#guia').getBoundingClientRect(), izq = innerWidth > 900 ? Math.round(g.right + 40) : 40;
      const c = map.cameraForBounds([[-79.528, 8.968], [-79.438, 9.034]], { padding: { left: izq, right: 50, top: Math.round(innerHeight * 0.24), bottom: 40 }, bearing: -12 });
      return c ? { center: c.center, zoom: Math.min(c.zoom + 0.45, 13), pitch: 58, bearing: -12 } : { center: [-79.5, 8.99], zoom: 11.6, pitch: 54, bearing: -12 };
    }
    function zona(i, suave, enTour) {
      const z = Z[i]; actual = z[0];
      btns.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
      auto = Date.now(); btns[i].scrollIntoView({ behavior: suave === false || RM ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      const zt = $('#zona'); zt.classList.add('cambia');
      setTimeout(() => { zt.querySelector('h1').textContent = z[1]; zt.querySelector('p').innerHTML = i === 0 ? '<b>Cada torre verde es un proyecto. Tócala para entrar.</b>' : '<b>' + esc(D[z[0]] || '') + '</b><i>' + z.n + (z.n === 1 ? ' proyecto · toca la torre' : ' proyectos · toca una torre') + '</i>'; zt.classList.remove('cambia'); }, 260);
      resalta(null);
      map.setPaintProperty('t', 'fill-extrusion-color', ['case', ['==', ['get', 'id'], sel || ''], '#2E6B45', ['==', ['get', 'z'], actual], '#54B772', actual === 'ciudad' ? '#7FC495' : '#D3E3D7']);
      /* En una zona, los edificios vecinos se vuelven translúcidos para que ninguna torre TERO quede escondida */
      map.setPaintProperty('bld', 'fill-extrusion-opacity', i === 0 ? 0.9 : 0.62);
      labels.forEach(L => L.el.classList.toggle('lejos', L.z !== actual)); alza();
      Z.slice(1).forEach(q => q.el.classList.toggle('oculto', i !== 0));
      hitos.forEach(h => h.classList.toggle('oculto', i !== 0));
      cerrar(); girando = false;
      const cam = i === 0 ? (innerWidth < 700 ? { center: [-79.487, 9.003], zoom: 12.45, pitch: 60, bearing: 72 } : vistaPC())
        : enc(z[0]);
      const my = ++ver;
      const raiz = $('#zona').parentElement; raiz.classList.add('vuela');
      map.flyTo(Object.assign(cam, { duration: RM ? 0 : (i === 0 ? 1600 : 3000), curve: 1.5, easing: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, essential: true }));
      map.once('moveend', () => { if (my !== ver) return; setTimeout(() => { if (my === ver) raiz.classList.remove('vuela'); }, 450); if (!tocado && !RM && !enTour) gira(); });
    }
    /* Encuadre de la zona: todas sus torres a la vista, entre el título de arriba y el selector de abajo */
    function enc(id) {
      const b = caja(id), br = map.getBearing(), pad = innerWidth > 900 ? { top: innerHeight * 0.2, bottom: innerHeight * 0.18, left: Math.min(innerWidth * 0.3, 480), right: innerWidth * 0.12 } : { top: innerHeight * 0.26, bottom: innerHeight * 0.16, left: 44, right: 44 };
      const c = map.cameraForBounds(b, { padding: pad, bearing: br, maxZoom: 16.2 }) || { center: b.getCenter(), zoom: 15.5 };
      return { center: c.center, zoom: innerWidth > 900 ? Math.min(c.zoom + 0.1, 16.6) : Math.min(c.zoom - 0.35, 16), pitch: 60, bearing: br };
    }
    function gira() { girando = true; (function paso() { if (!girando) return; map.easeTo({ bearing: map.getBearing() + 12, duration: 9000, easing: t => t }); map.once('moveend', () => { if (girando) paso(); }); })(); }
    const para = () => { tocado = true; const pp = $('#pista'); if (pp.classList.contains('tour')) { pp.textContent = 'Desliza para cambiar de zona'; pp.classList.remove('tour'); } if (girando) { girando = false; map.stop(); } };
    ['pointerdown', 'wheel'].forEach(ev => map.getCanvas().addEventListener(ev, para, { passive: true }));
    btns.forEach((b, i) => b.onclick = () => { vib(6); para(); zona(i); });
    /* Al deslizar, la zona centrada se elige sola */
    let st; dial.addEventListener('scroll', () => { clearTimeout(st); if (Date.now() - auto < 900) return; st = setTimeout(() => { const mid = dial.getBoundingClientRect().left + dial.clientWidth / 2; let best = 0, d = 1e9;
      btns.forEach((b, i) => { const r = b.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - mid); if (dd < d) { d = dd; best = i; } });
      if (Z[best][0] !== actual) { para(); zona(best); } }, 140); }, { passive: true });
    addEventListener('keydown', e => { const i = Z.findIndex(z => z[0] === actual); if (e.key === 'ArrowRight' && i < Z.length - 1) zona(i + 1); if (e.key === 'ArrowLeft' && i > 0) zona(i - 1); if (e.key === 'Escape' && !salirInm() && !cierraFx()) cerrar(); });
    /* Torre bajo el dedo o el cursor: altura completa (tHit) y un margen de unos píxeles en el teléfono, para que sea fácil acertarle aunque se vea delgada */
    const torreEn = (pt, tacto) => { const r = tacto ? 10 : 2, fs = map.queryRenderedFeatures([[pt.x - r, pt.y - r], [pt.x + r, pt.y + r]], { layers: ['tHit', 't'].filter(l => map.getLayer(l)) });
      return fs.length ? fs[0].properties.id : null; };
    map.on('click', e => { if (e.originalEvent && e.originalEvent.__piso) return; const id = torreEn(e.point, e.originalEvent && (e.originalEvent.pointerType === 'touch' || /^touch/.test(e.originalEvent.type) || matchMedia('(pointer: coarse)').matches)); if (!id) return;
      if (pisoP && pisoP.id === id) return; const p = proj.find(q => q.id === id); if (p) ficha(p); });
    /* Al pasar el cursor, la torre se ilumina y crece un poco; su nombre se ve aunque estuviera escondido */
    map.addLayer({ id: 'tH', type: 'fill-extrusion', source: 't', filter: ['==', ['get', 'id'], ''], paint: { 'fill-extrusion-color': '#3FA463', 'fill-extrusion-height': ['*', ['get', 'h'], 1.05], 'fill-extrusion-opacity': 1, 'fill-extrusion-vertical-gradient': true } });
    let hov = '';
    /* Las torres con modelo propio no se tapan con el prisma verde al pasar el cursor (se veía un bloque encima del modelo): solo cursor y nombre */
    const conModelo = id => !/[?&]ciudad=0\b/.test(location.search) && !!(MODELOS[id] || ESTILOS_TERO[id]);
    map.on('mousemove', e => { if (map.isMoving()) return; const id = torreEn(e.point, false) || ''; if (id === hov) return; hov = id; map.getCanvas().style.cursor = id ? 'pointer' : '';
      map.setFilter('tH', ['==', ['get', 'id'], id && !conModelo(id) ? id : '']);
      labels.forEach(L => L.el.classList.toggle('foco', !!id && L.ps.some(p => p.id === id))); });
    map.getCanvas().addEventListener('mouseleave', () => { if (!hov) return; hov = ''; map.getCanvas().style.cursor = ''; map.setFilter('tH', ['==', ['get', 'id'], '']); labels.forEach(L => L.el.classList.remove('foco')); });

    /* Fotos del proyecto: se leen de su página (misma web), en la versión optimizada de Webflow más cercana al ancho de la pantalla */
    const cacheF = {};
    function fotosDe(url, foto) {
      if (cacheF[url]) return cacheF[url];
      const ancho = Math.min(innerWidth * (devicePixelRatio || 1), 1920);
      const mejor = img => { const set = (img.getAttribute('srcset') || '').split(',').map(s => s.trim().split(/\s+/)).filter(x => x[0] && /w$/.test(x[1] || '')).map(x => [x[0], parseInt(x[1])]).sort((a, b) => a[1] - b[1]);
        const ok = set.find(x => x[1] >= ancho) || set[set.length - 1]; return ok ? ok[0] : null; };
      return cacheF[url] = fetch(url, { credentials: 'same-origin' }).then(r => r.ok ? r.text() : '').then(t => {
        const doc = new DOMParser().parseFromString(t, 'text/html'), vistos = new Set(), out = [];
        doc.querySelectorAll('img.ficha-cover, img.photo-img, img[srcset]').forEach(img => { const u = mejor(img) || img.getAttribute('src'); if (!u || !/website-files|webflow/.test(u) || /\.svg/i.test(u)) return; const k = u.replace(/-p-\d+/, '').split('/').pop(); if (vistos.has(k)) return; vistos.add(k); out.push(u); });
        return out.slice(0, 7);
      }).catch(() => []).then(l => l.length ? l : (foto ? [foto] : []));
    }
    let tInm = 0, iInm = 0, fInm = [], tAuto = 0;
    const sinAuto = () => { clearTimeout(tAuto); $('#inm').classList.remove('auto'); };
    function pasoInm(k) {
      const box = $('#inm'), capas = box.querySelectorAll('.ph'), u = fInm[k % fInm.length]; if (!u) return;
      const nueva = document.createElement('div'); nueva.className = 'ph'; box.insertBefore(nueva, box.querySelector('.sh'));
      const im = new Image(); im.onload = () => { nueva.style.backgroundImage = 'url("' + u.replace(/["\\\n]/g, '') + '")'; requestAnimationFrame(() => requestAnimationFrame(() => nueva.classList.add('v'))); setTimeout(() => capas.forEach(c => c.remove()), 1500); }; im.src = u;
      const pts = [...box.querySelectorAll('.pt i')]; pts.forEach((b, j) => { b.className = j < k % fInm.length ? 'h' : ''; }); if (pts[k % fInm.length]) requestAnimationFrame(() => pts[k % fInm.length].className = 'v');
      clearTimeout(tInm); if (fInm.length > 1) { const sig = new Image(); sig.src = fInm[(k + 1) % fInm.length]; tInm = setTimeout(() => pasoInm(++iInm), 5000); }
      $('#inm .nu').textContent = fInm.length > 1 ? String(k % fInm.length + 1).padStart(2, '0') + ' / ' + String(fInm.length).padStart(2, '0') : '';
    }
    function inmersiva(p, l, url, k0, cx, cy) {
      const zn = Z.find(z => z[0] === p.z); fInm = l; iInm = k0 || 0;
      $('#iz').textContent = (zn ? zn[1] : '') + ' · Panamá'; $('#in').textContent = p.n;
      $('#ie').textContent = p.e === 'agotado' ? 'Agotado' : p.e === 'inmediata' ? 'Entrega inmediata' : 'En construcción · entrega futura';
      const lp = (window.PROJECTS || []).find(q => q && q.id === p.id) || {}, r2 = (a, b) => a && b && a !== b ? a + '–' + b : (a || b || '');
      const da = [['Recámaras', String(lp.habitaciones || '').replace(/\s*rec.*$/i, '')], ['Metros', r2(lp.m2Min, lp.m2Max) ? r2(lp.m2Min, lp.m2Max) + ' m²' : ''], ['Desarrolla', lp.promotora || '']].filter(x => x[1]);
      $('#ida').innerHTML = da.map(x => '<li><small>' + x[0] + '</small>' + esc(x[1]) + '</li>').join('');
      $('#iv').href = url || ('https://www.teroliving.com/proyectos/' + encodeURIComponent(p.id));
      $('#iw').href = waAsesor(p); $('#iw').textContent = p.e === 'agotado' ? 'Ver similares' : 'Hablar con un asesor';
      $('#inm .pt').innerHTML = l.length > 1 ? l.map(() => '<i><b></b></i>').join('') : '';
      if (cx != null) { $('#inm').style.setProperty('--cx', Math.round(cx) + 'px'); $('#inm').style.setProperty('--cy', Math.round(cy) + 'px'); } else { const pt = map.project(p.u.ll); $('#inm').style.setProperty('--cx', Math.round(pt.x) + 'px'); $('#inm').style.setProperty('--cy', Math.round(pt.y - Math.min(p.h * 512 * Math.pow(2, map.getZoom()) / 40075016.7 * 0.9, innerHeight * 0.35)) + 'px'); }
      $('#inm .vt').hidden = $('#fx').classList.contains('on'); pasoInm(iInm);
      /* La foto es solo la entrada (TJ, 12 dic 2026: la protagonista es la torre). Si nadie la toca, a los 3,8 s pasa sola a la torre con la ficha completa. */
      clearTimeout(tAuto); $('#inm').classList.remove('auto');
      if (!$('#fx').classList.contains('on') && verTorre) { requestAnimationFrame(() => $('#inm').classList.add('auto')); tAuto = setTimeout(() => { if ($('#inm').classList.contains('on') && verTorre) { aTorre = true; salirInm(); } }, RM ? 6000 : 3800); } $('#inm').classList.add('on'); if ($('#fx').classList.contains('on')) { try { history.pushState({ t2080: 'inm' }, ''); } catch (e) {} } else capa();
    }
    const capa = () => { if (!(history.state && history.state.t2080)) history.pushState({ t2080: 1 }, ''); };
    const atras = fn => { if (history.state && history.state.t2080) history.back(); else fn(); };
    function salirInmR() { if (!$('#inm').classList.contains('on')) return false; clearTimeout(tInm); sinAuto(); $('#inm').classList.remove('on'); if ($('#fx').classList.contains('on')) return true; if (aTorre && verTorre) { const p = verTorre; aTorre = false; verTorre = null; abreFx(p); return true; } verTorre = null; cerrar(); if (guia.classList.contains('paso2') && foco) { const p = proj.find(q => q.id === foco); foco = null; enfoca(p); } else map.easeTo(Object.assign(enc(actual), { duration: RM ? 0 : 1400 })); return true; }
    const salirInm = () => { if (!$('#inm').classList.contains('on')) return false; atras(salirInmR); return true; };
    let aTorre = false;
    $('#inm .vo').onclick = () => { aTorre = false; verTorre = null; salirInm(); };
    $('#inm .vt').onclick = () => { aTorre = true; salirInm(); };
    let x0 = null; $('#inm').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    $('#inm').addEventListener('touchend', e => { if (x0 === null || fInm.length < 2) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { iInm = Math.max(0, iInm + (dx < 0 ? 1 : -1)); pasoInm(iInm); e.preventDefault(); } }, { passive: false });
    ['pointerdown', 'keydown', 'wheel'].forEach(ev => $('#inm').addEventListener(ev, e => { if (!e.target.closest('.vt,.vo')) sinAuto(); }, { passive: true }));
    $('#inm').addEventListener('click', e => { if (e.target.closest('a,button')) return; if (fInm.length > 1) pasoInm(++iInm); });
    /* Ayuda en reposo (TJ, 12 dic 2026): tras 6 s sin tocar nada en la vista del mapa, la ciudad gira despacio y aparece «Toca una torre verde para entrar». Cualquier toque lo detiene. */
    let ultimo = Date.now();
    const ayuda = $('#ayuda');
    const despierta = () => { ultimo = Date.now(); ayuda.classList.remove('on'); if (girando) { girando = false; map.stop(); } };
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, despierta, { passive: true, capture: true }));
    setInterval(() => { if (document.hidden || Date.now() - ultimo < 6000) return;
      const ocupado = ['#fx', '#inm', '#bh', '#mn'].some(q => { const e = $(q); return e && e.classList.contains('on'); }) || (guia && guia.classList.contains('paso2')) || window.__zr2080;
      if (ocupado) { ultimo = Date.now(); ayuda.classList.remove('on'); return; }
      ayuda.classList.add('on'); if (!girando && !RM) gira(); }, 1000);
    const vib = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
    function ficha(p) { vib(12);
      para(); $('#zona').classList.add('tapado'); $('#cielo').style.opacity = 0;
      sel = p.id; resalta(p);
      /* Recorrido ordenado (TJ, 12 dic 2026): al tocar la torre la cámara va directo a ella con su ficha; la foto completa queda como entrada a «Ver proyecto completo» */
      abreFx(p);
    }
    let verTorre = null;
    function cerrar() { quitaPisos(); if (!foco) resalta(null); $('#ficha').classList.remove('on'); if ($('#fx').classList.contains('on')) map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 }); $('#fx').classList.remove('on', 'alta'); document.documentElement.classList.remove('fx2080'); $('#cielo').style.opacity = 1; $('#zona').classList.remove('tapado'); if (sel) { sel = null; if (map.getLayer('t')) map.setPaintProperty('t', 'fill-extrusion-color', ['case', ['==', ['get', 'z'], actual], '#54B772', actual === 'ciudad' ? '#7FC495' : '#D3E3D7']); } }
    $('#ficha .x').onclick = cerrar;
    /* Ficha 2080 (TJ, 12 dic 2026): la cámara deja la torre a la vista y la ficha se abre en el espacio libre
       (computador: torre a la izquierda y ficha a la derecha; teléfono: torre arriba y ficha abajo).
       El acercamiento se calcula con la altura de cada torre (p.h, metros): cuando las torres tengan su forma real, el encuadre sirve igual. */
    const FIN = window.ZW_FIN || { years: 30, extranjero: { base: 7.5, feci: 1, downMin: 30 }, nacional: { base: 6.5, feci: 0, downMin: 10 } };
    const PLAN = window.ZW_PAYMENT_PLAN || [{ label: 'Reserva', when: 'Al firmar la promesa de compraventa', pct: 10, color: '#54B772' }, { label: 'Cuotas durante construcción', when: 'Mensuales, hasta la entrega', pct: 20, color: '#8FCBA3' }, { label: 'Contra entrega', when: 'Financiado con el banco', pct: 70, color: '#3E3A3B' }];
    const usd = n => '$' + Math.round(n).toLocaleString('en-US');
    const tasaDe = t => (FIN[t].base || FIN[t].rate || 0) + (FIN[t].feci || 0);
    const pagoMes = (monto, tasa) => { const i = tasa / 100 / 12, n = FIN.years * 12; return monto * i / (1 - Math.pow(1 + i, -n)); };
    const esPC = () => innerWidth >= 900;
    const fx = $('#fx'), fxHo = fx.querySelector('.ho');
    window.__m2080 = map; /* para revisar la cámara desde la consola */
    let fxP = null, orbita = false, tOrb = 0, bldOp, tSig; const SIN_PAD = { top: 0, bottom: 0, left: 0, right: 0 };
    function encuadre(p, rumbo, libre, pitchL) {
      /* Cámara de MapLibre: distancia al centro = foco = 1,5 × alto de pantalla. Se calcula el zoom con el que la punta de la torre
         ocupa la altura pedida (perspectiva incluida) y se corre el centro hacia adelante para que la base quede abajo del espacio libre.
         Lo vertical no usa «offset» (MapLibre lo calcula con la cámara de partida) ni «padding» alto (deja de dibujar los edificios). */
      const W = innerWidth, Hh = innerHeight, pc = esPC(), pitch = pitchL || 76,   /* TJ (12 dic 2026): al acercarse, cámara «recta» casi a nivel de calle: la torre protagonista */
      th = pitch * Math.PI / 180, s = Math.sin(th), c = Math.cos(th);
      const sut = !libre && fx.classList.contains('sutil');
      const panel = pc && !libre && !sut ? (fx.getBoundingClientRect().width || Math.min(420, W * 0.32)) + 20 : 0;
      /* libre = sin ficha abierta (zoom que se endereza): la torre usa toda la pantalla entre el título y la barra de búsqueda */
      /* sut: la torre domina la pantalla (de debajo de los botones de arriba hasta encima de la cápsula) */
      const arriba = sut ? (pc ? 70 : 120) : libre ? (pc ? 90 : 175) : pc ? 100 : 76, abajo = sut ? Hh - (pc ? 150 : 165) : libre ? Hh - (pc ? 60 : 150) : pc ? Hh - 70 : Hh * 0.66 - 18;
      const f = 1.5 * Hh, oy = abajo - Hh / 2, A = (abajo - arriba) * (sut ? 0.94 : 0.78);
      const g = -oy * f / (f * c + oy * s), T = A - oy;
      const hp = (T * (g * s + f) - f * g * c) / (f * s + T * c);
      const lat = p.u.ll[1] * Math.PI / 180, ppm0 = 512 / (40075016.7 * Math.cos(lat));
      /* Computador con ficha sutil: medido en pantalla, la torre quedaba en ~55 % del alto; +0,4 de zoom la deja dominando (~75 %) */
      const z = Math.max(14.6, Math.min(17.9, Math.log2(Math.max(hp, 1) / (Math.max(p.h || 60, 30) * ppm0)) + (sut && pc ? 0.4 : 0)));
      /* Torre baja (zoom al tope): se sube la base para que quede al centro del espacio libre */
      let gg = g; const hpx = Math.max(p.h || 60, 30) * ppm0 * Math.pow(2, z), Aa = f * s * hpx / (f - c * hpx);
      if (Aa < A * 0.9) { const yb = Math.min(abajo, (arriba + abajo) / 2 + Aa / 2), o2 = yb - Hh / 2; gg = -o2 * f / (f * c + o2 * s); }
      const d = -gg / (ppm0 * Math.pow(2, z)), b = (rumbo == null ? map.getBearing() : rumbo) * Math.PI / 180;
      const centro = [p.u.ll[0] + d * Math.sin(b) / (111320 * Math.cos(lat)), p.u.ll[1] + d * Math.cos(b) / 110540];
      return { center: centro, zoom: z, pitch, bearing: rumbo == null ? map.getBearing() : rumbo, padding: { top: 0, bottom: 0, left: 0, right: Math.round(panel) } };
    }
    /* Ángulo libre (TJ, 12 dic 2026): se prueban rumbos cada 15° desde el actual y se elige el que menos tapa la torre.
       Un edificio tapa si está entre la cámara y la torre y es más alto que la línea de vista al 25 % de la torre. */
    let PTS = null;
    function rumboLibre(p, base, pitch) {
      if (!PTS) { PTS = bld.features.map(f => { const r = f.geometry.coordinates[0]; let x = 0, y = 0; r.forEach(q => { x += q[0]; y += q[1]; }); return [x / r.length, y / r.length, f.properties.h]; })
        .concat(towers.map(f => { const r = f.geometry.coordinates[0]; let x = 0, y = 0; r.forEach(q => { x += q[0]; y += q[1]; }); return [x / r.length, y / r.length, f.properties.h, f.properties.id]; })); }
      const [lx, ly] = p.u.ll, kxm = 111320 * Math.cos(ly * Math.PI / 180), kym = 110570, cot = 1 / Math.tan(pitch * Math.PI / 180), Ht = p.h || 60;
      const cerca = []; PTS.forEach(q => { if (q[3] === p.id) return; const dx = (q[0] - lx) * kxm, dy = (q[1] - ly) * kym; if (dx * dx + dy * dy < 640000 && dx * dx + dy * dy > 200) cerca.push([dx, dy, q[2]]); });
      let mejor = base, mp = Infinity;
      for (let k = 0; k < 24; k++) { const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 15, b = (base + off) * Math.PI / 180, ux = -Math.sin(b), uy = -Math.cos(b);
        let pen = Math.abs(off) * 0.35;
        cerca.forEach(([dx, dy, h]) => { const a = dx * ux + dy * uy; if (a < 15) return; const pr = Math.abs(dx * uy - dy * ux), w = 28 + a * 0.06; if (pr > w) return; const need = Ht * 0.25 + a * cot; if (h > need) pen += (h - need) * (1 - pr / (w * 1.4)); });
        if (pen < mp) { mp = pen; mejor = base + off; } }
      return mejor;
    }
    let fxB0 = 0;
    /* Zoom que se endereza (TJ, 12 dic 2026): al acercarse con la rueda o pellizcando, la cámara va bajando hacia una vista frontal
       (55° lejos → 80° de cerca) y, ya cerca, encuadra la torre TERO más próxima de frente para que se vea imponente. */
    let zrId = null, zrT = 0, zU = false, zFoco = null, zCand = null, zCandT = 0; const usaZoom = e => !!e.originalEvent || map.scrollZoom.isActive() || map.touchZoomRotate.isActive();
    const pitchZoom = z => Math.max(50, Math.min(80, 55 + (z - 14.6) * 9));
    /* 0.46.0 Zoom inteligente (TJ, 12 dic 2026: «tienes que ser inteligente en cómo enfocar los edificios, ellos son los protagonistas»):
       antes se encuadraba la torre TERO más cercana al CENTRO del mapa, que con la cámara inclinada no es donde la persona mira (apuntando a Dieci
       se iba a Aurum). Ahora se elige la torre hacia la que la persona acerca: la que está bajo el cursor con la rueda o entre los dos dedos al pellizcar,
       contando toda la torre en pantalla (de la base a la punta). Si no hay ninguna cerca de ese punto, no se mueve la cámara (se puede pasear libre). */
    const cont = map.getCanvasContainer(), enCont = (x, y) => { const r = cont.getBoundingClientRect(); return { x: x - r.left, y: y - r.top }; };
    cont.addEventListener('wheel', e => { zFoco = enCont(e.clientX, e.clientY); clearTimeout(zrT); }, { passive: true });
    cont.addEventListener('touchstart', e => { clearTimeout(zrT); if (e.touches.length === 1) zFoco = null; }, { passive: true });
    cont.addEventListener('touchmove', e => { if (e.touches.length === 2) zFoco = enCont((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2); }, { passive: true });
    const suelta = () => { zrId = window.__zr2080 = null; zCand = null; clearTimeout(zrT); map.setMaxZoom(18.3); map.scrollZoom.enable(); map.touchZoomRotate.enable(); };
    /* Al arrastrar hacia otro lado se suelta la torre encuadrada: el tope de acercamiento se quita y acercar vuelve a ir hacia el dedo o el cursor */
    map.on('dragstart', () => { zCand = null; if (zrId) suelta(); });
    const torreHacia = f => { const W = map.getCanvas().clientWidth, Hh = map.getCanvas().clientHeight, c = map.getCenter(), ppm = 512 * Math.pow(2, map.getZoom()) / (40075016.7 * Math.cos(c.lat * Math.PI / 180)), sp = Math.sin(map.getPitch() * Math.PI / 180);
      let best = null, bd = Infinity;
      proj.forEach(p => { const b = map.project(p.u.ll), top = b.y - (p.h || 60) * ppm * sp; if (b.x < -40 || b.x > W + 40 || b.y < 40 || top > Hh) return;
        const dy = f.y > b.y ? f.y - b.y : f.y < top ? top - f.y : 0, d = Math.max(0, Math.hypot(f.x - b.x, dy) - 18 * ppm);
        /* Si el punto cae sobre varias torres (una detrás de otra), gana la de adelante, la que se ve más grande */
        const sc = d < 1 ? -1e6 + (Hh - b.y) : d; if (sc < bd) { bd = sc; best = p; } });
      return best && bd < Math.max(120, Math.min(W, Hh) * 0.3) ? best : null; };
    map.on('zoom', e => { if (!usaZoom(e) || fx.classList.contains('on')) return; zU = true; const z = map.getZoom(), pt = pitchZoom(z);
      if (Math.abs(map.getPitch() - pt) > 0.5) map.setPitch(pt);
      if (z < 15.6 && zrId) suelta(); if (z < 15.2) zCand = null;
      /* La torre a la que se va acercando se decide mientras se acerca (de muy cerca su base ya salió de la pantalla) */
      if (!zrId && z >= 15.2 && z < 17 && performance.now() - zCandT > 90) { zCandT = performance.now(); zCand = torreHacia(zFoco || { x: map.getCanvas().clientWidth / 2, y: map.getCanvas().clientHeight * 0.55 }) || zCand; } });
    map.on('zoomend', e => { const u = zU; zU = false; if (!u || fx.classList.contains('on')) return; if (map.getZoom() < 15.9) return; clearTimeout(zrT);
      /* Se espera a que termine el gesto (la rueda llega en ráfagas) */
      const listo = () => { if (fx.classList.contains('on')) return; if (map.isMoving()) { zrT = setTimeout(listo, 150); return; }
        const best = zCand || torreHacia(zFoco || { x: map.getCanvas().clientWidth / 2, y: map.getCanvas().clientHeight * 0.55 }); zCand = null; if (!best || best.id === zrId) return;
        zrId = window.__zr2080 = best.id; /* Ya encuadrada la torre, seguir acercando va hacia ella (al centro), no hacia el puntero */ map.scrollZoom.enable({ around: 'center' }); map.touchZoomRotate.enable({ around: 'center' });
        const b = rumboLibre(best, map.getBearing(), 76), en = encuadre(best, b, true, 76);
        /* Tope de acercamiento con la torre encuadrada: la cámara no entra en la torre ni en el podio (de adentro se veía negro) */ map.setMaxZoom(en.zoom + 0.5);
        map.easeTo({ center: en.center, zoom: en.zoom, pitch: 76, bearing: b, duration: RM ? 0 : 1500, easing: t => 1 - Math.pow(1 - t, 3) }); };
      zrT = setTimeout(listo, 320); });
    function gira2(p) { orbita = true; clearTimeout(tOrb); if (RM) return; let lado = 1;
      const paso = () => { if (!orbita || fxP !== p || !fx.classList.contains('on')) return; lado = -lado; map.easeTo(Object.assign(encuadre(p, fxB0 + lado * 9), { duration: 9000, easing: t => (1 - Math.cos(Math.PI * t)) / 2 })); tOrb = setTimeout(paso, 9000); };
      tOrb = setTimeout(paso, 2000); }
    const quieto = () => { if (orbita) { orbita = false; clearTimeout(tOrb); map.stop(); } };
    ['mousedown', 'touchstart', 'wheel'].forEach(ev => map.getCanvasContainer().addEventListener(ev, quieto, { passive: true }));
    const waAsesor = p => 'https://wa.me/50765584478?text=' + encodeURIComponent(p.e === 'agotado' ? 'Hola, vi que ' + p.n + ' está agotado. Quiero conocer proyectos similares (vengo del mapa de TERO Living)' : 'Hola, quiero hablar con un asesor sobre ' + p.n + ' (vengo del mapa de TERO Living)');
    function fichaFx(p) {
      const lp = info(p), zn = Z.find(z => z[0] === p.z), ago = p.e === 'agotado', precio = +lp.price || 0;
      const r2 = (a, b) => a && b && a !== b ? a + '–' + b : (a || b || '');
      const ent = ago ? 'Agotado' : p.e === 'inmediata' ? 'Inmediata' : (String(lp.entrega || '').replace(/^entrega\s*/i, '') || 'Futura');
      const ci = [['Área', r2(lp.m2Min, lp.m2Max) ? r2(lp.m2Min, lp.m2Max) + ' m²' : ''], ['Recámaras', String(lp.habitaciones || '').replace(/\s*rec.*$/i, '')], ['Baños', lp.banos || ''], ['Entrega', ent.charAt(0).toUpperCase() + ent.slice(1)]].filter(x => x[1]);
      const fotos = [p.f || lp.foto].filter(Boolean), url = p.url || lp.url || '';
      const desc = String(lp.descripcion || '').trim();
      const calc = !ago && precio > 0, plan = calc && p.e !== 'inmediata';
      fxHo.innerHTML =
        '<div class="gal"><div class="pi" aria-label="Fotos de ' + esc(p.n) + '"></div><span class="nu"></span></div>' +
        '<div class="cu"><small class="ub">' + esc([zn ? zn[1] : '', lp.category || ''].filter(Boolean).join(' · ')) + '</small>' +
        '<h2 id="fxn">' + esc(p.n) + '</h2>' + (lp.promotora ? '<p class="por">Desarrolla ' + esc(lp.promotora) + '</p>' : '') +
        (ci.length ? '<dl class="ci">' + ci.map(x => '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' : '') +
        (desc ? '<p class="re">' + esc(desc) + '</p><button class="mas" type="button">Leer más</button>' : '') +
        (calc ? '<section class="ca"><h3>Tu cuota</h3><div class="seg" role="group" aria-label="Tipo de compra"><button type="button" data-t="extranjero">Extranjero</button><button type="button" data-t="nacional">Nacional</button><button type="button" data-t="contado">Contado</button></div>' +
          '<p class="me" aria-live="polite"></p><div class="fi"><div class="fr"><span>Abono inicial</span><b class="ab"></b></div><input type="range" min="10" max="80" step="5" aria-label="Porcentaje de abono inicial"><div class="fr"><span>A financiar</span><b class="af"></b></div></div><p class="no"></p></section>' : '') +
        (plan ? '<section><h3>Plan de pago</h3><div class="ba">' + PLAN.map(x => '<i style="flex:' + x.pct + ';background:' + x.color + '"></i>').join('') + '</div><ol>' +
          PLAN.map(x => '<li><b>' + x.pct + '%</b><span>' + esc(x.label) + '<small>' + esc(x.when) + '</small></span><em>' + usd(precio * x.pct / 100) + '</em></li>').join('') +
          '</ol><p class="no">Ilustrativo. Cada promotora define sus términos en el contrato de reserva.</p></section>' : '') +
        '<div class="fin"></div></div>';
      const pi = fxHo.querySelector('.pi'), nu = fxHo.querySelector('.nu');
      const pinta = l => { pi.innerHTML = l.map((u, k) => '<button type="button" data-k="' + k + '" aria-label="Ver foto ' + (k + 1) + ' de ' + l.length + ' a pantalla completa" style="background-image:url(&quot;' + esc(String(u).replace(/["\\\n]/g, '')) + '&quot;)"></button>').join(''); nu.textContent = l.length > 1 ? '01 / ' + String(l.length).padStart(2, '0') : ''; fxFotos = l; };
      pinta(fotos);
      if (url) { const my = fxP = p; fotosDe(url, fotos[0]).then(l => { if (fxP === my && l.length > fotos.length) pinta(l); }); } else fxP = p;
      pi.addEventListener('scroll', () => { const k = Math.round(pi.scrollLeft / Math.max(1, pi.clientWidth)); if (fxFotos.length > 1) nu.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(fxFotos.length).padStart(2, '0'); }, { passive: true });
      pi.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const r = b.getBoundingClientRect(); inmersiva(p, fxFotos, url, +b.dataset.k, r.left + r.width / 2, r.top + r.height / 2); });
      const mas = fxHo.querySelector('.mas'); if (mas) mas.onclick = () => { const re = fxHo.querySelector('.re'), on = re.classList.toggle('todo'); mas.textContent = on ? 'Leer menos' : 'Leer más'; if (on && !esPC()) fx.classList.add('alta'); };
      if (calc) cotiza(fxHo.querySelector('.ca'), precio, p.n);
      $('#fxw').href = waAsesor(p);
      $('#fxw').textContent = ago ? 'Ver similares' : 'Hablar con un asesor';
      $('#fxv').href = url || ('https://www.teroliving.com/proyectos/' + encodeURIComponent(p.id));
      fxHo.scrollTop = 0; fx.classList.remove('alta', 'baja'); fx.querySelector('.tope b').textContent = p.n;
    }
    let fxFotos = [];
    function cotiza(box, precio, nombre) {
      let tipo = 'extranjero', pct = FIN.extranjero.downMin;
      const rg = box.querySelector('input'), fi = box.querySelector('.fi');
      const pinta = () => {
        box.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tipo ? 'true' : 'false'));
        if (tipo === 'contado') { fi.style.display = 'none'; box.querySelector('.me').innerHTML = '<b>' + usd(precio) + '</b><span>precio desde</span>'; box.querySelector('.no').textContent = 'Precio desde, referencial y sujeto a cambio de la promotora.'; return; }
        fi.style.display = ''; const f = FIN[tipo], t = tasaDe(tipo); rg.min = f.downMin; if (pct < f.downMin) pct = f.downMin; rg.value = pct;
        rg.style.setProperty('--v', ((pct - rg.min) / (rg.max - rg.min) * 100) + '%');
        const ab = precio * pct / 100;
        box.querySelector('.me').innerHTML = '<b>' + usd(pagoMes(precio - ab, t)) + '</b><span>al mes, estimado</span>';
        box.querySelector('.ab').textContent = pct + '% · ' + usd(ab); box.querySelector('.af').textContent = usd(precio - ab);
        box.querySelector('.no').textContent = 'Desde ' + usd(precio) + ', precio referencial de la promotora. ' + FIN.years + ' años al ' + String(t).replace('.', ',') + '% (' + (tipo === 'extranjero' ? 'extranjero' : 'panameño') + '). La tasa real la da el banco.';
      };
      box.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (!b) return; tipo = b.dataset.t; if (tipo !== 'contado') pct = FIN[tipo].downMin; pinta(); };
      rg.oninput = () => { pct = +rg.value; pinta(); };
      pinta();
    }
    /* Pisos que se encienden de abajo hacia arriba al elegir la torre (inspirado en los videos de referencia de TJ, 12 dic 2026).
       Una franja de luz por piso, un poco más ancha que la torre. Pisos: data/proyectos.json; sin dato, altura ÷ 3,25 m. Cuando las torres tengan su forma real, las franjas usan esa misma forma. */
    let tPisos = 0;
    function pisos(p) {
      quitaPisos(); const f = towers.find(t => t.properties.id === p.id); if (!f) return;
      const r = f.geometry.coordinates[0], n0 = r.length - 1; let cx = 0, cy = 0; for (let k = 0; k < n0; k++) { cx += r[k][0]; cy += r[k][1]; } cx /= n0; cy /= n0;
      /* Torres con forma propia (three.js): las franjas de luz van como ANILLOS por fuera de su volumen real; antes quedaban dentro del modelo y no se veían */
      const E3 = ESTILOS_TERO[p.id], ext = E3 ? Math.max(...E3.vol.map(v => Math.hypot(v.dx || 0, v.dy || 0) + Math.hypot(v.w, v.d) * 0.42)) + 3 : MODELOS[p.id] ? 30 : 0;
      const circ = (R) => { const out = []; for (let k = 0; k <= 48; k++) { const a = k / 48 * 2 * Math.PI; out.push([cx + R * Math.cos(a) * kx, cy + R * Math.sin(a) * ky]); } return out; };
      const anillo = r.map(q => [cx + (q[0] - cx) * 1.03, cy + (q[1] - cy) * 1.03]), geoA = ext ? [circ(ext), circ(ext - 1.4).reverse()] : [anillo];
      const n = Math.max(4, Math.min(95, Math.round(p.u.pisos || p.h / 3.5))), fh = p.h / n, fs = [];
      for (let i = 1; i < n; i++) fs.push({ type: 'Feature', properties: { i, b: i * fh - fh * 0.16, h: i * fh + fh * 0.16 }, geometry: { type: 'Polygon', coordinates: geoA } });
      map.addSource('pisos', { type: 'geojson', data: { type: 'FeatureCollection', features: fs } });
      /* Pisos tocables (TJ, 12 dic 2026, video de referencia): un bloque invisible por piso para tocarlo o pasar el cursor; el elegido se ilumina */
      /* Los bloques para tocar quedan apenas dentro de la torre (no tapan las franjas de luz); el piso elegido se dibuja un poco más grande para que brille por fuera */
      const aro = k => r.map(q => [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k]), hs = [], hl = [];
      for (let i = 1; i <= n; i++) { hs.push({ type: 'Feature', properties: { i, b: (i - 1) * fh, h: i * fh }, geometry: { type: 'Polygon', coordinates: [aro(0.985)] } }); hl.push({ type: 'Feature', properties: { i, b: (i - 1.6) * fh, h: (i + 0.6) * fh }, geometry: { type: 'Polygon', coordinates: ext ? [circ(ext + 1), circ(ext - 1).reverse()] : [aro(1.12)] } }); }
      map.addSource('pisosT', { type: 'geojson', data: { type: 'FeatureCollection', features: hs } }); map.addSource('pisoL', { type: 'geojson', data: { type: 'FeatureCollection', features: hl } });
      /* Torres con forma propia (three.js): estos bloques casi invisibles van ARRIBA de la ciudad 3D. Debajo escribían profundidad antes que el modelo
         y tapaban su vidrio: al elegir la torre se veía «una parte invisible» (TJ, 12 dic 2026) */
      const antes = !ext && map.getLayer('bld') && tSig ? 'bld' : undefined;
      map.addLayer({ id: 'pisosT', type: 'fill-extrusion', source: 'pisosT', paint: { 'fill-extrusion-color': '#ffffff', 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.01 } }, antes);
      map.addLayer({ id: 'pisoSel', type: 'fill-extrusion', source: 'pisoL', filter: ['==', ['get', 'i'], -1], paint: { 'fill-extrusion-color': NOCHE ? '#FFD27A' : '#1F4D33', 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': ext ? 0 : 0.95 } }, antes);
      pisoN = n; pisoP = p; const p3 = window.__pisos3d && (MODELOS[p.id] || ESTILOS_TERO[p.id]) ? window.__pisos3d : null; if (p3) p3.foco(p.u.ll, 75, RM ? p.h * 2 : -1); pisoFh = fh;
      clearTimeout(tPA); tPA = setTimeout(() => { if (fx.classList.contains('on') && pisoK < 0) $('#pisoA').classList.add('on'); }, 3200);
      if (RM) return;
      map.addLayer({ id: 'pisos', type: 'fill-extrusion', source: 'pisos', filter: ['<', ['get', 'i'], 0], paint: { 'fill-extrusion-opacity': ext ? 0 : 0.92, 'fill-extrusion-color': NOCHE ? '#FFE3A3' : '#F4FFF6', 'fill-extrusion-base': ['get', 'b'], 'fill-extrusion-height': ['get', 'h'] } }, antes);
      const t0 = performance.now() + 900, dur = 1800;
      const paso = ahora => { if (!map.getLayer('pisos')) return; const k = Math.max(0, Math.min(1, (ahora - t0) / dur)), e = 1 - Math.pow(1 - k, 2); map.setFilter('pisos', ['<', ['get', 'i'], Math.round(e * n) + (k > 0 ? 1 : 0)]); if (p3) p3.foco(p.u.ll, 75, k > 0 ? e * p.h * 1.1 : -1); if (k < 1) tPisos = requestAnimationFrame(paso);  };
      tPisos = requestAnimationFrame(paso);
    }
    function quitaPisos() { if (window.__pisos3d) window.__pisos3d.off(); cancelAnimationFrame(tPisos); clearTimeout(tPisosF); clearTimeout(tPA); $('#pisoA').classList.remove('on'); cierraPiso(); pisoP = null; try { ['pisoSel', 'pisosT', 'pisos'].forEach(l => { if (map.getLayer(l)) map.removeLayer(l); }); ['pisosT', 'pisoL', 'pisos'].forEach(s => { if (map.getSource(s)) map.removeSource(s); }); } catch (e) {} }
    var tPisosF = 0, pisoFh = 3.5, pisoN = 0, pisoP = null, pisoK = -1, tPA = 0, pisoFijo = false;
    var tarjeta = $('#piso');
    function cierraPiso() { if (window.__pisos3d) window.__pisos3d.sel(-1, -1); pisoK = -1; pisoFijo = false; tarjeta.classList.remove('on'); if (map.getLayer('pisoSel')) map.setFilter('pisoSel', ['==', ['get', 'i'], -1]); }
    function muestraPiso(k, pt, fijo) {
      const p = pisoP; if (!p) return; $('#pisoA').classList.remove('on');
      if (k !== pisoK) { pisoK = k; map.setFilter('pisoSel', ['==', ['get', 'i'], k]); vib(6); if (window.__pisos3d && (MODELOS[p.id] || ESTILOS_TERO[p.id])) window.__pisos3d.sel((k - 1) * pisoFh, k * pisoFh);
        const lp = info(p), r2 = (a, b) => a && b && a !== b ? a + '–' + b : (a || b || ''), hab = String(lp.habitaciones || '').replace(/\s*rec.*$/i, ''), m2 = r2(lp.m2Min, lp.m2Max);
        tarjeta.querySelector('b').textContent = 'Piso ' + k; tarjeta.querySelector('.de').textContent = 'de ' + pisoN;
        tarjeta.querySelector('.ti').textContent = 'Toca una unidad para ver su plano'; pintaUnidades(p, k);
        tarjeta.querySelector('.pr').href = 'https://wa.me/50765584478?text=' + encodeURIComponent('Hola, me interesa ' + p.n + ', piso ' + k + ' aproximadamente. ¿Qué hay disponible ahí? (vengo del mapa de TERO Living)'); }
      pisoFijo = !!fijo; tarjeta.classList.add('on');
      const W = innerWidth, Hh = innerHeight, tw = tarjeta.offsetWidth || 260, th = tarjeta.offsetHeight || 170, lim = esPC() ? W - (fx.getBoundingClientRect().width || 0) - 40 : W - 12;
      let x = pt.x + 22, y = pt.y - th / 2; if (x + tw > lim) x = pt.x - tw - 22; x = Math.max(12, Math.min(x, lim - tw)); y = Math.max(76, Math.min(y, (esPC() ? Hh : Hh * 0.42) - th - 12));
      tarjeta.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    }
    const pisoEn = e => { if (!pisoP || !map.getLayer('pisosT')) return null; const fs = map.queryRenderedFeatures(e.point, { layers: ['pisosT'] }); return fs.length ? fs[0].properties.i : null; };
    map.on('mousemove', e => { if (!pisoP || pisoFijo || !esPC()) return; const k = pisoEn(e); if (k) { map.getCanvas().style.cursor = 'pointer'; muestraPiso(k, e.point, false); } else if (pisoK > 0) cierraPiso(); });
    map.on('click', e => { if (!pisoP) return; const k = pisoEn(e); if (k) { quieto(); muestraPiso(k, e.point, true); e.originalEvent.__piso = true; } else if (pisoK > 0) cierraPiso(); });
    tarjeta.querySelector('.x').onclick = cierraPiso;
    /* EJEMPLO del video de referencia (TJ, 12 dic 2026): piso → unidades → plano 3D → foto de cada cuarto.
       Las unidades, su estado y el plano son de EJEMPLO (inventados para mostrar la experiencia), no datos del proyecto.
       Las fotos son del proyecto, usadas como ilustración de cada cuarto. Cuando la promotora dé la lista de unidades y los planos, se reemplaza esto. */
    const CUARTOS = [
      ['Terraza', [0, -2.4, 13, 0], '#CFC6B8'], ['Sala y comedor', [0, 0, 8, 6.5], '#D9C2A3'], ['Cocina', [8, 0, 13, 4], '#E3DDD3'], ['Pasillo', [8, 4, 13, 6.5], '#D9C2A3'],
      ['Recámara principal', [0, 6.5, 5.5, 11.5], '#CDB08C'], ['Clóset', [5.5, 6.5, 8, 8.5], '#D5BE9E'], ['Baño principal', [5.5, 8.5, 8, 11.5], '#E7E4DE'],
      ['Recámara 2', [8, 6.5, 11, 11.5], '#CDB08C'], ['Lavandería', [11, 6.5, 13, 8.5], '#E3DDD3'], ['Baño 2', [11, 8.5, 13, 11.5], '#E7E4DE']];
    const MUEBLES = [[1, 1.2, 3.6, 2.1, 0.75, '#8C8682'], [4.8, 3.5, 6.8, 4.5, 0.76, '#6B4E37'], [8.3, 0.3, 12.7, 0.95, 0.92, '#F4F2EE'], [9.2, 2.2, 11.6, 3.1, 0.92, '#B9B2A8'],
      [1, 8, 3.2, 10.6, 0.55, '#F4F2EE'], [8.4, 8.6, 10.4, 11, 0.55, '#F4F2EE'], [6, 10.4, 7.8, 11.3, 0.5, '#FFFFFF'], [11.3, 10.6, 12.8, 11.3, 0.5, '#FFFFFF'], [0.6, -1.9, 3, -0.6, 0.45, '#8C8682']];
    const M = 1 / 111320, rect = (x0, y0, x1, y1) => [[[x0 * M, y0 * M], [x1 * M, y0 * M], [x1 * M, y1 * M], [x0 * M, y1 * M], [x0 * M, y0 * M]]];
    let pl = null, plP = null, plU = null;
    function unidades(p, k) {
      const lp = info(p), a = +lp.m2Min || 110, b = +lp.m2Max || a, hs = String(lp.habitaciones || '2').match(/\d+/g) || ['2'], h0 = +hs[0], h1 = +hs[hs.length - 1];
      const est = ['Disponible', 'Disponible', 'Reservada', 'Vendida'];
      return ['A', 'B', 'C', 'D'].map((l, j) => ({ id: k + l, rec: j < 2 ? h0 : h1, m2: Math.round(a + (b - a) * j / 3), est: est[(k * 7 + j * 3) % 4] }));
    }
    function pintaUnidades(p, k) {
      tarjeta.querySelector('.un').innerHTML = unidades(p, k).map(u => '<button type="button" data-u="' + u.id + '" data-r="' + u.rec + '" data-m="' + u.m2 + '"' + (u.est === 'Vendida' ? ' disabled' : '') + '><b>' + u.id + '</b><span>' + u.rec + ' rec · ' + u.m2 + ' m²</span><em class="' + (u.est === 'Disponible' ? 'si' : '') + '">' + u.est + '</em></button>').join('');
    }
    tarjeta.querySelector('.un').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled || !pisoP) return; abrePlano(pisoP, { id: b.dataset.u, rec: +b.dataset.r, m2: +b.dataset.m }); });
    function abrePlano(p, u) {
      plP = p; plU = u; const box = $('#plano'); quieto(); cierraPiso();
      $('#plt').textContent = 'Unidad ' + u.id; $('#pls').textContent = p.n + ' · ' + u.rec + ' recámaras · ' + u.m2 + ' m²';
      $('#plw').href = 'https://wa.me/50765584478?text=' + encodeURIComponent('Hola, quiero agendar una visita a ' + p.n + '. Vi el ejemplo de la unidad ' + u.id + ' en el mapa de TERO Living.');
      $('#cuarto').classList.remove('on'); box.classList.add('on'); try { history.pushState({ t2080: 'plano' }, ''); } catch (e) {}
      const fs = CUARTOS.map((c, i) => ({ type: 'Feature', properties: { i, n: c[0], c: c[2] }, geometry: { type: 'Polygon', coordinates: rect(...c[1]) } }));
      const muros = []; CUARTOS.forEach((c, i) => { if (i === 0) return; const [x0, y0, x1, y1] = c[1], t = 0.07; muros.push(rect(x0 - t, y0 - t, x1 + t, y0 + t), rect(x0 - t, y1 - t, x1 + t, y1 + t), rect(x0 - t, y0, x0 + t, y1), rect(x1 - t, y0, x1 + t, y1)); });
      const vid = [rect(0, -2.45, 13, -2.38), rect(-0.03, -2.4, 0.04, 0), rect(12.96, -2.4, 13.03, 0)];
      const mb = MUEBLES.map(m => ({ type: 'Feature', properties: { h: m[4], c: m[5] }, geometry: { type: 'Polygon', coordinates: rect(m[0], m[1], m[2], m[3]) } }));
      const datos = { c: { type: 'FeatureCollection', features: fs }, w: { type: 'FeatureCollection', features: muros.map(g => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: g } })) },
        v: { type: 'FeatureCollection', features: vid.map(g => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: g } })) }, m: { type: 'FeatureCollection', features: mb } };
      const centro = [6.5 * M, 4.5 * M], z = Math.log2(Math.min(innerWidth * (esPC() ? 0.55 : 0.9), innerHeight * (esPC() ? 0.62 : 0.42)) / 15 * 40075016.7 / 512);
      const cam = b => ({ center: centro, zoom: z, pitch: 52, bearing: b, padding: { top: 0, bottom: 0, left: 0, right: 0 } });
      if (!pl) {
        pl = new maplibregl.Map({ container: 'planoM', interactive: true, attributionControl: false, dragRotate: true, maxZoom: 23.5, style: { version: 8, sources: {}, layers: [{ id: 'fo', type: 'background', paint: { 'background-color': '#1B1819' } }] }, center: centro, zoom: z - 1.2, pitch: 30, bearing: -40 });
        pl.on('load', () => {
          Object.keys(datos).forEach(k => pl.addSource(k, { type: 'geojson', data: datos[k] }));
          pl.addLayer({ id: 'c', type: 'fill-extrusion', source: 'c', paint: { 'fill-extrusion-color': ['get', 'c'], 'fill-extrusion-height': 0.06, 'fill-extrusion-opacity': 1 } });
          pl.addLayer({ id: 'cs', type: 'fill-extrusion', source: 'c', filter: ['==', ['get', 'i'], -1], paint: { 'fill-extrusion-color': '#54B772', 'fill-extrusion-height': 0.09, 'fill-extrusion-opacity': 0.75 } });
          pl.addLayer({ id: 'm', type: 'fill-extrusion', source: 'm', paint: { 'fill-extrusion-color': ['get', 'c'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 1 } });
          pl.addLayer({ id: 'w', type: 'fill-extrusion', source: 'w', paint: { 'fill-extrusion-color': '#F4F2EE', 'fill-extrusion-height': 2.6, 'fill-extrusion-opacity': 1, 'fill-extrusion-vertical-gradient': true } });
          pl.addLayer({ id: 'v', type: 'fill-extrusion', source: 'v', paint: { 'fill-extrusion-color': '#BFE3E8', 'fill-extrusion-height': 1.1, 'fill-extrusion-opacity': 0.5 } });
          pl.setLight({ anchor: 'map', position: [1.4, 200, 40], color: '#FFF4E6', intensity: 0.5 });
          CUARTOS.forEach((c, i) => { const [x0, y0, x1, y1] = c[1]; if (i === 3 || i === 5 || i === 8) return; const el = document.createElement('button'); el.type = 'button'; el.className = 'plq'; el.textContent = c[0]; el.onclick = ev => { ev.stopPropagation(); cuarto(i); };
            new maplibregl.Marker({ element: el }).setLngLat([(x0 + x1) / 2 * M, (y0 + y1) / 2 * M]).addTo(pl); });
          pl.on('click', 'c', e => cuarto(e.features[0].properties.i));
          pl.on('mousemove', 'c', () => { pl.getCanvas().style.cursor = 'pointer'; }); pl.on('mouseleave', 'c', () => { pl.getCanvas().style.cursor = ''; });
          pl.easeTo(Object.assign(cam(-25), { duration: RM ? 0 : 2200 }));
        });
      } else { pl.resize(); pl.setFilter('cs', ['==', ['get', 'i'], -1]); pl.jumpTo(Object.assign(cam(-60), { zoom: z - 1, pitch: 30 })); pl.easeTo(Object.assign(cam(-25), { duration: RM ? 0 : 2000 })); }
      setTimeout(() => $('#plano .pa').classList.add('on'), 1800);
    }
    function cuarto(i) {
      const c = CUARTOS[i], [x0, y0, x1, y1] = c[1], area = Math.round((x1 - x0) * (y1 - y0)); $('#plano .pa').classList.remove('on');
      pl.setFilter('cs', ['==', ['get', 'i'], i]); vib(8);
      const fotos = fxFotos.length ? fxFotos : [], u = fotos.length ? fotos[(i + 1) % fotos.length] : '';
      const k = $('#cuarto'); k.querySelector('.fo').style.backgroundImage = u ? 'url("' + String(u).replace(/["\\\n]/g, '') + '")' : '';
      k.querySelector('b').textContent = c[0]; k.querySelector('.ar').textContent = area + ' m² · ejemplo'; k.classList.add('on');
      pl.easeTo({ center: [(x0 + x1) / 2 * M, (y0 + y1) / 2 * M], zoom: pl.getZoom() + 0.25, duration: RM ? 0 : 900 });
    }
    function cierraPlanoR() { const b = $('#plano'); if (!b.classList.contains('on')) return false; b.classList.remove('on'); $('#cuarto').classList.remove('on'); $('#plano .pa').classList.remove('on'); return true; }
    const cierraPlano = () => { if (!$('#plano').classList.contains('on')) return; if (history.state && history.state.t2080 === 'plano') history.back(); else cierraPlanoR(); };
    $('#plano .vo').onclick = cierraPlano; $('#cuarto .x').onclick = () => { $('#cuarto').classList.remove('on'); if (pl) pl.setFilter('cs', ['==', ['get', 'i'], -1]); };
    addEventListener('keydown', e => { if (e.key === 'Escape' && $('#plano').classList.contains('on')) { e.stopImmediatePropagation(); cierraPlano(); } }, true);
    if (tarjeta.querySelector('.ad')) tarjeta.querySelector('.ad').onclick = () => { const p = pisoP; if (!p) return; const r = tarjeta.getBoundingClientRect(); cierraPiso(); inmersiva(p, fxFotos, p.url || info(p).url || '', 0, r.left + r.width / 2, r.top + r.height / 2); };
    /* Modo foto (TJ, 12 dic 2026, camino B): render fotográfico de Blender (Cycles) hecho con la MISMA cámara del vuelo (rumbo fijo, inclinación 76°,
       campo de visión de MapLibre). Fondo transparente: solo la torre. Se funde sobre el mapa cuando la cámara llega y se acomoda con dos puntos de
       anclaje en el suelo (sirve para cualquier tamaño de pantalla). Cualquier movimiento lo devuelve a la torre en vivo. */
    const FOTOS = /[?&]foto=1\b/.test(location.search) ? { dieci: { rumbo: 4, pitch: 80, dz: 0.3, dzPC: -0.15, av: 20 } } : {};  /* TJ (12 dic 2026): no quiere «meterse en una foto»; queda solo como prueba con ?foto=1 */  /* de frente desde la avenida, casi a nivel de calle, como el render oficial */
    const datoURL = f => { const s = (document.querySelector('script[src*="teroliving-mapa@"][src*="tero-2080.js"]') || {}).src; return s ? s.replace(/tero-2080\.js.*$/, 'data/' + f) : 'data/' + f; };
    let fotoEl = null, fotoV = null, fotoT = 0;
    const fotoColoca = () => { if (!fotoEl || !fotoV || !fxP) return; const v = fotoV, A = map.project(v.A), B = map.project(v.B);
      const db = Math.abs(((map.getBearing() - v.rumbo) % 360 + 540) % 360 - 180), dp = Math.abs(map.getPitch() - v.pitch);
      const s = Math.hypot(B.x - A.x, B.y - A.y) / Math.hypot(v.b[0] - v.a[0], v.b[1] - v.a[1]);
      fotoEl.style.width = (v.W * s) + 'px'; fotoEl.style.transform = 'translate(' + (A.x - v.a[0] * s) + 'px,' + (A.y - v.a[1] * s) + 'px)';
      fotoEl.classList.toggle('vis', db < 1.5 && dp < 1.5 && fotoEl.complete && fotoEl.naturalWidth > 0); };
    function quitaFoto() { clearTimeout(fotoT); if (fotoEl) { const e = fotoEl; e.classList.remove('vis'); setTimeout(() => e.remove(), 900); } fotoEl = null; fotoV = null; map.off('move', fotoColoca); }
    function ponFoto(p) { quitaFoto(); const F = FOTOS[p.id]; if (!F) return;
      fetch(datoURL('fotos/' + p.id + '.json')).then(r => r.json()).then(J => { if (fxP !== p) return;
        const k = (esPC() ? 'pc' : 'tel') + (NOCHE ? '-noche' : '-dia'), v = J[k] || J[Object.keys(J)[0]]; if (!v) return;
        fotoV = Object.assign({ rumbo: F.rumbo, pitch: F.pitch || 76 }, v); fotoEl = new Image(); fotoEl.id = 'foto2080'; fotoEl.alt = ''; fotoEl.decoding = 'async';
        fotoEl.onload = fotoColoca; fotoEl.src = datoURL('fotos/' + v.img); map.getCanvasContainer().appendChild(fotoEl); map.on('move', fotoColoca); fotoColoca(); }).catch(() => {}); }
    /* Al tocar la pantalla (p. ej. un piso) la foto se va y queda la torre en vivo, que es la que responde */
    map.getCanvasContainer().addEventListener('pointerdown', () => { if (fotoEl) quitaFoto(); }, { passive: true });
    window.__fotoTema = () => { if (fxP && FOTOS[fxP.id] && fotoEl) ponFoto(fxP); };
    function abreFx(p) {
      map.setMaxZoom(18.3);
      if (window.__pisos3d) { const E3 = ESTILOS_TERO[p.id]; window.__pisos3d.apaga(p.u.ll, E3 ? Math.max(...E3.vol.map(v => Math.hypot(v.dx || 0, v.dy || 0) + Math.hypot(v.w, v.d) * 0.5)) + 14 : MODELOS[p.id] ? 48 : 34, true); }
      fichaFx(p); document.documentElement.classList.add('fx2080'); fx.classList.add('sutil'); fx.classList.remove('alta'); fx.classList.add('on'); capa();
      /* Los edificios vecinos se aclaran para que la torre elegida se lea sola */
      if (!bldOp) bldOp = { v: map.getPaintProperty('bld', 'fill-extrusion-opacity') }; map.setPaintProperty('bld', 'fill-extrusion-opacity', 0.26);
      /* La torre se dibuja antes que los vecinos: así se ve a través de ellos aunque quede detrás */
      if (!tSig) { const ls = map.getStyle().layers.map(l => l.id), i = ls.indexOf('t'); tSig = { sig: ls[i + 1] }; if (map.getLayer('bld')) map.moveLayer('t', 'bld'); }
      const b0 = FOTOS[p.id] ? FOTOS[p.id].rumbo : rumboLibre(p, map.getBearing() + 20, 74); fxB0 = b0;
      const F0 = FOTOS[p.id], en0 = encuadre(p, b0, false, F0 ? F0.pitch : undefined);
      /* Con foto: más cerca (dz) y el centro corrido «av» metros hacia adelante para que la torre llene la pantalla como en el render */
      if (F0) { const la0 = en0.center[1] * Math.PI / 180, br0 = b0 * Math.PI / 180; en0.zoom += (esPC() && F0.dzPC != null ? F0.dzPC : F0.dz) || 0; en0.center = [en0.center[0] + (F0.av || 0) * Math.sin(br0) / (111320 * Math.cos(la0)), en0.center[1] + (F0.av || 0) * Math.cos(br0) / 110540]; }
      map.easeTo(Object.assign(en0, { duration: RM ? 0 : 1900, easing: t => 1 - Math.pow(1 - t, 3) }));
      /* Con foto: la cámara se queda quieta (sin balanceo) y la foto se funde al llegar */
      if (FOTOS[p.id]) { quitaFoto(); orbita = false; fotoT = setTimeout(() => ponFoto(p), RM ? 0 : 1950); } else gira2(p); pisos(p);
      setTimeout(() => { try { fx.querySelector('.x').focus({ preventScroll: true }); } catch (e) {} }, 400);
    }
    function cierraFxR() { if (!fx.classList.contains('on')) return false; quitaFoto(); if (window.__pisos3d) window.__pisos3d.apaga(null, 0, false); quieto(); quitaPisos(); fxP = null; if (bldOp) { map.setPaintProperty('bld', 'fill-extrusion-opacity', bldOp.v === undefined ? null : bldOp.v); bldOp = null; } if (tSig) { try { map.moveLayer('t', tSig.sig); } catch (e) {} tSig = null; } fx.classList.remove('on', 'alta', 'sutil'); document.documentElement.classList.remove('fx2080'); cerrar();
      if (guia.classList.contains('paso2') && foco) { const p = proj.find(q => q.id === foco); foco = null; enfoca(p); } else map.easeTo(Object.assign(enc(actual), { padding: SIN_PAD, duration: RM ? 0 : 1400 })); return true; }
    const cierraFx = () => { if (!fx.classList.contains('on')) return false; atras(cierraFxR); return true; };
    fx.querySelector('.x').onclick = cierraFx;
    $('#fxb').onclick = cierraFx;
    $('#fxv').addEventListener('click', e => { try { sessionStorage.setItem('tero2080ent', JSON.stringify({ x: e.clientX / innerWidth, y: e.clientY / innerHeight })); } catch (z) {} });
    fx.querySelector('.ag').onclick = () => fx.classList.toggle('alta');
    fx.querySelector('.ve').onclick = () => { fx.classList.remove('sutil'); if (fxP) map.easeTo(Object.assign(encuadre(fxP, map.getBearing()), { duration: RM ? 0 : 1100, easing: t => 1 - Math.pow(1 - t, 3) })); setTimeout(() => { try { fx.querySelector('.x').focus({ preventScroll: true }); } catch (e) {} }, 300); };
    fxHo.addEventListener('scroll', () => { if (!esPC() && fxHo.scrollTop > 24) fx.classList.add('alta'); fx.classList.toggle('baja', fxHo.scrollTop > fxHo.querySelector('.gal').offsetHeight - 60); }, { passive: true });
    let fy = null; fxHo.addEventListener('touchstart', e => { fy = fxHo.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    fxHo.addEventListener('touchend', e => { if (fy === null) return; const dy = e.changedTouches[0].clientY - fy; fy = null; if (dy > 70) { if (fx.classList.contains('alta')) fx.classList.remove('alta'); else cierraFx(); } }, { passive: true });

    /* Buscar: «Conversar | Elegir» en versión mínima. Datos: proyectos del CMS y sus etiquetas (Residencial, Inversión, Lujo). Sin precios a la vista. */
    const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let TAGS = null;
    const tags = id => { if (!TAGS) { TAGS = {}; document.querySelectorAll('.zw-cat[data-cat]').forEach(el => { let it = el.closest('.w-dyn-item'); it = it && it.parentElement && it.parentElement.closest('.w-dyn-item'); const d = it && it.querySelector('[data-slug]'), sl = d && d.getAttribute('data-slug'), c = norm(el.getAttribute('data-cat')).trim(); if (sl && c) (TAGS[sl] = TAGS[sl] || []).push(c); }); } return TAGS[id] || []; };
    const MAR = ['cinta-costera', 'costa-del-este', 'punta-pacifica'];
    const info = p => (window.PROJECTS || []).find(q => q && q.id === p.id) || {};
    const F = {};
    const pasa = (p, f) => { const t = tags(p.id), i = info(p);
      if (f.tipo === 'vivir' && !(t.includes('residencial') || (!t.length && /resid/i.test(i.category || '')))) return false;
      if (f.tipo === 'invertir' && !(t.includes('inversion') || (!t.length && /invers/i.test(i.category || '')))) return false;
      if (f.lujo && !t.includes('lujo')) return false;
      if (f.entrega === 'ya' && p.e !== 'inmediata') return false;
      if (f.entrega === 'luego' && p.e !== 'futura') return false;
      if (f.zona === 'mar' && !MAR.includes(p.z)) return false;
      if (f.zona && f.zona !== 'mar' && p.z !== f.zona) return false;
      if (f.rec != null && !String(i.habitaciones || '').split(/[^0-9]+/).filter(Boolean).map(Number).some(n => f.rec >= 4 ? n >= 4 : n === f.rec)) return false;
      if (f.max && i.price && i.price > f.max) return false;
      return p.e !== 'agotado' || f.todos; };
    const lista = f => proj.filter(p => pasa(p, f));
    const zn = id => (Z.find(z => z[0] === id) || [, ''])[1];
    const fila = p => '<button class="re" data-id="' + esc(p.id) + '"><b>' + esc(p.n) + '</b><span>' + esc(zn(p.z)) + '<br>' + (p.e === 'inmediata' ? 'Lista para entrar' : 'En construcción') + '</span></button>';
    const bh = $('#bh'), cu = bh.querySelector('.cu'); let modo = 'c';
    function entender(t) { const s = norm(t), f = {};
      if (/invert|inversion|rentar|renta|licencia|hotel|ganar/.test(s)) f.tipo = 'invertir'; else if (/vivir|familia|hogar|mudar|casa/.test(s)) f.tipo = 'vivir';
      if (/lujo|exclusiv|premium|alto nivel/.test(s)) f.lujo = true;
      if (/lista|inmediat|ya mismo|entrar ya|para ya/.test(s)) f.entrega = 'ya'; else if (/construccion|planos|preventa|futur/.test(s)) f.entrega = 'luego';
      if (/\bmar\b|playa|vista al mar|frente al mar|bahia/.test(s)) f.zona = 'mar';
      Z.slice(1).forEach(z => { if (s.includes(norm(z[1]))) f.zona = z[0]; });
      const r = s.match(/(\d)\s*(rec|hab|cuarto|dorm)/); if (r) f.rec = +r[1]; else if (/estudio/.test(s)) f.rec = 0;
      const m = s.match(/(\d+(?:[.,]\d+)?)\s*(mil|k|millon|millones)?/); if (m && /hasta|max|menos de|presupuesto|\$/.test(s)) { let v = parseFloat(m[1].replace(',', '.')); v *= /millon/.test(m[2] || '') ? 1e6 : (m[2] ? 1e3 : (v < 5000 ? 1e3 : 1)); f.max = v; }
      return f; }
    function charla(t) {
      const f = entender(t), r = lista(f), dicho = [f.tipo === 'invertir' ? 'para invertir' : f.tipo === 'vivir' ? 'para vivir' : '', f.lujo ? 'de lujo' : '', f.entrega === 'ya' ? 'listo para entrar' : f.entrega === 'luego' ? 'en construcción' : '', f.zona === 'mar' ? 'cerca del mar' : f.zona ? 'en ' + zn(f.zona) : '', f.rec != null ? (f.rec ? f.rec + ' recámaras' : 'estudio') : ''].filter(Boolean);
      const res = cu.querySelector('.rs'); 
      res.innerHTML = !dicho.length && !f.max ? '<p class="bo">Cuéntame un poco más: ¿es para vivir o para invertir? ¿Alguna zona en mente?</p>'
        : !r.length ? '<p class="bo">Con eso no tengo nada todavía. Un asesor te puede mostrar lo que viene.</p><a class="as" target="_blank" rel="noopener" href="https://wa.me/50765584478?text=' + encodeURIComponent('Hola, busco ' + t) + '">Hablar con un asesor</a>'
        : '<p class="bo">' + (r.length === 1 ? 'Tengo uno' : 'Tengo ' + r.length) + (dicho.length ? ' ' + dicho.join(', ') : '') + '.</p>' + r.slice(0, 8).map(fila).join('') + '<a class="as" target="_blank" rel="noopener" href="https://wa.me/50765584478?text=' + encodeURIComponent('Hola, busco ' + t + ' (vengo del mapa de TERO Living)') + '">Hablar con un asesor</a>';
    }
    function pintar() {
      bh.querySelectorAll('.mo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modo));
      if (modo === 'c') {
        cu.innerHTML = '<form class="in"><input type="text" enterkeyhint="search" placeholder="Cuéntame qué buscas" aria-label="Qué buscas"><button aria-label="Buscar">→</button></form><div class="ej">' + ['Invertir cerca del mar', 'Para vivir con mi familia', 'Lista para entrar'].map(t => '<button type="button" data-q="' + t + '">' + t + '</button>').join('') + '</div><div class="rs"></div>';
        cu.querySelector('form').onsubmit = e => { e.preventDefault(); const v = cu.querySelector('input').value.trim(); if (v) charla(v); };
        if (innerWidth > 900) setTimeout(() => cu.querySelector('input').focus(), 120);
        return;
      }
      const cnt = (k, v) => lista(Object.assign({}, F, { [k]: v })).length;
      const g = (k, t, ops) => '<h4>' + t + '</h4><div class="ch">' + ops.map(([v, l]) => { const on = F[k] === v, n = cnt(k, v); return n || on ? '<button type="button" data-k="' + k + '" data-v="' + v + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + l + '<small>' + n + '</small></button>' : ''; }).join('') + '</div>';
      const r = lista(F);
      cu.innerHTML = g('tipo', 'Para qué', [['vivir', 'Para vivir'], ['invertir', 'Para invertir']]) + g('lujo', 'Estilo', [[true, 'Lujo']]) + g('entrega', 'Entrega', [['ya', 'Lista para entrar'], ['luego', 'En construcción']]) +
        g('zona', 'Zona', [['mar', 'Frente al mar']].concat(Z.slice(1).map(z => [z[0], z[1]]))) + '<p class="bo">' + (r.length === 1 ? '1 proyecto' : r.length + ' proyectos') + '</p>' + r.map(fila).join('');
    }
    cu.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.q) { cu.querySelector('input').value = b.dataset.q; charla(b.dataset.q); return; }
      if (b.dataset.k) { const k = b.dataset.k, v = b.dataset.v === 'true' ? true : b.dataset.v; F[k] = F[k] === v ? undefined : v; pintar(); return; }
      if (b.dataset.id) { const p = proj.find(q => q.id === b.dataset.id); abrirB(false); const i = Z.findIndex(z => z[0] === p.z); if (i > 0 && actual !== p.z) { zona(i); setTimeout(() => ficha(p), RM ? 0 : 3100); } else ficha(p); } });
    bh.querySelectorAll('.mo button').forEach(b => b.onclick = () => { modo = b.dataset.m; pintar(); });
    function abrirBR(si) { bh.classList.toggle('on', si); if (si) { para(); pintar(); } }
    function abrirB(si) { if (si) { abrirBR(true); capa(); } else if (bh.classList.contains('on')) atras(() => abrirBR(false)); }
    addEventListener('popstate', () => { if ($('#plano').classList.contains('on')) cierraPlanoR(); else if ($('#mn').classList.contains('on')) menu(false); else if ($('#inm').classList.contains('on')) salirInmR(); else if ($('#fx').classList.contains('on')) cierraFxR(); else if (bh.classList.contains('on')) abrirBR(false); });
    $('#bus').onclick = () => abrirB(true);
    $('#zona').addEventListener('click', e => { if (e.target.closest('.ay')) { modo = 'c'; abrirB(true); } }); bh.querySelector('.fo').onclick = () => abrirB(false); bh.querySelector('.ca button').onclick = () => abrirB(false);
    addEventListener('keydown', e => { if (e.key === 'Escape' && bh.classList.contains('on')) abrirB(false); });

    /* Guía: «¿Qué estás buscando?» → tira de proyectos. Deslizar la tira lleva el mapa a cada torre; tocar una tarjeta abre el proyecto. */
    const guia = $('#guia'), tira = $('#tira'); var lis = [], foco = null;
    /* Foco en un proyecto (TJ, 12 dic 2026): la torre elegida queda nítida y en verde; las demás torres TERO se apagan
       y el resto de la pantalla se desenfoca un poco, con un círculo limpio que sigue a la torre mientras la cámara se mueve. */
    var rP = null;
    function resalta(p) {
      rP = p || null; const v = $('#foco');
      if (!p) { v.classList.remove('on'); return; }
      map.setPaintProperty('t', 'fill-extrusion-color', ['case', ['==', ['get', 'id'], p.id], '#3FA463', NOCHE ? '#3E4441' : '#E2E8E4']);
      sigue(); /* Con la ciudad 3D la niebla de foco la hace el shader (el desenfoque recortaba partes de la torre) */ if (!RM && !window.__pisos3d) v.classList.add('on');
    }
    function sigue() {
      if (!rP) return; const v = $('#foco'), b = map.project(rP.u.ll), z = map.getZoom(), pit = map.getPitch() * Math.PI / 180;
      const alto = Math.min((rP.h || 60) * 512 * Math.pow(2, z) / 40075016.7 / Math.cos(rP.u.ll[1] * Math.PI / 180) * Math.sin(pit), innerHeight * 0.8);
      v.style.setProperty('--x', Math.round(b.x) + 'px'); v.style.setProperty('--y', Math.round(b.y - alto / 2) + 'px');
      v.style.setProperty('--rx', Math.round(Math.max(70, alto * (MODELOS[rP.id] ? 0.62 : 0.32))) + 'px'); v.style.setProperty('--ry', Math.round(Math.max(90, alto * 0.72)) + 'px');
    }
    map.on('move', sigue);
    function enfoca(p) {
      if (!p || foco === p.id) return; foco = p.id; actual = p.z; ver++;
      const zt = $('#zona'), zz = Z.find(z => z[0] === p.z); zt.classList.add('cambia');
      setTimeout(() => { zt.querySelector('h1').textContent = zz ? zz[1] : ''; zt.querySelector('p').innerHTML = '<b>' + esc(D[p.z] || '') + '</b>'; zt.classList.remove('cambia'); }, 240);
      sel = p.id; resalta(p);
      map.setPaintProperty('bld', 'fill-extrusion-opacity', 0.62);
      labels.forEach(L => L.el.classList.toggle('lejos', L.z !== actual)); Z.slice(1).forEach(q => q.el.classList.add('oculto'));
      const raiz = $('#zona').parentElement; raiz.classList.add('vuela'); const my = ver;
      map.flyTo({ center: p.u.ll, zoom: 15.7, pitch: 62, bearing: map.getBearing(), padding: { top: 0, bottom: 0, left: 0, right: 0 }, offset: [0, -innerHeight * (innerWidth > 900 ? 0.02 : 0.14)], duration: RM ? 0 : 1800, curve: 1.4, essential: true });
      map.once('moveend', () => { if (my === ver) setTimeout(() => { if (my === ver) raiz.classList.remove('vuela'); }, 300); });
      tira.querySelectorAll('.cd').forEach(c => c.classList.toggle('on', c.dataset.id === p.id));
    }
    function elige(t) {
      para(); vib(8);
      lis = lista(t ? { tipo: t } : {}).sort((a, b) => (a.z === 'santa-maria') - (b.z === 'santa-maria') || Z.findIndex(z => z[0] === a.z) - Z.findIndex(z => z[0] === b.z));
      $('#gn').textContent = (lis.length === 1 ? '1 proyecto' : lis.length + ' proyectos') + (t === 'vivir' ? ' para vivir' : t === 'invertir' ? ' para invertir' : '');
      tira.innerHTML = lis.map(p => '<button class="cd" role="listitem" data-id="' + esc(p.id) + '"><small>' + esc(zn(p.z)) + '</small><b>' + esc(p.n) + '</b><span>' + (p.e === 'inmediata' ? 'Lista para entrar' : 'En construcción') + '<em>Ver →</em></span></button>').join('');
      guia.classList.add('paso2'); tira.scrollLeft = 0; foco = null; enfoca(lis[0]);
    }
    guia.querySelectorAll('.op button').forEach(b => { b.onclick = () => elige(b.dataset.t); b.dataset.l = b.textContent; });
    const cuenta = () => guia.querySelectorAll('.op button').forEach(b => { b.innerHTML = esc(b.dataset.l) + '<small>' + lista(b.dataset.t ? { tipo: b.dataset.t } : {}).length + '</small>'; });
    cuenta(); setTimeout(cuenta, 2500); setTimeout(cuenta, 7000); $('#gc').addEventListener('click', cuenta);
    /* Nombres de lugares: se ocultan si quedan cortados en el borde o bajo el título */
    setInterval(() => { const zb = $('#zona').getBoundingClientRect(); hitos.forEach(el => { const r = el.getBoundingClientRect(); el.classList.toggle('borde', r.left < 8 || r.right > innerWidth - 8 || r.top < zb.bottom + 8); }); }, 500);
    /* La barra enseña con ejemplos lo que se puede escribir */
    (function rota() { const sp = $('#bus span'), ej = ['¿Qué estás buscando?', '«2 recámaras frente al mar»', '«Para invertir en Obarrio»', '«Listo para entrar»']; let k = 0;
      if (RM) return; setInterval(() => { if (guia.classList.contains('paso2') || document.hidden) return; k = (k + 1) % ej.length; sp.classList.add('fuera'); setTimeout(() => { sp.textContent = ej[k]; sp.classList.toggle('ej', k > 0); sp.classList.remove('fuera'); }, 280); }, 3600); })();
    $('#gc').onclick = () => { guia.classList.remove('paso2'); foco = null; cerrar(); zona(0); };
    let tt; tira.addEventListener('scroll', () => { clearTimeout(tt); tt = setTimeout(() => { const mid = tira.getBoundingClientRect().left + tira.clientWidth / 2; let best = null, d = 1e9;
      tira.querySelectorAll('.cd').forEach(c => { const r = c.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - mid); if (dd < d) { d = dd; best = c; } }); if (best) { vib(4); enfoca(proj.find(p => p.id === best.dataset.id)); } }, 160); }, { passive: true });
    tira.addEventListener('click', e => { const c = e.target.closest('.cd'); if (!c) return; const p = proj.find(q => q.id === c.dataset.id); if (foco !== p.id) { c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); enfoca(p); setTimeout(() => ficha(p), RM ? 0 : 1900); } else ficha(p); });
    if (innerWidth > 900) tira.addEventListener('mouseover', e => { const c = e.target.closest('.cd'); if (c && foco !== c.dataset.id) { clearTimeout(tt); tt = setTimeout(() => enfoca(proj.find(p => p.id === c.dataset.id)), 220); } });

    /* Entrada: la ciudad desde arriba y luego baja a Santa María, donde están la mayoría de los proyectos */
    $('#velo').classList.add('fuera'); requestAnimationFrame(() => map.getContainer().classList.remove('borroso'));
    zona(0, false);
    /* Recorrido de bienvenida: desde la vista general pasa despacio por cada zona (de oeste a este) y vuelve a la general.
       Cualquier toque, el selector o Buscar lo detienen y la persona va a donde quiere. */
    const pista = $('#pista'), pistaBase = pista.textContent;
    function recorrido() {
      let k = 1; pista.textContent = 'Recorriendo las zonas · toca para elegir'; pista.classList.add('tour');
      const fin = () => { pista.textContent = pistaBase; pista.classList.remove('tour'); };
      const sig = () => { if (tocado) return fin(); if (k >= Z.length) { fin(); zona(0); return; }
        const my = ver + 1; zona(k++, undefined, true); map.once('moveend', () => { if (my !== ver) return fin(); setTimeout(sig, 2600); }); };
      sig();
    }
    /* El recorrido automático queda apagado: compite con la pregunta de abajo (TJ: «no siento que sea fácil de usar») */ void recorrido;
  };
  if (arrancó || map.loaded()) go(); else map.once('load', go);
}).catch(e => { $('#carga').textContent = 'No se pudo cargar la ciudad. Recarga la página.'; console.error(e); });
/* Luna */
function cambiaTema() { NOCHE = !NOCHE; document.documentElement.classList.toggle('n2080', NOCHE); try { localStorage.setItem('tm3dTema', NOCHE ? 'noche' : 'dia'); } catch (e) {} pintaTema(); if (navigator.vibrate) navigator.vibrate(8); }
$('#luna').addEventListener('click', cambiaTema);
$('#lunab').addEventListener('click', cambiaTema);
/* Logo: el mismo archivo que usa el sitio */
{ const of = document.querySelector('.nav-logo-img'); if (of && of.src) document.querySelectorAll('img.tlogo').forEach(i => { i.src = of.currentSrc || of.src; }); }
/* Menú: usa los enlaces del menú del sitio (Webflow), así lo que se agregue allí aparece aquí. */
const NOTA = { '/panama': 'Revista digital', '/herramientas': 'Calculadora y plan de pagos' };
function enlaces() {
  const vis = new Set(), out = [];
  document.querySelectorAll('.zw-hm-lista a, .nav-links a').forEach(a => { const h = a.getAttribute('href') || '', t = (a.textContent || '').trim(); if (!t || h === '/' || vis.has(h)) return; vis.add(h); out.push([t, h]); });
  [['Panamá', '/panama'], ['Simulador', '/herramientas'], ['Instagram @teroliving.pa', 'https://www.instagram.com/teroliving.pa'], ['Instagram @tero_panama', 'https://www.instagram.com/tero_panama']].forEach(x => { if (!vis.has(x[1])) { vis.add(x[1]); out.push(x); } });
  return out;
}
function menu(on) {
  const m = $('#mn');
  if (on) {
    m.querySelector('.li').innerHTML = enlaces().map(([t, h]) => { const ext = /^https?:/.test(h), s = /instagram/i.test(t); return '<a' + (s ? ' class="s"' : '') + ' href="' + esc(h) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(t) + (NOTA[h] ? '<small>' + NOTA[h] + '</small>' : '') + '</a>'; }).join('');
    try { history.pushState({ t2080: 'menu' }, ''); } catch (e) {}
  }
  m.classList.toggle('on', on); if (on) setTimeout(() => m.querySelector('.x').focus(), 60);
}
$('#mnb').addEventListener('click', () => menu(true));
$('#mn .x').addEventListener('click', () => history.state && history.state.t2080 === 'menu' ? history.back() : menu(false));
$('#mn .fo').addEventListener('click', () => history.state && history.state.t2080 === 'menu' ? history.back() : menu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#mn').classList.contains('on')) $('#mn .x').click(); });
}

  }
  if (document.body && document.readyState !== 'loading') { montar(); } else { document.addEventListener('DOMContentLoaded', montar); }
})();
