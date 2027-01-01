/* Libertad condicional (Código Penal, art. 64, texto de la Ley 1709 de 2014: 3/5 partes de la pena) y redención de pena (Ley 65 de 1993, arts. 82, 97 y 98; Ley 2466 de 2025, art. 19; CSJ STP8152-2026).
 * Referencia: solo verifica el requisito de tiempo; el juez valora además el desempeño, el arraigo y la reparación a la víctima. Todo se calcula en el navegador. */
(function (raiz) {
  'use strict';
  var C = raiz.CalcComun || require('./calc-comun.js');
  var FRACCION = 3 / 5;

  /* pena: {meses, dias} (el mes se cuenta de 30 días); redención: 3 días de trabajo o estudio = 2 días de pena; enseñanza 4 horas = 1 día de estudio. */
  function calcular(d) {
    var pena = (d.penaMeses || 0) * 30 + (d.penaDias || 0);
    if (!(pena > 0)) { throw new Error('Escribe la pena impuesta (meses y/o días).'); }
    var fisicos = Math.max(d.diasFisicos || 0, 0);
    var trabajo = Math.max(d.diasTrabajo || 0, 0), estudio = Math.max(d.diasEstudio || 0, 0), ensenanza = Math.max(d.horasEnsenanza || 0, 0);
    var diasEstudioTotal = estudio + ensenanza / 4;
    var redimidos = (trabajo + diasEstudioTotal) * 2 / 3;
    var cumplidos = fisicos + redimidos, requeridos = pena * FRACCION, faltan = Math.max(requeridos - cumplidos, 0);
    return { pena: pena, fisicos: fisicos, redimidos: redimidos, cumplidos: cumplidos, requeridos: requeridos, cumple: cumplidos >= requeridos, faltan: faltan,
             sinRedimir: Math.max(pena - cumplidos, 0), porcentaje: cumplidos / pena * 100 };
  }

  var API = { calcular: calcular };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcSubrogados = API;

  if (typeof document === 'undefined') { return; }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function $(id) { return document.getElementById(id); }
  function n(id) { return Number($(id).value || 0); }
  function dec(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
  function ir() {
    var salida = $('cs-resultado'), aviso = $('cs-error'); aviso.textContent = '';
    try {
      var ini = C.fechaISO($('cs-ini').value), corte = C.fechaISO($('cs-corte').value);
      if (!ini || !corte) { throw new Error('Escribe la fecha desde la que está privado de la libertad y la fecha de corte.'); }
      if (C.utc(corte) < C.utc(ini)) { throw new Error('La fecha de corte no puede ser anterior al inicio de la privación de la libertad.'); }
      var r = calcular({ penaMeses: n('cs-meses'), penaDias: n('cs-dias'), diasFisicos: C.diasEntre(ini, corte), diasTrabajo: n('cs-trabajo'), diasEstudio: n('cs-estudio'), horasEnsenanza: n('cs-ensenanza') });
      var f = C.fila, h = '<h3>Resultado estimado</h3><table class="cp-tabla">' + f('Pena impuesta', dec(r.pena) + ' días (' + dec(r.pena / 30) + ' meses de 30 días)') +
        f('Tiempo físico en privación de la libertad', dec(r.fisicos) + ' días') + f('Días redimidos por trabajo, estudio o enseñanza', dec(r.redimidos) + ' días') +
        f('Tiempo total cumplido', dec(r.cumplidos) + ' días (' + dec(r.porcentaje) + ' % de la pena)') + f('Requisito de tiempo: 3/5 de la pena', dec(r.requeridos) + ' días') +
        f('¿Cumple el requisito de tiempo?', r.cumple ? 'Sí' : 'No: faltan ' + dec(r.faltan) + ' días') + '</table>';
      if (!r.cumple) {
        var t = C.utc(corte) + Math.ceil(r.faltan) * 86400000, e = new Date(t);
        h += '<p class="cp-nota">Si no se redimiera ningún día más, el requisito de tiempo se cumpliría hacia el ' + e.getUTCDate() + ' de ' + MESES[e.getUTCMonth()] + ' de ' + e.getUTCFullYear() + '. Cada día adicional de trabajo o estudio lo adelanta.</p>';
      }
      var notas = ['El tiempo es solo uno de los requisitos del art. 64 del Código Penal: el juez también valora el desempeño y comportamiento en el tratamiento penitenciario, el arraigo familiar y social, y la reparación a la víctima o el aseguramiento de su pago, y puede haber delitos excluidos de subrogados.',
        'Redención: por cada 3 días de trabajo, estudio o enseñanza se abonan 2 días de pena (Ley 2466 de 2025, art. 19, para el trabajo; la Corte Suprema, STP8152-2026, lo extendió al estudio y la enseñanza, también por favorabilidad a periodos anteriores). Un día equivale a 8 horas de trabajo, 6 de estudio o 4 de enseñanza (Ley 65 de 1993, arts. 82, 97 y 98). Solo se reconocen los días que el juez de ejecución de penas apruebe según la evaluación y la conducta del interno (art. 101).',
        'La pena se cuenta con el mes de 30 días; verifique cómo la computa su despacho.'];
      h += notas.map(function (x) { return '<p class="cp-nota">' + C.esc(x) + '</p>'; }).join('') + C.salvedad +
        '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20libertad%20condicional%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = h; salida.hidden = false; salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('cs-calcular')) { return; }
    var h = new Date(); $('cs-corte').value = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
    $('cs-calcular').addEventListener('click', ir);
  });
})(typeof window !== 'undefined' ? window : globalThis);
