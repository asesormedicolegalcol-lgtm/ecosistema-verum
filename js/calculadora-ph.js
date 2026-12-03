/* Mora de cuotas de administración en propiedad horizontal (Ley 675 de 2001, art. 30): cada cuota vencida corre su propia mora desde su vencimiento,
 * a una y media veces el interés bancario corriente certificado (o a una tasa menor aprobada por la asamblea), y los abonos se imputan primero a
 * intereses y luego a capital, empezando por la cuota más antigua (C.C., art. 1653). Referencia; todo se calcula en el navegador. */
(function (raiz) {
  'use strict';
  var C = raiz.CalcComun || require('./calc-comun.js');

  function venc(y, m, dia) { return { y: y, m: m, d: Math.min(dia, C.diasDelMes(y, m)) }; }
  function mesSig(f) { return f.m === 12 ? { y: f.y + 1, m: 1, d: 1 } : { y: f.y, m: f.m + 1, d: 1 }; }

  /* d: {cuota, dia, anio, mes, corte, modo:'legal'|'manual', ea, extras:[{concepto,valor,f}], abonos:[{f,valor}]} ; DM: {ibc} */
  function calcular(d, DM) {
    var ibc = C.serie(DM.ibc), cuotas = [], y = d.anio, m = d.mes;
    for (;;) {
      var v = venc(y, m, d.dia);
      if (C.utc(v) > C.utc(d.corte)) { break; }
      cuotas.push({ concepto: 'Cuota ordinaria ' + String(m).padStart(2, '0') + '/' + y, f: v, valor: d.cuota, cap: d.cuota, causados: 0, pend: 0, cursor: v, pago: null });
      if (m === 12) { y += 1; m = 1; } else { m += 1; }
    }
    if (!cuotas.length) { throw new Error('La fecha de corte es anterior al vencimiento de la primera cuota impaga: no hay nada que liquidar.'); }
    (d.extras || []).forEach(function (e) { if (C.utc(e.f) <= C.utc(d.corte)) { cuotas.push({ concepto: e.concepto || 'Cuota extraordinaria', f: e.f, valor: e.valor, cap: e.valor, causados: 0, pend: 0, cursor: e.f, pago: null }); } });
    cuotas.sort(function (a, b) { return C.utc(a.f) - C.utc(b.f); });

    var puntos = {}, primera = cuotas[0].f, mm = mesSig(primera);
    while (C.utc(mm) < C.utc(d.corte)) { puntos[C.iso(mm)] = mm; mm = mesSig(mm); }
    cuotas.forEach(function (c) { puntos[C.iso(c.f)] = c.f; });
    d.abonos.forEach(function (a) { if (C.utc(a.f) <= C.utc(d.corte)) { puntos[C.iso(a.f)] = a.f; } });
    puntos[C.iso(d.corte)] = d.corte;
    var lista = Object.keys(puntos).map(function (k) { return puntos[k]; }).sort(function (a, b) { return C.utc(a) - C.utc(b); });
    var porFecha = {}; d.abonos.forEach(function (a) { var k = C.iso(a.f); porFecha[k] = (porFecha[k] || 0) + a.valor; });

    var excede = null;
    if (d.modo === 'manual') {
      var k = { y: primera.y, m: primera.m, d: 1 };
      while (C.utc(k) <= C.utc(d.corte)) {
        if (d.ea > C.valorDe(ibc, k.y, k.m) * 1.5 + 1e-9) { excede = String(k.m).padStart(2, '0') + '/' + k.y; break; }
        k = mesSig(k);
      }
    }
    function tasaDiaria(f) { var ea = d.modo === 'manual' ? d.ea : C.valorDe(ibc, f.y, f.m) * 1.5; return C.diaria(ea); }

    var aplicados = 0, noAplicados = 0;
    lista.forEach(function (p) {
      cuotas.forEach(function (c) {
        if (C.utc(c.f) > C.utc(p)) { return; }
        if (c.cap <= 0 && c.pend <= 0) { return; }
        if (C.utc(c.cursor) >= C.utc(p)) { return; }
        var dias = C.diasEntre(c.cursor, p);
        if (dias <= 0) { c.cursor = p; return; }
        var i = c.cap * tasaDiaria(c.cursor) * dias; c.causados += i; c.pend += i; c.cursor = p;
      });
      var monto = porFecha[C.iso(p)]; if (!monto) { return; }
      var resto = monto;
      cuotas.forEach(function (c) {
        if (resto <= 0 || C.utc(c.f) > C.utc(p)) { return; }
        var pi = Math.min(resto, c.pend); c.pend -= pi; resto -= pi;
        var pc = Math.min(resto, c.cap); c.cap -= pc; resto -= pc;
        if (c.cap <= 0.01 && c.pend <= 0.01) { c.cap = 0; c.pend = 0; c.pago = c.pago || p; }
      });
      aplicados += monto - Math.max(resto, 0); noAplicados += Math.max(resto, 0);
    });
    var s = function (k) { return cuotas.reduce(function (a, c) { return a + c[k]; }, 0); };
    return { cuotas: cuotas, capitalOriginal: s('valor'), capital: s('cap'), causados: s('causados'), pendientes: s('pend'), aplicados: aplicados, noAplicados: noAplicados,
             saldo: s('cap') + s('pend'), excede: excede, finFuera: !C.dentro(ibc, d.corte.y, d.corte.m) };
  }

  var API = { calcular: calcular };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcPH = API;

  if (typeof document === 'undefined') { return; }
  function $(id) { return document.getElementById(id); }
  function mostrar() { $('ph-c-ea').hidden = $('ph-modo').value !== 'manual'; }
  function ir() {
    var salida = $('ph-resultado'), aviso = $('ph-error'); aviso.textContent = '';
    try {
      var corte = C.fechaISO($('ph-corte').value), mes = C.fechaISO($('ph-mes').value + '-01'), cuota = C.num('ph-cuota'), dia = Number($('ph-dia').value), modo = $('ph-modo').value, ea = C.num('ph-ea');
      if (!(cuota > 0)) { throw new Error('Escribe el valor de la cuota de administración.'); }
      if (!(dia >= 1 && dia <= 28)) { throw new Error('El día de vencimiento debe estar entre 1 y 28.'); }
      if (!mes || !corte) { throw new Error('Escribe el primer mes impago y la fecha de corte.'); }
      if (mes.y < 2015) { throw new Error('Las tasas certificadas están cargadas desde 2015: el primer mes impago debe ser de 2015 en adelante.'); }
      if (modo === 'manual' && !(ea > 0)) { throw new Error('Escribe la tasa efectiva anual aprobada por la asamblea.'); }
      var abonos = [];
      String($('ph-abonos').value || '').split(/\r?\n/).forEach(function (l) {
        l = l.trim(); if (!l) { return; }
        var p = l.split(/\s+/), f = C.fechaISO(p[0]), v = Number(String(p[1] || '').replace(/\./g, '').replace(',', '.'));
        if (!f || !(v > 0)) { throw new Error('No se entiende el abono «' + l + '»: use «AAAA-MM-DD valor».'); }
        abonos.push({ f: f, valor: v });
      });
      var extras = [], ev = C.num('ph-extra-valor'), ef = C.fechaISO($('ph-extra-fecha').value);
      if (ev > 0 && ef) { extras.push({ concepto: 'Cuota extraordinaria', valor: ev, f: ef }); } else if ((ev > 0) !== !!ef) { throw new Error('Para la cuota extraordinaria escriba su valor y su fecha de vencimiento.'); }
      var r = calcular({ cuota: cuota, dia: dia, anio: mes.y, mes: mes.m, corte: corte, modo: modo, ea: ea, extras: extras, abonos: abonos }, raiz.DATOS_MESADAS);
      var f = C.fila, p = C.pesos;
      var h = '<h3>Resultado estimado</h3><table class="cp-tabla">' + f('Cuotas liquidadas', r.cuotas.length) + f('Capital original adeudado', p(r.capitalOriginal)) +
        f('Intereses de mora causados', p(r.causados)) + (r.aplicados ? f('Abonos aplicados', p(r.aplicados)) : '') + f('Capital pendiente', p(r.capital)) + f('Intereses pendientes', p(r.pendientes)) + f('Saldo total a la fecha de corte', p(r.saldo)) + '</table>';
      var notas = ['Cada cuota corre su mora desde su propio vencimiento. ' + (modo === 'legal' ? 'Se aplicó el máximo legal: una y media veces el interés bancario corriente certificado, mes a mes (Ley 675 de 2001, art. 30).' : 'Se aplicó la tasa que usted indicó, constante; la asamblea puede fijar una tasa inferior al máximo legal.') + ' Los abonos se imputan primero a intereses y luego a capital, empezando por la cuota más antigua (C.C., art. 1653).',
        'Solo se calcula el interés de mora de la ley; no se suman sanciones adicionales del reglamento, porque sería una doble sanción por el mismo incumplimiento (punto discutido): verifique su caso.'];
      if (r.excede) { notas.push('La tasa indicada supera el máximo legal (1,5 veces el interés bancario corriente) en ' + r.excede + ': el interés de mora no puede exceder ese tope.'); }
      if (r.finFuera) { notas.push('La fecha de corte es posterior a la última tasa certificada cargada: se usó la última disponible.'); }
      var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
      var filas = r.cuotas.map(function (c) { return '<tr><td>' + C.esc(c.concepto) + '</td><td>' + c.f.d + ' ' + MES[c.f.m - 1] + ' ' + c.f.y + '</td><td>' + p(c.valor) + '</td><td>' + p(c.causados) + '</td><td>' + p(c.cap + c.pend) + '</td></tr>'; }).join('');
      h += notas.map(function (x) { return '<p class="cp-nota">' + C.esc(x) + '</p>'; }).join('') +
        '<details><summary>Ver cuota por cuota (' + r.cuotas.length + ')</summary><div style="overflow-x:auto"><table class="cp-tabla"><tr><td><strong>Cuota</strong></td><td><strong>Vencimiento</strong></td><td><strong>Valor</strong></td><td><strong>Intereses causados</strong></td><td><strong>Saldo</strong></td></tr>' + filas + '</table></div></details>' + C.salvedad +
        '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20propiedad%20horizontal%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = h; salida.hidden = false; salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('ph-calcular')) { return; }
    var h = new Date(); $('ph-corte').value = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
    $('ph-modo').addEventListener('change', mostrar); $('ph-calcular').addEventListener('click', ir); mostrar();
  });
})(typeof window !== 'undefined' ? window : globalThis);
