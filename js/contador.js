/* Contador de visitas y clics con GoatCounter (sin cookies, sin datos personales).
 * Está APAGADO mientras CODIGO esté vacío. Para activarlo: cree la cuenta gratuita en goatcounter.com, escriba aquí su código
 * (la parte antes de «.goatcounter.com») y actualice la política de privacidad del sitio (sección «Estadísticas de uso»).
 * Solo cuenta en el sitio publicado, no cuando se abre en local. Eventos que registra:
 *   - clic-calculadora/<archivo>: clic en «Abrir calculadora» desde el índice de calculadoras.
 *   - calcular/<página>: clic en «Calcular» dentro de una calculadora (uso real de la herramienta).
 */
(function () {
  'use strict';
  var CODIGO = 'verumia';
  if (!CODIGO || !/(^|\.)ecosistemaverum\.com$/.test(location.hostname)) { return; }

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + CODIGO + '.goatcounter.com/count');
  document.head.appendChild(s);

  function evento(ruta, titulo) {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ path: ruta, title: titulo, event: true });
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="calculadora-"].boton-oro');
    if (a) { evento('clic-calculadora/' + a.getAttribute('href').replace(/\.html.*$/, ''), 'Clic en calculadora'); return; }
    var b = e.target.closest && e.target.closest('button[id$="-calcular"]');
    if (b) { evento('calcular/' + location.pathname.replace(/^\//, '').replace(/\.html$/, ''), 'Calcular'); }
  });
})();
