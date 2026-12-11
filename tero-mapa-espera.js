/* TERO Mapa 3D · espera (cabecera de Inicio). Oculta el mapa dibujado viejo desde el primer instante para que no
   se vea antes del 3D. El módulo TeroMapa3D quita la espera al mostrar el 3D o si falla (vuelve el viejo).
   Seguridad: sin WebGL no oculta nada, y a los 12 s se quita sola si el 3D no apareció. */
(function(){try{var c=document.createElement('canvas');if(!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl'))))return;}catch(e){return;}
var h=document.documentElement;h.classList.add('tm3d-wait');
var s=document.createElement('style');s.textContent='html.tm3d-wait .zonas-widget .zw-map-stage{visibility:hidden !important;}html.tm3d-wait .zonas-widget{background-color:#1E1A1B;}';
(document.head||h).appendChild(s);
setTimeout(function(){if(!document.querySelector('.zonas-widget.tm3d-on'))h.classList.remove('tm3d-wait');},12000);})();
