/* Calculadora de intereses moratorios o remuneratorios (Colombia): tasa certificada mes a mes (interés bancario corriente x 1 o x 1,5)
 * o tasa pactada, interés simple sobre el capital pendiente y abonos imputados primero a intereses y luego a capital (C.C. art. 1653).
 * Referencia: verifique la tasa aplicable (pactada o legal), los límites de usura y si procede capitalizar. Todo se calcula en el navegador. */
(function (raiz) {
  'use strict';
  var C = raiz.CalcComun || require('./calc-comun.js');

  /* modo: 'moratorio' (1,5 x IBC), 'corriente' (1 x IBC) o 'manual' (EA constante). */
  function calcular(d, DM) {
    var ibc = C.serie(DM.ibc), mult = d.modo === 'moratorio' ? 1.5 : 1;
    var puntos = [], cur = d.inicio;
    var m = d.inicio.m === 12 ? { y: d.inicio.y + 1, m: 1, d: 1 } : { y: d.inicio.y, m: d.inicio.m + 1, d: 1 };
    while (C.utc(m) < C.utc(d.fin)) { puntos.push(m); m = m.m === 12 ? { y: m.y + 1, m: 1, d: 1 } : { y: m.y, m: m.m + 1, d: 1 }; }
    d.abonos.forEach(function (a) { if (C.utc(a.f) >= C.utc(d.inicio) && C.utc(a.f) <= C.utc(d.fin)) { puntos.push(a.f); } });
    puntos.push(d.fin);
    puntos.sort(function (x, y) { return C.utc(x) - C.utc(y); });
    var abonosPorFecha = {};
    d.abonos.forEach(function (a) { var k = C.iso(a.f); abonosPorFecha[k] = (abonosPorFecha[k] || 0) + a.valor; });
    var capital = d.capital, pendiente = 0, causados = 0, pagado = 0, aInteres = 0, aCapital = 0, meses = {}, excedeUsura = [];
    puntos.forEach(function (p) {
      var dias = C.diasEntre(cur, p);
      if (dias > 0 && capital > 0) {
        var ea = d.modo === 'manual' ? d.ea : C.valorDe(ibc, cur.y, cur.m) * mult;
        if (d.modo === 'manual' && ea > C.valorDe(ibc, cur.y, cur.m) * 1.5 + 1e-9) { var et = String(cur.m).padStart(2, '0') + '/' + cur.y; if (excedeUsura.indexOf(et) < 0) { excedeUsura.push(et); } }
        var i = capital * C.diaria(ea) * dias;
        causados += i; pendiente += i;
        var k = cur.y * 100 + cur.m; meses[k] = (meses[k] || 0) + i;
      }
      var ab = abonosPorFecha[C.iso(p)];
      if (ab && !abonosPorFecha['_' + C.iso(p)]) {
        abonosPorFecha['_' + C.iso(p)] = 1;
        var aI = Math.min(ab, pendiente), aC = Math.min(ab - aI, capital);
        pendiente -= aI; capital -= aC; pagado += aI + aC; aInteres += aI; aCapital += aC;
      }
      cur = p;
    });
    var detalle = Object.keys(meses).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return { anio: Math.floor(k / 100), mes: k % 100, interes: meses[k] }; });
    return { capital: capital, pendiente: pendiente, causados: causados, pagado: pagado, aInteres: aInteres, aCapital: aCapital, total: capital + pendiente,
             dias: C.diasEntre(d.inicio, d.fin), detalle: detalle, excedeUsura: excedeUsura, finFuera: !C.dentro(ibc, d.fin.y, d.fin.m) };
  }

  var API = { calcular: calcular };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcIntereses = API;

  /* ------------------------------------------------------------ interfaz */
  if (typeof document === 'undefined') { return; }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function $(id) { return document.getElementById(id); }
  function mostrar() { $('ci-c-ea').hidden = $('ci-modo').value !== 'manual'; }
  function ir() {
    var salida = $('ci-resultado'), aviso = $('ci-error'); aviso.textContent = '';
    try {
      var ini = C.fechaISO($('ci-ini').value), fin = C.fechaISO($('ci-fin').value), cap = C.num('ci-cap'), modo = $('ci-modo').value, ea = C.num('ci-ea');
      if (!(cap > 0)) { throw new Error('Escribe el capital.'); }
      if (!ini || !fin) { throw new Error('Escribe la fecha desde la que corren los intereses y la fecha de corte.'); }
      if (C.utc(fin) <= C.utc(ini)) { throw new Error('La fecha de corte debe ser posterior a la de inicio.'); }
      if (ini.y < 2015) { throw new Error('Las tasas certificadas están cargadas desde 2015: la fecha de inicio debe ser de 2015 en adelante.'); }
      if (modo === 'manual' && !(ea > 0)) { throw new Error('Escribe la tasa efectiva anual pactada.'); }
      var abonos = [];
      String($('ci-abonos').value || '').split(/\r?\n/).forEach(function (l) {
        l = l.trim(); if (!l) { return; }
        var p = l.split(/\s+/), f = C.fechaISO(p[0]), v = Number(String(p[1] || '').replace(/\./g, '').replace(',', '.'));
        if (!f || !(v > 0)) { throw new Error('No se entiende el abono «' + l + '»: use «AAAA-MM-DD valor».'); }
        if (C.utc(f) < C.utc(ini) || C.utc(f) > C.utc(fin)) { throw new Error('El abono del ' + p[0] + ' debe estar entre la fecha de inicio y la de corte.'); }
        abonos.push({ f: f, valor: v });
      });
      var r = calcular({ capital: cap, inicio: ini, fin: fin, modo: modo, ea: ea, abonos: abonos }, raiz.DATOS_MESADAS);
      var f = C.fila, p = C.pesos;
      var h = '<h3>Resultado estimado</h3><table class="cp-tabla">' + f('Días liquidados', String(r.dias)) + f('Capital inicial', p(cap)) +
        f('Intereses causados', p(r.causados)) + (abonos.length ? f('Abonos aplicados (a intereses / a capital)', p(r.aInteres) + ' / ' + p(r.aCapital)) : '') +
        f('Saldo de capital', p(r.capital)) + f('Intereses pendientes', p(r.pendiente)) + f('Total adeudado al ' + C.iso(fin), p(r.total)) + '</table>';
      var notas = ['Tasa: ' + (modo === 'moratorio' ? 'interés bancario corriente certificado cada mes por la Superfinanciera x 1,5 (tasa máxima de mora)' : modo === 'corriente' ? 'interés bancario corriente certificado cada mes' : 'tasa efectiva anual pactada ' + C.pct(ea) + ' constante') +
                   '. Interés simple (no se capitalizan intereses) sobre el capital pendiente, con año de 365 días.'];
      if (abonos.length) { notas.push('Cada abono se imputa primero a los intereses pendientes y el resto a capital, salvo consentimiento expreso del acreedor (C.C., art. 1653).'); }
      if (r.excedeUsura.length) { notas.push('La tasa pactada supera 1,5 veces el interés bancario corriente (tasa de usura) en ' + r.excedeUsura.slice(0, 6).join(', ') + (r.excedeUsura.length > 6 ? ' y otros meses' : '') + ': esos intereses no podrían cobrarse por encima del límite legal.'); }
      if (r.finFuera) { notas.push('La fecha de corte es posterior a la última tasa cargada: se usó la última tasa disponible.'); }
      var filasHtml = r.detalle.map(function (x) { return '<tr><td>' + x.anio + '</td><td>' + MESES[x.mes - 1] + '</td><td>' + p(x.interes) + '</td></tr>'; }).join('');
      h += notas.map(function (n) { return '<p class="cp-nota">' + C.esc(n) + '</p>'; }).join('') +
        '<details><summary>Ver intereses mes a mes</summary><table class="cp-tabla"><tr><td><strong>Año</strong></td><td><strong>Mes</strong></td><td><strong>Intereses causados</strong></td></tr>' + filasHtml + '</table></details>' +
        C.salvedad + '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20intereses%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = h; salida.hidden = false; salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('ci-calcular')) { return; }
    var h = new Date(); $('ci-fin').value = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
    $('ci-modo').addEventListener('change', mostrar); $('ci-calcular').addEventListener('click', ir); mostrar();
  });
})(typeof window !== 'undefined' ? window : globalThis);
