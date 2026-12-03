/* Lista de abonos fila por fila (fecha + valor + «Agregar abono») para las calculadoras con abonos.
 * Mantiene el textarea original (oculto) con el formato «AAAA-MM-DD valor» por línea, que es lo que lee el cálculo. */
(function () {
  'use strict';
  function crear(idTextarea) {
    var ta = document.getElementById(idTextarea);
    if (!ta || ta.dataset.abonosUi) { return; }
    ta.dataset.abonosUi = '1'; ta.hidden = true;
    var caja = document.createElement('div'); caja.className = 'abonos-ui';
    var filas = document.createElement('div'); filas.className = 'abonos-filas';
    var pie = document.createElement('div'); pie.className = 'abonos-pie';
    var agregar = document.createElement('button'); agregar.type = 'button'; agregar.className = 'boton boton-linea abonos-agregar'; agregar.textContent = '+ Agregar abono';
    var total = document.createElement('span'); total.className = 'abonos-total';
    pie.appendChild(agregar); pie.appendChild(total);
    caja.appendChild(filas); caja.appendChild(pie); ta.parentNode.appendChild(caja);

    function miles(t) { var d = String(t).replace(/\D/g, ''); return d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''; }
    function sincronizar() {
      var lineas = [], suma = 0, n = 0;
      [].forEach.call(filas.children, function (f) {
        var fe = f.querySelector('input[type=date]').value, v = f.querySelector('input[type=text]').value.replace(/\D/g, '');
        if (fe && v) { lineas.push(fe + ' ' + v); suma += Number(v); n += 1; }
      });
      ta.value = lineas.join('\n');
      total.textContent = n ? n + (n === 1 ? ' abono' : ' abonos') + ' · total $ ' + miles(suma) : '';
    }
    function fila() {
      var f = document.createElement('div'); f.className = 'abono-fila';
      var fe = document.createElement('input'); fe.type = 'date'; fe.setAttribute('aria-label', 'Fecha del abono');
      var v = document.createElement('input'); v.type = 'text'; v.inputMode = 'numeric'; v.placeholder = 'Valor, ej. 500.000'; v.setAttribute('aria-label', 'Valor del abono');
      var q = document.createElement('button'); q.type = 'button'; q.className = 'abono-quitar'; q.textContent = 'Quitar'; q.setAttribute('aria-label', 'Quitar este abono');
      fe.addEventListener('input', sincronizar);
      v.addEventListener('input', function () { v.value = miles(v.value); sincronizar(); });
      q.addEventListener('click', function () { f.remove(); sincronizar(); });
      f.appendChild(fe); f.appendChild(v); f.appendChild(q); filas.appendChild(f); fe.focus();
    }
    agregar.addEventListener('click', fila);
    sincronizar();
  }
  document.addEventListener('DOMContentLoaded', function () { crear('ca-abonos'); crear('ci-abonos'); crear('ph-abonos'); });
})();
