/* Vencimiento de términos para libertad (Ley 906 de 2004, art. 317, texto de la Ley 2477 de 2025): causales 4, 5 y 6, en días calendario.
 * Referencia: el juez decide si hay maniobras dilatorias, si aplica el parágrafo 1 y si se restablecen los términos (par. 2). Todo se calcula en el navegador. */
(function (raiz) {
  'use strict';
  var C = raiz.CalcComun || require('./calc-comun.js');
  var BASE = { imputacion: 60, acusacion: 120, juicio: 150 };
  var NOMBRE = { imputacion: 'Causal 4: de la imputación al escrito de acusación o solicitud de preclusión', acusacion: 'Causal 5: del escrito de acusación al inicio de la audiencia de juicio',
                 juicio: 'Causal 6: del inicio del juicio a la audiencia de lectura de fallo' };

  function calcular(d) {
    if (!BASE[d.causal]) { throw new Error('Elige la causal.'); }
    var descontar = Math.round(d.descontar || 0);
    if (descontar < 0) { throw new Error('Los días por maniobras dilatorias no pueden ser negativos.'); }
    if (descontar && d.causal === 'imputacion') { throw new Error('Los días por maniobras dilatorias solo se descuentan en las causales 5 y 6 (art. 317, par. 3).'); }
    var base = BASE[d.causal] * (d.ampliacion ? 2 : 1), dias = base + descontar;
    var fv = C.sumarDias ? C.sumarDias(d.hito, dias) : sumarDias(d.hito, dias);
    var transcurridos = C.diasEntre(d.hito, d.corte), vencio = C.utc(d.corte) > C.utc(fv);
    return { dias: dias, base: base, descontar: descontar, vence: fv, transcurridos: transcurridos, vencio: vencio, restantes: vencio ? 0 : C.diasEntre(d.corte, fv) };
  }
  function sumarDias(f, n) { var t = new Date(C.utc(f) + n * 86400000); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }

  var API = { calcular: calcular, sumarDias: sumarDias, NOMBRE: NOMBRE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcLibertad = API;

  if (typeof document === 'undefined') { return; }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function $(id) { return document.getElementById(id); }
  function larga(f) { return f.d + ' de ' + MESES[f.m - 1] + ' de ' + f.y; }
  function ir() {
    var salida = $('cl-resultado'), aviso = $('cl-error'); aviso.textContent = '';
    try {
      var hito = C.fechaISO($('cl-hito').value), corte = C.fechaISO($('cl-corte').value);
      if (!hito) { throw new Error('Escribe la fecha del hecho que inicia el término (imputación, escrito de acusación o inicio del juicio).'); }
      if (!corte) { throw new Error('Escribe la fecha de corte.'); }
      var causal = $('cl-causal').value, amp = $('cl-amp').value === 'si', desc = Number($('cl-desc').value || 0);
      var r = calcular({ causal: causal, hito: hito, corte: corte, ampliacion: amp, descontar: desc });
      var f = C.fila;
      var h = '<h3>Resultado estimado</h3><table class="cp-tabla">' + f('Causal', NOMBRE[causal]) + f('Término aplicable', r.dias + ' días calendario') +
        f('Vence el', larga(r.vence)) + f('Días transcurridos a la fecha de corte', r.transcurridos + ' días') +
        f('Estado', r.vencio ? 'Término vencido' : r.restantes + ' días restantes') + '</table>';
      var notas = ['Término de ' + r.base + ' días' + (amp ? ' (el de la causal, duplicado por el parágrafo 1 del art. 317)' : '') + (desc ? ', más ' + desc + ' días de maniobras dilatorias que no se cuentan (parágrafo 3)' : '') + '.',
        'Esta herramienta solo cuenta días. Que la libertad proceda depende de la decisión del juez: se restablecen los términos si se imprueba una aceptación de cargos, un preacuerdo o el principio de oportunidad (parágrafo 2, causales 4 y 5), y la audiencia que no se pudo iniciar por fuerza mayor ajena a la justicia se reanuda cuando cese la causa (parágrafo 3).',
        'No cubre el art. 317A (grupos delictivos organizados y grupos armados organizados), que tiene otros términos.'];
      h += notas.map(function (n) { return '<p class="cp-nota">' + C.esc(n) + '</p>'; }).join('') + C.salvedad +
        '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20t%C3%A9rminos%20de%20libertad%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = h; salida.hidden = false; salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('cl-calcular')) { return; }
    var h = new Date(); $('cl-corte').value = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
    function mostrar() { $('cl-desc-campo').hidden = $('cl-causal').value === 'imputacion'; if ($('cl-causal').value === 'imputacion') { $('cl-desc').value = ''; } }
    $('cl-causal').addEventListener('change', mostrar); mostrar(); $('cl-calcular').addEventListener('click', ir);
  });
})(typeof window !== 'undefined' ? window : globalThis);
