/* Calculadora de pensión (Colombia): vejez en Prima Media, invalidez de origen común y sobrevivientes.
 * Todo se calcula en el navegador: ningún dato sale del equipo de quien la usa.
 * Fórmulas: Ley 100 de 1993, arts. 34 (vejez), 40 (invalidez) y 48 (sobrevivientes), con la Ley 797 de 2003.
 * Es orientativa: no verifica requisitos de derecho (edad, semanas mínimas, calidad de beneficiario, transición, RAIS). */
(function (raiz) {
  'use strict';

  /* Salario mínimo legal mensual vigente por año (Colombia). 2026: Decreto 159 de 2026. 2027: acuerdo de concertación del 15-dic-2026 (decreto pendiente de verificar). */
  var SMMLV = { 2018: 781242, 2019: 828116, 2020: 877803, 2021: 908526, 2022: 1000000,
                2023: 1160000, 2024: 1300000, 2025: 1423500, 2026: 1750905, 2027: 1927746 };

  var SEMANAS_VEJEZ = 1300;

  /* Semanas mínimas de vejez en Prima Media. Hombres: 1.300. Mujeres: sentencia C-197 de 2023 (efectos diferidos al 31-dic-2025): si el
   * Congreso no adoptó otro régimen, 1.250 en 2026 y 25 menos cada año hasta 1.000 en 2036. No se verificó si el Congreso expidió otro
   * régimen antes de 2026: verifique la norma vigente. */
  function semanasMinimas(sexo, anio) {
    if (sexo !== 'mujer' || anio <= 2025) { return SEMANAS_VEJEZ; }
    if (anio === 2026) { return 1250; }
    return Math.max(1000, 1250 - 25 * (anio - 2026));
  }

  function redondear(n) { return Math.round(n * 100) / 100; }

  /* Pensión de vejez, Régimen de Prima Media: r = 65,50 − 0,50 s (s = IBL / SMMLV), entre 55 % y 80 %;
   * +1,5 puntos por cada 50 semanas adicionales a las mínimas, con un máximo entre 80 % y 70,5 % según el ingreso
   * (art. 34 Ley 100 con Ley 797 art. 10). Nunca inferior a 1 SMMLV si cumple las semanas. */
  function vejez(ibl, semanas, smmlv, sexo, anio) {
    var minimas = semanasMinimas(sexo || 'hombre', anio || 2026);
    var s = ibl / smmlv;
    var base = Math.max(55, Math.min(80, 65.5 - 0.5 * s));
    var cumple = semanas >= minimas;
    var adicionales = Math.max(semanas - minimas, 0);
    var tramos = Math.floor(adicionales / 50);
    var incremento = tramos * 1.5;
    var tope = Math.min(80, Math.max(70.5, 65.5 - 0.5 * s + 15));
    var tasa = Math.min(tope, base + incremento);
    var mesada = ibl * tasa / 100;
    var piso = false;
    if (cumple && mesada < smmlv) { mesada = smmlv; piso = true; }
    return { tipo: 'vejez', s: s, base: base, cumple: cumple, faltantes: Math.max(minimas - semanas, 0), minimas: minimas,
             tramos: tramos, incremento: incremento, tope: tope, tasa: tasa, mesada: mesada, piso: piso };
  }

  /* Pensión de invalidez de origen común (art. 40): PCL entre 50 % y 66 %: 45 % + 1,5 % por cada 50 semanas después de
   * las primeras 500; PCL de 66 % o más: 54 % + 2 % por cada 50 semanas después de las primeras 800; tope 75 %. */
  function invalidez(ibl, pcl, semanas, smmlv) {
    if (pcl < 50) { throw new Error('La pensión de invalidez exige una pérdida de capacidad laboral de al menos 50 %.'); }
    var literal = pcl < 66 ? 'a' : 'b';
    var base = literal === 'a' ? 45 : 54;
    var adicional = literal === 'a' ? 1.5 : 2;
    var umbral = literal === 'a' ? 500 : 800;
    var bloques = Math.max(0, Math.floor((semanas - umbral) / 50));
    var crudo = base + adicional * bloques;
    var tasa = Math.min(crudo, 75);
    var mesada = ibl * tasa / 100;
    var piso = false;
    if (mesada < smmlv) { mesada = smmlv; piso = true; }
    return { tipo: 'invalidez', literal: literal, base: base, adicional: adicional, umbral: umbral, bloques: bloques,
             tasa: tasa, topado: crudo > 75, mesada: mesada, piso: piso };
  }

  /* Pensión de sobrevivientes (art. 48): por muerte del pensionado, 100 % de la pensión que tenía; por muerte del afiliado,
   * 45 % + 2 % por cada 50 semanas después de las primeras 500, tope 75 %. Reparto entre cónyuge y compañero(a) en proporción
   * al tiempo de convivencia (art. 47). */
  function sobrevivientes(causante, ibl, pensionCausante, semanas, smmlv, convivencias) {
    var total, tasa, regla;
    if (causante === 'pensionado') {
      total = pensionCausante; tasa = 100; regla = 'Murió una persona pensionada: 100 % de la pensión que disfrutaba.';
    } else {
      var bloques = Math.max(0, Math.floor((semanas - 500) / 50));
      tasa = Math.min(45 + 2 * bloques, 75);
      total = ibl * tasa / 100;
      regla = 'Murió una persona afiliada: 45 % del IBL + 2 % por cada 50 semanas después de las primeras 500 (tope 75 %).';
    }
    var piso = false;
    if (total < smmlv) { total = smmlv; piso = true; }
    var reparto = [];
    var suma = 0, i;
    for (i = 0; i < convivencias.length; i++) { suma += convivencias[i]; }
    if (convivencias.length > 1 && suma > 0) {
      for (i = 0; i < convivencias.length; i++) {
        reparto.push({ anios: convivencias[i], parte: convivencias[i] / suma, mesada: total * convivencias[i] / suma });
      }
    }
    return { tipo: 'sobrevivientes', tasa: tasa, regla: regla, mesada: total, piso: piso, reparto: reparto };
  }

  var API = { SMMLV: SMMLV, semanasMinimas: semanasMinimas, vejez: vejez, invalidez: invalidez, sobrevivientes: sobrevivientes, redondear: redondear };

  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcPension = API;

  /* ---------------------------------------------------------------- interfaz */
  if (typeof document === 'undefined') { return; }

  /* Solo demostrativa: sin copiar, arrastrar ni imprimir desde el sitio (la impresión también se anula con CSS). */
  if (typeof document !== 'undefined') {
    ['contextmenu', 'copy', 'cut', 'dragstart'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (e.target && e.target.closest && e.target.closest('.generador-vista, .muestra-pdf')) { e.preventDefault(); }
      });
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'p') { e.preventDefault(); }
    });
  }

  var pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  function $(id) { return document.getElementById(id); }
  function p(id) { return Number(String($(id).value).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fila(a, b) { return '<tr><td>' + esc(a) + '</td><td><strong>' + esc(b) + '</strong></td></tr>'; }
  function pct(n) { return String(redondear(n)).replace('.', ',') + ' %'; }

  function mostrarCampos() {
    var tipo = $('cp-tipo').value;
    var visibles = {
      'cp-c-ibl': tipo !== 'sobre-pensionado', 'cp-c-sexo': tipo === 'vejez', 'cp-c-semanas': tipo !== 'sobre-pensionado',
      'cp-c-pcl': tipo === 'invalidez', 'cp-c-pension': tipo === 'sobre-pensionado',
      'cp-c-conv': tipo.indexOf('sobre') === 0, 'cp-c-conv2': tipo.indexOf('sobre') === 0
    };
    Object.keys(visibles).forEach(function (id) { $(id).hidden = !visibles[id]; });
    $('cp-c-semanas').hidden = (tipo === 'sobre-pensionado');
  }

  function ajustarSmmlv() {
    var anio = $('cp-anio').value;
    if (SMMLV[anio]) { $('cp-smmlv').value = SMMLV[anio].toLocaleString('es-CO'); }
  }

  function calcular() {
    var salida = $('cp-resultado');
    var aviso = $('cp-error');
    aviso.textContent = '';
    try {
      var tipo = $('cp-tipo').value;
      var smmlv = p('cp-smmlv');
      if (!(smmlv > 0)) { throw new Error('Escribe el salario mínimo del año de referencia.'); }
      var r, filas = [], notas = [];
      if (tipo === 'vejez') {
        var ibl = p('cp-ibl'), sem = p('cp-semanas');
        if (!(ibl > 0)) { throw new Error('Escribe el IBL (ingreso base de liquidación).'); }
        if (!(sem >= 0)) { throw new Error('Escribe las semanas cotizadas.'); }
        r = vejez(ibl, sem, smmlv, $('cp-sexo').value, Number($('cp-anio').value));
        filas.push(fila('Semanas mínimas exigidas (' + ($('cp-sexo').value === 'mujer' ? 'mujer' : 'hombre') + ', ' + $('cp-anio').value + ')', String(r.minimas)));
        filas.push(fila('IBL sobre el salario mínimo (s)', redondear(r.s).toString().replace('.', ',') + (redondear(r.s) === 1 ? ' salario mínimo' : ' salarios mínimos')));
        filas.push(fila('Tasa de reemplazo base (65,50 − 0,50 × s)', pct(r.base)));
        if (r.tramos > 0) { filas.push(fila('Incremento por semanas adicionales', r.tramos + ' tramo(s) de 50 semanas × 1,5 = +' + pct(r.incremento))); }
        filas.push(fila('Máximo permitido para ese ingreso', pct(r.tope)));
        filas.push(fila('Tasa de reemplazo final', pct(r.tasa)));
        filas.push(fila('Mesada estimada', pesos.format(r.mesada) + (r.piso ? ' (piso de 1 salario mínimo)' : '')));
        if (!r.cumple) { notas.push('Con ' + sem + ' semanas aún no alcanza las ' + r.minimas + ' mínimas (faltan ' + r.faltantes + '): el resultado es solo referencial.'); }
        if ($('cp-sexo').value === 'mujer') { notas.push('Para las mujeres, las semanas mínimas bajan desde 2026 (sentencia C-197 de 2023) y las adicionales para subir la tasa se cuentan desde ese mínimo. Verifique si el Congreso expidió otro régimen. La rebaja de 50 semanas por hijo es de la Ley 2381 de 2024, aún no vigente.'); }
      } else if (tipo === 'invalidez') {
        var ibl2 = p('cp-ibl'), sem2 = p('cp-semanas'), pcl = p('cp-pcl');
        if (!(ibl2 > 0)) { throw new Error('Escribe el IBL (ingreso base de liquidación).'); }
        if (!(sem2 >= 0)) { throw new Error('Escribe las semanas cotizadas.'); }
        if (!(pcl > 0 && pcl <= 100)) { throw new Error('Escribe la pérdida de capacidad laboral (entre 50 y 100 %).'); }
        r = invalidez(ibl2, pcl, sem2, smmlv);
        filas.push(fila('Literal aplicable (art. 40)', r.literal + ') pérdida de capacidad ' + (r.literal === 'a' ? 'de 50 % a menos de 66 %' : 'de 66 % o más')));
        filas.push(fila('Porcentaje base del IBL', pct(r.base)));
        filas.push(fila('Semanas después de las primeras ' + r.umbral, Math.max(0, sem2 - r.umbral) + ' → ' + r.bloques + ' bloque(s) de 50 × ' + String(r.adicional).replace('.', ',') + ' %'));
        filas.push(fila('Porcentaje resultante (tope 75 %)', pct(r.tasa)));
        filas.push(fila('Mesada estimada', pesos.format(r.mesada) + (r.piso ? ' (piso de 1 salario mínimo)' : '')));
      } else {
        var pensionado = tipo === 'sobre-pensionado';
        var ibl3 = pensionado ? 0 : p('cp-ibl'), sem3 = pensionado ? 0 : p('cp-semanas'), pen = pensionado ? p('cp-pension') : 0;
        if (pensionado && !(pen > 0)) { throw new Error('Escribe la pensión que recibía la persona fallecida.'); }
        if (!pensionado && !(ibl3 > 0)) { throw new Error('Escribe el IBL (ingreso base de liquidación).'); }
        if (!pensionado && !(sem3 >= 0)) { throw new Error('Escribe las semanas cotizadas.'); }
        var conv = [p('cp-conv1'), p('cp-conv2')].filter(function (n) { return n > 0; });
        r = sobrevivientes(pensionado ? 'pensionado' : 'afiliado', ibl3, pen, sem3, smmlv, conv);
        filas.push(fila('Regla aplicada (art. 48)', r.regla));
        filas.push(fila('Porcentaje', pct(r.tasa)));
        filas.push(fila('Mesada total de la pensión', pesos.format(r.mesada) + (r.piso ? ' (piso de 1 salario mínimo)' : '')));
        r.reparto.forEach(function (x, i) { filas.push(fila('Beneficiario ' + (i + 1) + ' (' + x.anios + ' años de convivencia)', pct(x.parte * 100) + ' = ' + pesos.format(x.mesada))); });
        if (!r.reparto.length) { notas.push('Para ver el reparto entre cónyuge y compañero(a), escribe los años de convivencia de cada uno.'); }
      }
      salida.innerHTML = '<h3>Resultado estimado</h3><table class="cp-tabla">' + filas.join('') + '</table>' +
        notas.map(function (n) { return '<p class="cp-nota">' + esc(n) + '</p>'; }).join('') +
        '<p class="vista-pie">Cálculo orientativo con las fórmulas de la Ley 100 de 1993 (Ley 797 de 2003). No verifica requisitos del derecho ni reemplaza la liquidación de la entidad ni la asesoría de un profesional. Es solo una referencia: la responsabilidad por el resultado y por su uso es del usuario final.</p>' +
        '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20pensi%C3%B3n%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.hidden = false;
      salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) {
      aviso.textContent = e.message;
      salida.hidden = true;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('cp-tipo')) { return; }
    $('cp-tipo').addEventListener('change', mostrarCampos);
    $('cp-anio').addEventListener('change', ajustarSmmlv);
    $('cp-calcular').addEventListener('click', calcular);
    mostrarCampos();
    ajustarSmmlv();
  });
})(typeof window !== 'undefined' ? window : globalThis);
