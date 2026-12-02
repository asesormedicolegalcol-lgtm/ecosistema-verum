/* Utilidades comunes de las calculadoras del sitio. Todo se calcula en el navegador: ningún dato sale del equipo. */
(function (raiz) {
  'use strict';
  var DIA = 86400000;

  function fechaISO(t) {                       /* 'AAAA-MM-DD' -> {y,m,d} o null */
    var p = String(t || '').trim().split('-').map(Number);
    if (p.length !== 3 || !p[0] || !p[1] || !p[2]) { return null; }
    return { y: p[0], m: p[1], d: p[2] };
  }
  function utc(f) { return Date.UTC(f.y, f.m - 1, f.d); }
  function diasEntre(a, b) { return Math.round((utc(b) - utc(a)) / DIA); }
  function diasDelMes(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function sumarMeses(f, n) {
    var idx = f.m - 1 + n, y = f.y + Math.floor(idx / 12), m = ((idx % 12) + 12) % 12 + 1;
    return { y: y, m: m, d: Math.min(f.d, diasDelMes(y, m)) };
  }
  function iso(f) { return f.y + '-' + String(f.m).padStart(2, '0') + '-' + String(f.d).padStart(2, '0'); }
  function mayor(a, b) { return utc(a) >= utc(b) ? a : b; }
  function menor(a, b) { return utc(a) <= utc(b) ? a : b; }

  /* Series mensuales {anio:{mes:valor}} */
  function serie(obj) {
    var p = {};
    Object.keys(obj).forEach(function (a) { Object.keys(obj[a]).forEach(function (m) { p[a * 100 + Number(m)] = obj[a][m]; }); });
    var k = Object.keys(p).map(Number).sort(function (x, y) { return x - y; });
    return { p: p, primero: k[0], ultimo: k[k.length - 1] };
  }
  function valorDe(s, y, m) { var k = y * 100 + m; if (k > s.ultimo) { k = s.ultimo; } if (k < s.primero) { k = s.primero; } return s.p[k]; }
  function dentro(s, y, m) { var k = y * 100 + m; return k >= s.primero && k <= s.ultimo; }

  /* EA % -> tasa diaria compuesta (año de 365 días) */
  function diaria(eaPct) { return Math.pow(1 + eaPct / 100, 1 / 365) - 1; }

  var API = { fechaISO: fechaISO, utc: utc, diasEntre: diasEntre, diasDelMes: diasDelMes, sumarMeses: sumarMeses, iso: iso, mayor: mayor, menor: menor,
              serie: serie, valorDe: valorDe, dentro: dentro, diaria: diaria };

  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  raiz.CalcComun = API;

  if (typeof document === 'undefined') { return; }
  var pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  API.pesos = function (n) { return pesos.format(n); };
  API.num = function (id) { return Number(String(document.getElementById(id).value).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); };
  API.esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  API.fila = function (a, b) { return '<tr><td>' + API.esc(a) + '</td><td><strong>' + API.esc(b) + '</strong></td></tr>'; };
  API.pct = function (n) { return String(Math.round(n * 100) / 100).replace('.', ',') + ' %'; };
  API.salvedad = '<p class="cp-nota"><strong>Referencia, no un dictamen.</strong> Este resultado es solo una referencia. La responsabilidad por su exactitud para su caso concreto y por el uso que se haga de él es del usuario final; verifique los datos, las normas y las tasas vigentes y, de ser necesario, consulte a un profesional.</p>';

  /* Solo demostrativa: sin copiar, arrastrar ni imprimir desde el sitio (la impresión también se anula con CSS). */
  ['contextmenu', 'copy', 'cut', 'dragstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (e.target && e.target.closest && e.target.closest('.generador-vista, .muestra-pdf')) { e.preventDefault(); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'p') { e.preventDefault(); }
  });
})(typeof window !== 'undefined' ? window : globalThis);
