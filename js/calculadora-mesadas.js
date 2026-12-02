/* Calculadora de mesadas pensionales atrasadas: indexación por IPC e intereses de mora del art. 141 de la Ley 100 de 1993.
 * Todo se calcula en el navegador. Datos: js/datos-mesadas.js (IPC del DANE e interés bancario corriente de la Superfinanciera).
 * Orientativa: no verifica el derecho a la pensión, la fecha de causación ni la prescripción de las mesadas. */
(function (raiz) {
  'use strict';

  function serie(obj) {
    var p = {}, ultimo = null;
    Object.keys(obj).forEach(function (a) { Object.keys(obj[a]).forEach(function (m) { p[a * 100 + Number(m)] = obj[a][m]; }); });
    var claves = Object.keys(p).map(Number).sort(function (x, y) { return x - y; });
    return { p: p, primero: claves[0], ultimo: claves[claves.length - 1] };
  }
  function valorDe(s, anio, mes) {           /* fuera del rango usa el dato más cercano (aviso aparte) */
    var k = anio * 100 + mes;
    if (k > s.ultimo) { k = s.ultimo; }
    if (k < s.primero) { k = s.primero; }
    return s.p[k];
  }
  function dentro(s, anio, mes) { var k = anio * 100 + mes; return k >= s.primero && k <= s.ultimo; }

  function siguiente(a, m) { return m === 12 ? [a + 1, 1] : [a, m + 1]; }
  function diasMes(a, m) { return new Date(a, m, 0).getDate(); }
  function dia0(a, m, d) { return Date.UTC(a, m - 1, d); }
  var DIA = 86400000;

  /* Mesadas adeudadas indexadas: (mesada × n.º de mesadas del mes) × IPC de la fecha de liquidación ÷ IPC del mes causado.
   * Junio siempre lleva mesada adicional; diciembre solo si se indica (Acto Legislativo 01 de 2005). */
  function indexar(datos, DATOS) {
    var ipc = serie(DATOS.ipc);
    var ipcLiq = valorDe(ipc, datos.anioLiq, datos.mesLiq);
    var filas = [], total = 0, nominal = 0;
    var a = datos.anioIni, m = datos.mesIni;
    while (a * 100 + m <= datos.anioFin * 100 + datos.mesFin) {
      var n = 1 + (m === 6 ? 1 : 0) + (m === 12 && datos.mesada14 ? 1 : 0);
      var causado = datos.valor * n;
      var indexado = causado * ipcLiq / valorDe(ipc, a, m);
      filas.push({ anio: a, mes: m, n: n, causado: causado, indexado: indexado });
      total += indexado; nominal += causado;
      var s = siguiente(a, m); a = s[0]; m = s[1];
    }
    return { filas: filas, total: total, nominal: nominal, ipcLiq: ipcLiq,
             liqFueraDeDatos: !dentro(ipc, datos.anioLiq, datos.mesLiq) };
  }

  /* Intereses de mora del art. 141, sobre cada mesada SIN indexar, desde el día siguiente a su mes de causación hasta la
   * fecha de liquidación, a 1,5 × el interés bancario corriente del mes en que corre cada tramo (tasa máxima moratoria),
   * convertida a tasa diaria (año de 365 días) y liquidada en forma simple (sin capitalizar intereses). */
  function interes141(datos, DATOS, filas) {
    var ibc = serie(DATOS.ibc);
    var liq = dia0(datos.anioLiq, datos.mesLiq, datos.diaLiq);
    var total = 0, i;
    for (i = 0; i < filas.length; i++) {
      var f = filas[i];
      var s = siguiente(f.anio, f.mes);
      var cursor = dia0(s[0], s[1], 1), a = s[0], m = s[1], acumulado = 0;
      while (cursor < liq) {
        var finMes = dia0(a, m, diasMe(a, m)) + DIA;     /* primer día del mes siguiente */
        var fin = Math.min(finMes, liq);
        var dias = Math.round((fin - cursor) / DIA);
        var ea = valorDe(ibc, a, m) * 1.5 / 100;
        var diaria = Math.pow(1 + ea, 1 / 365) - 1;
        acumulado += dias * diaria;
        cursor = finMes; var t = siguiente(a, m); a = t[0]; m = t[1];
      }
      total += f.causado * acumulado;
    }
    return total;
  }
  function diasMe(a, m) { return diasMes(a, m); }

  var API = { indexar: indexar, interes141: interes141, serie: serie, dentro: dentro };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcMesadas = API;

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
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function $(id) { return document.getElementById(id); }
  function num(id) { return Number(String($(id).value).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function llenarMeses() {
    ['cm-mi', 'cm-mf'].forEach(function (id) {
      $(id).innerHTML = MESES.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + '</option>'; }).join('');
    });
  }

  function calcular() {
    var salida = $('cm-resultado'), aviso = $('cm-error');
    aviso.textContent = '';
    try {
      var D = raiz.DATOS_MESADAS;
      var valor = num('cm-valor');
      var anioIni = Number($('cm-ai').value), mesIni = Number($('cm-mi').value);
      var anioFin = Number($('cm-af').value), mesFin = Number($('cm-mf').value);
      var fechaLiq = $('cm-liq').value;
      if (!(valor > 0)) { throw new Error('Escribe el valor de la mesada.'); }
      if (!(anioIni >= 2014 && anioFin >= 2014)) { throw new Error('Escribe los años del período (desde 2014: es la serie de IPC disponible).'); }
      if (anioFin * 100 + mesFin < anioIni * 100 + mesIni) { throw new Error('El último mes adeudado no puede ser anterior al primero.'); }
      if (!fechaLiq) { throw new Error('Escribe la fecha de liquidación.'); }
      var partes = fechaLiq.split('-').map(Number);
      var datos = { valor: valor, anioIni: anioIni, mesIni: mesIni, anioFin: anioFin, mesFin: mesFin,
                    mesada14: $('cm-m14').value === 'si', anioLiq: partes[0], mesLiq: partes[1], diaLiq: partes[2] };
      var conInteres = $('cm-int').value === 'si';
      if (conInteres && anioIni < 2015) { throw new Error('Los intereses del art. 141 se calculan con el interés bancario corriente, disponible desde enero de 2015.'); }
      var r = indexar(datos, D);
      var notas = [];
      if (r.liqFueraDeDatos) { notas.push('La fecha de liquidación es posterior al último IPC publicado en la herramienta: se usó el último índice disponible. Actualícelo cuando el DANE publique el siguiente.'); }
      var filasHtml = r.filas.map(function (f) {
        return '<tr><td>' + f.anio + '</td><td>' + MESES[f.mes - 1] + '</td><td>' + f.n + '</td><td>' + pesos.format(f.causado) + '</td><td>' + pesos.format(f.indexado) + '</td></tr>';
      }).join('');
      var html = '<h3>Resultado estimado</h3><table class="cp-tabla"><tr><td>Mesadas adeudadas (sin indexar)</td><td><strong>' + pesos.format(r.nominal) + '</strong></td></tr>' +
        '<tr><td>Mesadas indexadas por IPC (índice a la fecha de liquidación: ' + String(r.ipcLiq).replace('.', ',') + ')</td><td><strong>' + pesos.format(r.total) + '</strong></td></tr>';
      if (conInteres) {
        var inte = interes141(datos, D, r.filas);
        html += '<tr><td>Intereses de mora del art. 141 sobre las mesadas sin indexar</td><td><strong>' + pesos.format(inte) + '</strong></td></tr>' +
                '<tr><td>Mesadas sin indexar + intereses del art. 141</td><td><strong>' + pesos.format(r.nominal + inte) + '</strong></td></tr>';
        notas.push('Las dos cifras son alternativas: la indexación y los intereses moratorios del art. 141 compensan lo mismo, y la jurisprudencia de la Sala Laboral de la Corte Suprema suele no permitir sumarlos. Verifique la línea vigente antes de pedir uno u otro.');
      }
      html += '</table>' + notas.map(function (n) { return '<p class="cp-nota">' + esc(n) + '</p>'; }).join('') +
        '<details><summary>Ver mes a mes (' + r.filas.length + ' meses)</summary><div style="overflow-x:auto"><table class="cp-tabla"><tr><td><strong>Año</strong></td><td><strong>Mes</strong></td><td><strong>N.º mesadas</strong></td><td><strong>Valor causado</strong></td><td><strong>Valor indexado</strong></td></tr>' + filasHtml + '</table></div></details>' +
        '<p class="vista-pie">Cálculo orientativo. No verifica el derecho a la pensión, la fecha de causación, la prescripción de mesadas ni si procede la mesada adicional de diciembre. No reemplaza la liquidación de la entidad ni la asesoría de un profesional. Es solo una referencia: la responsabilidad por el resultado y por su uso es del usuario final.</p>' +
        '<div class="generador-acciones"><a class="boton boton-oro" target="_blank" rel="noopener" href="https://wa.me/573202413579?text=Hola%2C%20us%C3%A9%20la%20calculadora%20de%20mesadas%20pensionales%20y%20quiero%20que%20revisen%20mi%20caso">Que revisen mi caso por WhatsApp</a></div>';
      salida.innerHTML = html; salida.hidden = false;
      salida.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (e) { aviso.textContent = e.message; salida.hidden = true; }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!$('cm-calcular')) { return; }
    llenarMeses();
    var hoy = new Date();
    $('cm-liq').value = hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(hoy.getDate()).padStart(2, '0');
    $('cm-calcular').addEventListener('click', calcular);
  });
})(typeof window !== 'undefined' ? window : globalThis);
