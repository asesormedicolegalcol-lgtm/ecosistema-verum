/* Contador de visitas y clics con GoatCounter (sin cookies, sin datos personales).
 * Está APAGADO mientras CODIGO esté vacío. Si se agregan eventos, actualizar la política de privacidad del sitio (sección «Estadísticas de uso»).
 * Solo cuenta en el sitio publicado, no cuando se abre en local. Eventos que registra (<página> = desde dónde se pulsó):
 *   - clic-calculadora/<archivo>: clic en «Abrir calculadora» desde el índice de calculadoras.
 *   - calcular/<página>: clic en «Calcular» dentro de una calculadora (uso real de la herramienta).
 *   - whatsapp/<página>: clic en un enlace a WhatsApp.
 *   - google-play/<página>: clic en un enlace a Google Play.
 *   - demo-abrir/<página>: clic en «Descargar demo gratis» (abre el formulario).
 *   - descarga-verumia/liviana|completa: llegada a la página de instrucciones desde el formulario (la descarga se inicia).
 *   - descarga-verumia/enlace-directo: clic en el enlace directo de la página de instrucciones.
 *   - reservar-abrir/<página>: clic en un enlace a «Reservar consulta».
 *   - reservar-pagar/<página>: clic en «Reservar y pagar con Wompi».
 *   - solicitud-enviar/<página>: envío del formulario de solicitud de servicios.
 */
(function () {
  'use strict';
  var CODIGO = 'verumia';
  if (!CODIGO || !/(^|\.)ecosistemaverum\.com$/.test(location.hostname)) { return; }

  var pagina = location.pathname.replace(/^\//, '').replace(/\.html$/, '') || 'inicio';

  function evento(ruta, titulo) {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ path: ruta, title: titulo, event: true });
    }
  }

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + CODIGO + '.goatcounter.com/count');
  s.onload = function () {
    var version = /[?&]version=(liviana|completa)\b/.exec(location.search || '');
    if (pagina === 'instrucciones-descarga' && version) { evento('descarga-verumia/' + version[1], 'Descarga de VerumIA'); }
  };
  document.head.appendChild(s);

  // En fase de captura, para contar aunque otro código detenga el clic.
  document.addEventListener('click', function (e) {
    if (!e.target.closest) { return; }
    var b = e.target.closest('button');
    if (b) {
      if (/-calcular$/.test(b.id)) { evento('calcular/' + pagina, 'Calcular'); }
      else if (b.id === 'demo-boton-abrir') { evento('demo-abrir/' + pagina, 'Abrir descarga de la demo'); }
      else if (b.id === 'consulta-pagar') { evento('reservar-pagar/' + pagina, 'Reservar y pagar'); }
      return;
    }
    var a = e.target.closest('a[href]');
    if (!a) { return; }
    var h = a.getAttribute('href');
    if (/^calculadora-/.test(h) && a.classList.contains('boton-oro')) { evento('clic-calculadora/' + h.replace(/\.html.*$/, ''), 'Clic en calculadora'); }
    else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h)) { evento('whatsapp/' + pagina, 'Clic en WhatsApp'); }
    else if (/^https:\/\/play\.google\.com\//.test(h)) { evento('google-play/' + pagina, 'Clic a Google Play'); }
    else if (/^reservar\.html/.test(h)) { evento('reservar-abrir/' + pagina, 'Abrir Reservar consulta'); }
    else if (a.id === 'descarga-respaldo') { evento('descarga-verumia/enlace-directo', 'Enlace directo de descarga'); }
  }, true);

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (pagina === 'servicios-juridicos' && f.querySelector && f.querySelector('button[type=submit]')) { evento('solicitud-enviar/' + pagina, 'Envío de solicitud'); }
  }, true);
})();
