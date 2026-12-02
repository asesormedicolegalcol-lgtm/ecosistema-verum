/* Calculadora de liquidación laboral (Colombia): cesantías, intereses, prima, vacaciones, indemnización por despido (art. 64 CST)
 * y sanción moratoria (art. 65 CST). Referencia: no verifica la causa de terminación, salarios variables, pagos previos
 * ni el régimen aplicable. Todo se calcula en el navegador. Datos: datos-laboral.js y datos-mesadas.js. */
(function (raiz) {
  'use strict';
  var C = raiz.CalcComun || require('./calc-comun.js');

  function ultimoDiaFeb(f) { return f.m === 2 && f.d === C.diasDelMes(f.y, 2); }
  /* Días 30/360 con ambos extremos incluidos (1 ene a 31 dic = 360); el último día de febrero cuenta como 30. */
  function dias360(a, b) {
    var d1 = Math.min(a.d, 30), d2 = ultimoDiaFeb(b) ? 30 : Math.min(b.d, 30);
    return (b.y - a.y) * 360 + (b.m - a.m) * 30 + (d2 - d1) + 1;
  }
  function dias360Entre(a, b) { return dias360(a, b) - 1; }
  function diasSemestre(ingreso, fin) {
    var ini = { y: fin.y, m: fin.m <= 6 ? 1 : 7, d: 1 };
    return dias360(C.mayor(ingreso, ini), fin);
  }
  /* Intereses legales de cesantías: 12 % anual proporcional sobre la cesantía de cada año (liquidación el 31 de diciembre). */
  function interesesCesantias(base, ini, fin) {
    var total = 0, cur = ini;
    while (C.utc(cur) <= C.utc(fin)) {
      var finTramo = C.menor({ y: cur.y, m: 12, d: 31 }, fin);
      var dias = dias360(cur, finTramo);
      total += (base * dias / 360) * 0.12 * dias / 360;
      cur = { y: cur.y + 1, m: 1, d: 1 };
    }
    return total;
  }
  /* Art. 64 CST, contrato indefinido: menos de 10 SMMLV: 30 días el primer año y 20 por cada año siguiente (y proporcional);
   * 10 SMMLV o más: 20 días y 15 por cada año siguiente. */
  function indemnizacionIndefinido(salario, dias, smmlv) {
    var anios = Math.floor(dias / 360), fraccion = (dias % 360) / 360, diaria = salario / 30;
    var menor10 = salario < 10 * smmlv, base = menor10 ? 30 : 20, adic = menor10 ? 20 : 15;
    var d = anios < 1 ? base : base + adic * ((anios - 1) + fraccion);
    return { dias: d, valor: d * diaria };
  }
  /* Sanción moratoria del art. 65 CST (Ley 789 de 2002, art. 29; C-781 de 2003). */
  function sancionMoratoria(salarioDiario, terminacion, corte, valorAdeudado, smmlv, DATOS) {
    var devengaMas = salarioDiario * 30 > smmlv, limite = C.sumarMeses(terminacion, 24);
    var t1, t2 = 0, d2 = 0, tope = false;
    if (!devengaMas) {
      t1 = salarioDiario * C.diasEntre(terminacion, corte);
    } else {
      t1 = salarioDiario * C.diasEntre(terminacion, C.menor(corte, limite));
      tope = C.utc(corte) > C.utc(limite);
      if (tope) {
        var ibc = C.serie(DATOS.ibc), cur = limite, ult = 0;
        while (C.utc(cur) < C.utc(corte)) {
          var sig = cur.m === 12 ? { y: cur.y + 1, m: 1, d: 1 } : { y: cur.y, m: cur.m + 1, d: 1 };
          var fin = C.menor(sig, corte), dias = C.diasEntre(cur, fin);
          t2 += valorAdeudado * C.diaria(C.valorDe(ibc, cur.y, cur.m) * 1.5) * dias; d2 += dias;
          cur = sig; ult = dias;
        }
      }
    }
    return { devengaMas: devengaMas, tope: tope, tramo1: t1, tramo2: t2, dias2: d2, total: t1 + t2, limite: limite };
  }

  function calcular(d, DL, DM) {
    var ing = d.ingreso, ret = d.retiro;
    if (C.utc(ret) <= C.utc(ing)) { throw new Error('La fecha de retiro debe ser posterior a la de ingreso.'); }
    if (!(d.salario > 0)) { throw new Error('Escribe el salario mensual.'); }
    var smmlv = DL.smmlv[ret.y] || DL.smmlv[Math.max.apply(null, Object.keys(DL.smmlv).map(Number))];
    var auxAnio = DL.aux[ret.y] || DL.aux[Math.max.apply(null, Object.keys(DL.aux).map(Number))];
    var aux = d.salario <= 2 * smmlv ? auxAnio : 0, base = d.salario + aux;
    var iniCes = d.ultimoPagoCesantias || ing, iniVac = d.ultimoDisfruteVacaciones || ing;
    var diasLab = dias360(ing, ret), diasCes = dias360(iniCes, ret), diasVac = dias360(iniVac, ret), diasSem = diasSemestre(ing, ret);
    var prima = base * diasSem / 360, ces = base * diasCes / 360, intCes = interesesCesantias(base, iniCes, ret), vac = d.salario * diasVac / 720;
    var indem = 0, indemDias = 0, indemNota = '';
    if (d.despidoSinJustaCausa) {
      if (d.tipo === 'fijo') {
        if (!d.finPactado) { throw new Error('Para un contrato a término fijo con despido sin justa causa escribe la fecha de vencimiento pactada.'); }
        indemDias = C.utc(d.finPactado) > C.utc(ret) ? dias360Entre(ret, d.finPactado) : 0;
        indem = indemDias * d.salario / 30;
        indemNota = 'Término fijo: salarios del tiempo que faltaba para el vencimiento (art. 64 CST).';
      } else {
        var r = indemnizacionIndefinido(d.salario, diasLab, smmlv); indem = r.valor; indemDias = r.dias;
        indemNota = 'Término indefinido: ' + (d.salario < 10 * smmlv ? 'menos de 10 SMMLV (30 días el primer año y 20 por año adicional).' : '10 SMMLV o más (20 días el primer año y 15 por año adicional).');
      }
    }
    var prestaciones = prima + ces + intCes + vac, total = prestaciones + indem;
    var sancion = null;
    if (d.corteMora && C.utc(d.corteMora) > C.utc(ret)) {
      sancion = sancionMoratoria(d.salario / 30, ret, d.corteMora, Math.max(prestaciones, d.salario / 30), smmlv, DM);
    }
    return { smmlv: smmlv, aux: aux, base: base, diasLab: diasLab, diasCes: diasCes, diasVac: diasVac, diasSem: diasSem,
             prima: prima, cesantias: ces, interesesCesantias: intCes, vacaciones: vac, indemnizacion: indem, indemnizacionDias: indemDias,
             indemnizacionNota: indemNota, prestaciones: prestaciones, total: total, sancion: sancion };
  }

  var API = { dias360: dias360, dias360Entre: dias360Entre, diasSemestre: diasSemestre, interesesCesantias: interesesCesantias,
              indemnizacionIndefinido: indemnizacionIndefinido, sancionMoratoria: sancionMoratoria, calcular: calcular };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcLaboral = API;

  /* ------------------------------------------------------------ interfaz */
  if (typeof document === 'undefined') { return; }
  function $(id) { return document.getElementById(id); }
  function mostrar() {
    $('cl-c-fin').hidden = $('cl-tipo').value !== 'fijo' || $('cl-despido').value !== 'si';
    $('cl-c-mora').hidden = $('cl-sancion').value !== 'si';
  }
  function ir() {
    var salida = $('cl-resultado'), aviso = $('cl-error'); aviso.textContent = '';
    try {
      var ing = C.fechaISO($('cl-ing').value), ret = C.fechaISO($('cl-ret').value);
      if (!ing || !ret) { throw new Error('Escribe las fechas de ingreso y de retiro.'); }
      var d = { salario: C.num('cl-sal'), ingreso: ing, retiro: ret, tipo: $('cl-tipo').value, despidoSinJustaCausa: $('cl-despido').value === 'si',
                finPactado: C.fechaISO($('cl-fin').value), ultimoPagoCesantias: C.fechaISO($('cl-ces').value),
                ultimoDisfruteVacaciones: C.fechaISO($('cl-vac').value), corteMora: $('cl-sancion').value === 'si' ? C.fechaISO($('cl-mora').value) : null };
      if ($('cl-sancion').value === 'si' && !d.corteMora) { throw new Error('Escribe la fecha de pago o de corte para la sanción moratoria.'); }
      var r = calcular(d, raiz.DATOS_LABORAL, raiz.DATOS_MESADAS);
      var f = C.fila, p = C.pesos, h = '<h3>Resultado estimado</h3><table class="cp-tabla">' +
        f('Salario mínimo del año de retiro / auxilio aplicado', p(r.smmlv) + ' / ' + p(r.aux)) +
        f('Días trabajados (30/360)', String(r.diasLab)) +
        f('Cesantías (' + r.diasCes + ' días)', p(r.cesantias)) + f('Intereses a las cesantías (12 % anual)', p(r.interesesCesantias)) +
        f('Prima de servicios (semestre en curso, ' + r.diasSem + ' días)', p(r.prima)) + f('Vacaciones (' + r.diasVac + ' días)', p(r.vacaciones));
      if (d.despidoSinJustaCausa) { h += f('Indemnización por despido sin justa causa (' + Math.round(r.indemnizacionDias * 100) / 100 + ' días)', p(r.indemnizacion)); }
      h += f('Total de la liquidación', p(r.total));
      if (r.sancion) {
        h += f('Sanción moratoria, art. 65 CST' + (r.sancion.devengaMas ? ' (más de 1 SMMLV: 24 meses y luego intereses)' : ' (hasta 1 SMMLV: sin tope)'), p(r.sancion.total));
      }
      h += '</table>';
      var notas = [];
      if (r.indemnizacionNota) { notas.push(r.indemnizacionNota); }
      if (!d.ultimoPagoCesantias && r.diasLab > 360) { notas.push('Se asumió que las cesantías nunca se han pagado ni consignado desde el ingreso. Si ya se consignaron cada año, escribe la fecha del último pago.'); }
      if (!d.ultimoDisfruteVacaciones && r.diasLab > 360) { notas.push('Se asumió que nunca se han disfrutado ni compensado vacaciones. Si ya se tomaron, escribe la fecha del último disfrute.'); }
      notas.push('La prima solo se liquida por el semestre en curso: los anteriores se asumen pagados en junio y diciembre. No incluye salarios pendientes, horas extra ni dotación.');
      h += notas.map(function (n) { return '<p class="cp-nota">' + C.esc(n) + '</p>'; }).join('') + C.salvedad +
        '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20liquidaci%C3%B3n%20laboral%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = h; salida.hidden = false; salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (!$('cl-calcular')) { return; }
    ['cl-tipo', 'cl-despido', 'cl-sancion'].forEach(function (id) { $(id).addEventListener('change', mostrar); });
    $('cl-calcular').addEventListener('click', ir); mostrar();
  });
})(typeof window !== 'undefined' ? window : globalThis);
