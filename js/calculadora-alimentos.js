/* Calculadora de alimentos atrasados (cuota alimentaria): incremento anual por salario mínimo o por IPC, indexación de cada cuota,
 * mesadas adicionales opcionales, mora opcional y abonos imputados primero a intereses y luego a capital (C.C. art. 1653).
 * Referencia: lo que se debe lo fija la sentencia, la conciliación o el acuerdo. Todo se calcula en el navegador. */
(function (raiz) {
  'use strict';
  var C = raiz.CalcComun || require('./calc-comun.js');
  var MORA_MENSUAL = 0.005;                      /* 6 % anual (interés legal civil), 0,5 % mensual */

  /* Incremento de la cuota al comenzar el año `anio`: por salario mínimo (variación del año), o por IPC de diciembre a diciembre
   * del año INMEDIATAMENTE ANTERIOR (el IPC del propio año aún no existe en enero). */
  function incremento(anio, usarSmmlv, DL, ipc) {
    if (usarSmmlv) {
      var a = DL.smmlv[anio], b = DL.smmlv[anio - 1];
      if (!a || !b) { throw new Error('No hay salario mínimo cargado para ' + (a ? anio - 1 : anio) + ' (la herramienta tiene datos de 2018 a 2026).'); }
      return (a - b) / b * 100;
    }
    var previo = C.valorDe(ipc, anio - 2, 12), anterior = C.valorDe(ipc, anio - 1, 12);
    return (anterior - previo) / previo * 100;
  }

  function calcular(d, DL, DM) {
    var ipc = C.serie(DM.ipc);
    var ipcHoy = C.valorDe(ipc, d.corte.y, d.corte.m);
    var corteK = d.corte.y * 100 + d.corte.m;
    var y = d.inicio.y, m = d.inicio.m, anioRef = y, cuota = d.cuota;
    var capital = 0, intereses = 0, pagado = 0, filas = [];
    var abonos = d.abonos || [];
    while (true) {
      var cursor = Date.UTC(y, m - 1, 1);
      if (cursor >= C.utc(d.corte)) { break; }
      if (y > anioRef) { cuota += cuota * incremento(y, d.usarSmmlv, DL, ipc) / 100; anioRef = y; }
      var idx = cuota * ipcHoy / C.valorDe(ipc, y, m);
      var extra = d.extras && (m === 6 || m === 12) ? idx : 0;
      capital += idx + extra;
      if (d.mora) { intereses += capital * MORA_MENSUAL; }
      abonos.forEach(function (a) {
        if (a.f.y !== y || a.f.m !== m) { return; }
        pagado += a.valor;
        if (a.valor <= intereses) { intereses -= a.valor; } else { capital = Math.max(capital - (a.valor - intereses), 0); intereses = 0; }
      });
      filas.push({ anio: y, mes: m, cuota: cuota, indexada: idx + extra, capital: capital, intereses: d.mora ? intereses : 0 });
      if (m === 12) { y += 1; m = 1; } else { m += 1; }
      if (y * 100 + m > corteK + 1200) { break; }
    }
    return { capital: capital, intereses: intereses, pagado: pagado, total: capital + intereses, ipcHoy: ipcHoy, filas: filas,
             liqFuera: !C.dentro(ipc, d.corte.y, d.corte.m), cuotaFinal: cuota };
  }

  var API = { incremento: incremento, calcular: calcular };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcAlimentos = API;

  /* ------------------------------------------------------------ interfaz */
  if (typeof document === 'undefined') { return; }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function $(id) { return document.getElementById(id); }
  function ir() {
    var salida = $('ca-resultado'), aviso = $('ca-error'); aviso.textContent = '';
    try {
      var inicio = C.fechaISO($('ca-ini').value), corte = C.fechaISO($('ca-corte').value);
      if (!inicio || !corte) { throw new Error('Escribe la fecha de inicio y la fecha de corte.'); }
      if (C.utc(corte) <= C.utc(inicio)) { throw new Error('La fecha de corte debe ser posterior a la de inicio.'); }
      if (inicio.y < 2018) { throw new Error('La herramienta tiene datos desde 2018: la fecha de inicio debe ser de 2018 en adelante.'); }
      var cuota = C.num('ca-cuota');
      if (!(cuota > 0)) { throw new Error('Escribe el valor de la cuota mensual.'); }
      var abonos = [];
      String($('ca-abonos').value || '').split(/\r?\n/).forEach(function (l) {
        l = l.trim(); if (!l) { return; }
        var p = l.split(/\s+/), f = C.fechaISO(p[0]), v = Number(String(p[1] || '').replace(/\./g, '').replace(',', '.'));
        if (!f || !(v > 0)) { throw new Error('No se entiende el abono «' + l + '»: use «AAAA-MM-DD valor».'); }
        abonos.push({ f: f, valor: v });
      });
      var d = { cuota: cuota, inicio: inicio, corte: corte, usarSmmlv: $('ca-inc').value === 'smmlv', extras: $('ca-extras').value === 'si',
                mora: $('ca-mora').value === 'si', abonos: abonos };
      var r = calcular(d, raiz.DATOS_LABORAL, raiz.DATOS_MESADAS);
      var f = C.fila, p = C.pesos;
      var h = '<h3>Resultado estimado</h3><table class="cp-tabla">' + f('Cuota vigente al corte', p(r.cuotaFinal)) +
        f('Cuotas liquidadas', r.filas.length + ' meses') + f('Capital adeudado e indexado (IPC ' + String(r.ipcHoy).replace('.', ',') + ')', p(r.capital)) +
        (d.mora ? f('Intereses de mora (0,5 % mensual)', p(r.intereses)) : '') + (r.pagado ? f('Abonos aplicados', p(r.pagado)) : '') +
        f('Total adeudado', p(r.total)) + '</table>';
      var notas = [];
      if (r.liqFuera) { notas.push('La fecha de corte es posterior al último IPC cargado: se usó el último índice disponible.'); }
      notas.push('Cada cuota se indexa por IPC desde su mes hasta el corte. La cuota sube cada año según ' + (d.usarSmmlv ? 'la variación del salario mínimo' : 'el IPC del año anterior') + '; verifique que así lo dispone su sentencia o acuerdo.');
      if (d.mora) { notas.push('Con mora activada, los intereses se causan sobre el capital ya indexado: verifique si en su caso procede acumular indexación e intereses. Los abonos se imputan primero a intereses y luego a capital (C.C., art. 1653).'); }
      var filasHtml = r.filas.map(function (x) { return '<tr><td>' + x.anio + '</td><td>' + MESES[x.mes - 1] + '</td><td>' + p(x.cuota) + '</td><td>' + p(x.indexada) + '</td><td>' + p(x.capital) + '</td></tr>'; }).join('');
      h += notas.map(function (n) { return '<p class="cp-nota">' + C.esc(n) + '</p>'; }).join('') +
        '<details><summary>Ver mes a mes (' + r.filas.length + ' meses)</summary><div style="overflow-x:auto"><table class="cp-tabla"><tr><td><strong>Año</strong></td><td><strong>Mes</strong></td><td><strong>Cuota</strong></td><td><strong>Cuota indexada</strong></td><td><strong>Capital acumulado</strong></td></tr>' + filasHtml + '</table></div></details>' +
        C.salvedad + '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20alimentos%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = h; salida.hidden = false; salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('ca-calcular')) { return; }
    var h = new Date(); $('ca-corte').value = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
    $('ca-calcular').addEventListener('click', ir);
  });
})(typeof window !== 'undefined' ? window : globalThis);
