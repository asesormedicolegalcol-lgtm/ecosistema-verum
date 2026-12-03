/* Valor presente neto (VPN) y tasa interna de retorno (TIR) de un flujo de caja: Σ flujo_t ÷ (1 + i)^t, con el período 0 sin descontar.
 * Matemática financiera estándar: la tasa de descuento la elige y justifica quien presenta el cálculo. Todo se calcula en el navegador. */
(function (raiz) {
  'use strict';
  var C = raiz.CalcComun || require('./calc-comun.js');
  function vpn(flujos, i) { var s = 0; flujos.forEach(function (v, t) { s += v / Math.pow(1 + i, t); }); return s; }
  function tir(flujos) {
    if (!(flujos.some(function (v) { return v > 0; }) && flujos.some(function (v) { return v < 0; }))) { return null; }
    var bajo = -0.99, alto = 10, fb = vpn(flujos, bajo), fa = vpn(flujos, alto);
    if (fb * fa > 0) { return null; }
    for (var k = 0; k < 200; k++) {
      var medio = (bajo + alto) / 2, fm = vpn(flujos, medio);
      if (Math.abs(fm) < 1e-7) { return medio; }
      if (fb * fm < 0) { alto = medio; } else { bajo = medio; fb = fm; }
    }
    return (bajo + alto) / 2;
  }
  function calcular(d) {
    var flujos = d.flujos;
    if (!Array.isArray(flujos) || flujos.length < 2) { throw new Error('Escribe al menos dos flujos (el período 0 y uno más).'); }
    if (flujos.length > 600) { throw new Error('El flujo no puede tener más de 600 períodos.'); }
    var anual = d.tasa / 100;
    if (!(anual > -1)) { throw new Error('La tasa de descuento debe ser mayor que -100 %.'); }
    var mensual = d.periodicidad === 'mensual', i = mensual ? Math.pow(1 + anual, 1 / 12) - 1 : anual;
    var tabla = flujos.map(function (v, t) { var factor = 1 / Math.pow(1 + i, t); return { t: t, flujo: v, factor: factor, presente: v * factor }; });
    var total = tabla.reduce(function (a, x) { return a + x.presente; }, 0), ti = tir(flujos);
    return { tasaPeriodo: i * 100, vpn: total, suma: flujos.reduce(function (a, b) { return a + b; }, 0), tirAnual: ti === null ? null : (mensual ? Math.pow(1 + ti, 12) - 1 : ti) * 100, tabla: tabla };
  }
  var API = { calcular: calcular, vpn: vpn, tir: tir };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcVPN = API;

  if (typeof document === 'undefined') { return; }
  function $(id) { return document.getElementById(id); }
  function dec(x, k) { return x.toLocaleString('es-CO', { minimumFractionDigits: k, maximumFractionDigits: k }); }
  function ir() {
    var salida = $('vp-resultado'), aviso = $('vp-error'); aviso.textContent = '';
    try {
      var flujos = [];
      String($('vp-flujos').value || '').split(/\r?\n/).forEach(function (l) {
        l = l.trim(); if (!l) { return; }
        var v = Number(l.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
        if (isNaN(v)) { throw new Error('No se entiende el flujo «' + l + '»: escriba un número por línea.'); }
        flujos.push(v);
      });
      var tasa = Number(String($('vp-tasa').value).replace(',', '.'));
      if (isNaN(tasa)) { throw new Error('Escribe la tasa de descuento, en porcentaje.'); }
      var r = calcular({ flujos: flujos, tasa: tasa, periodicidad: $('vp-per').value });
      var f = C.fila, p = C.pesos;
      var h = '<h3>Resultado estimado</h3><table class="cp-tabla">' + f('Tasa por período', dec(r.tasaPeriodo, 4) + ' %') + f('Suma de los flujos (sin descontar)', p(r.suma)) +
        f('Valor presente neto', p(r.vpn)) + f('Tasa interna de retorno', r.tirAnual === null ? 'No existe (el flujo no cambia de signo)' : dec(r.tirAnual, 2) + ' % anual') +
        f('Lectura', r.vpn > 0 ? 'El flujo vale más que su costo de oportunidad' : r.vpn < 0 ? 'El flujo vale menos que su costo de oportunidad' : 'VPN igual a cero') + '</table>';
      var filas = r.tabla.map(function (x) { return '<tr><td>' + x.t + '</td><td>' + p(x.flujo) + '</td><td>' + dec(x.factor, 6) + '</td><td>' + p(x.presente) + '</td></tr>'; }).join('');
      h += '<p class="cp-nota">El período 0 es el momento inicial y no se descuenta; el período n se descuenta n períodos. Con periodicidad mensual, la tasa que escribió se toma como efectiva anual y se convierte a mensual. La tasa de descuento la elige y justifica quien presenta el cálculo: esta herramienta no la valida.</p>' +
        '<details><summary>Ver período a período (' + r.tabla.length + ')</summary><div style="overflow-x:auto"><table class="cp-tabla"><tr><td><strong>Período</strong></td><td><strong>Flujo</strong></td><td><strong>Factor</strong></td><td><strong>Valor presente</strong></td></tr>' + filas + '</table></div></details>' + C.salvedad +
        '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20valor%20presente%20neto%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = h; salida.hidden = false; salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }
  document.addEventListener('DOMContentLoaded', function () { if ($('vp-calcular')) { $('vp-calcular').addEventListener('click', ir); } });
})(typeof window !== 'undefined' ? window : globalThis);
