/* Depreciación en línea recta de un bien (valor de adquisición menos valor residual, repartido en partes iguales sobre su vida útil).
 * Referencia contable y de inventarios; no es un avalúo comercial. Todo se calcula en el navegador. */
(function (raiz) {
  'use strict';
  var C = raiz.CalcComun || require('./calc-comun.js');
  /* Tasas fiscales anuales por defecto del parágrafo 1 del art. 137 del Estatuto Tributario (texto de la Ley 1819 de 2016, leído 2026-12-02). */
  var TASAS = { construcciones: 2.22, acueducto: 2.5, vias: 2.5, aereo: 3.33, ferreo: 5, fluvial: 6.67, vigilancia: 10, electrico: 10, transporte: 10, maquinaria: 10, muebles: 10, medico: 12.5, envases: 20, computacion: 20, redes: 20, comunicacion: 20 };

  function calcular(d) {
    if (!(d.valor > 0)) { throw new Error('Escribe el valor de adquisición.'); }
    if (!(d.vida > 0)) { throw new Error('Escribe la vida útil, en años.'); }
    var residual = d.residual || 0;
    if (!(residual >= 0 && residual < d.valor)) { throw new Error('El valor residual debe ser cero o mayor y menor que el valor de adquisición.'); }
    if (C.utc(d.corte) < C.utc(d.adq)) { throw new Error('La fecha de corte debe ser posterior o igual a la de adquisición.'); }
    var base = d.valor - residual, vidaMeses = d.vida * 12, mensual = base / vidaMeses;
    var meses = Math.min(C.diasEntre(d.adq, d.corte) / 30, vidaMeses), acumulada = mensual * meses;
    return { base: base, mensual: mensual, anual: mensual * 12, meses: meses, acumulada: acumulada, enLibros: Math.max(d.valor - acumulada, residual), total: meses >= vidaMeses, vidaMeses: vidaMeses };
  }

  var API = { calcular: calcular, TASAS: TASAS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcDepreciacion = API;

  if (typeof document === 'undefined') { return; }
  function $(id) { return document.getElementById(id); }
  function dec(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
  function ir() {
    var salida = $('dp-resultado'), aviso = $('dp-error'); aviso.textContent = '';
    try {
      var adq = C.fechaISO($('dp-adq').value), corte = C.fechaISO($('dp-corte').value);
      if (!adq || !corte) { throw new Error('Escribe la fecha de adquisición y la fecha de corte.'); }
      var r = calcular({ valor: C.num('dp-valor'), vida: Number($('dp-vida').value), residual: C.num('dp-residual') || 0, adq: adq, corte: corte });
      var f = C.fila, p = C.pesos, h = '<h3>Resultado estimado</h3><table class="cp-tabla">' + f('Base depreciable', p(r.base)) + f('Depreciación mensual', p(r.mensual)) + f('Depreciación anual', p(r.anual)) +
        f('Meses transcurridos', dec(r.meses) + (r.total ? ' (vida útil completa)' : ' de ' + dec(r.vidaMeses))) + f('Depreciación acumulada', p(r.acumulada)) + f('Valor en libros', p(r.enLibros)) + '</table>';
      var notas = ['Depreciación en línea recta: (valor de adquisición − valor residual) ÷ meses de vida útil, con el mes de 30 días. Es una referencia contable, no un avalúo comercial: el valor de mercado del bien puede ser muy distinto.',
        'Para efectos del impuesto de renta, la tasa anual deducible no puede superar las máximas que fije el Gobierno; si no hay reglamento, el parágrafo 1 del art. 137 del Estatuto Tributario trae tasas por defecto (por ejemplo, 10 % anual para muebles y enseres y 20 % para equipo de computación). Verifique la norma vigente.'];
      h += notas.map(function (x) { return '<p class="cp-nota">' + C.esc(x) + '</p>'; }).join('') + C.salvedad +
        '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20depreciaci%C3%B3n%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = h; salida.hidden = false; salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('dp-calcular')) { return; }
    var h = new Date(); $('dp-corte').value = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
    $('dp-tipo').addEventListener('change', function () { var t = TASAS[$('dp-tipo').value]; if (t) { $('dp-vida').value = String(Math.round(10000 / t) / 100); } });
    $('dp-calcular').addEventListener('click', ir);
  });
})(typeof window !== 'undefined' ? window : globalThis);
