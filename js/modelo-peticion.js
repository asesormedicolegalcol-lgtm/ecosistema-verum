/* Generador de la solicitud de historia clínica (derecho de petición).
   Todo ocurre en el navegador: los datos escritos no se envían a ningún servidor.
   El PDF se genera con jsPDF (js/vendor/jspdf.umd.min.js, MIT) y se marca con permisos:
   solo impresión (sin edición ni copia). Cada hoja lleva encabezado y pie de VerumIA. */
(function () {
    'use strict';
    var raiz = document.getElementById('modelo-peticion');
    if (!raiz) { return; }

    var URL_VERUMIA = 'https://ecosistemaverum.com/verumia.html';
    var CORREO = 'edmlegal.especializados@gmail.com';
    var TEL = '+57 320 241 3579';
    var URL_WA = 'https://wa.me/573202413579';
    var PIE = 'Documento elaborado con VerumIA, el asistente jurídico con IA para abogados y peritos.';
    var AVISO = 'Aviso: este documento es un modelo generado por una herramienta informativa. Su uso, diligenciamiento, firma y presentación son responsabilidad directa de la persona que lo imprime. No constituye asesoría jurídica ni reemplaza la revisión de un abogado.';

    function $(id) { return document.getElementById(id); }
    function v(id) { return ($(id).value || '').replace(/\s+/g, ' ').trim(); }
    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function marca(valor, etiqueta) { return valor ? valor : '[' + etiqueta + ']'; }

    var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    function fechaHoy() {
        var d = new Date();
        return d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear();
    }
    function fechaLarga(iso) {
        if (!iso) { return ''; }
        var p = iso.split('-');
        if (p.length !== 3) { return iso; }
        return parseInt(p[2], 10) + ' de ' + MESES[parseInt(p[1], 10) - 1] + ' de ' + p[0];
    }

    // Documentos seleccionados: [{titulo, items:[...]}]
    function documentosSeleccionados() {
        var grupos = raiz.querySelectorAll('.mp-grupo');
        var res = [];
        for (var i = 0; i < grupos.length; i++) {
            var g = grupos[i];
            var cabecera = g.querySelector('.mp-g');
            var titulo = g.getAttribute('data-titulo');
            var items = [];
            var marcados = g.querySelectorAll('.mp-i');
            for (var j = 0; j < marcados.length; j++) {
                if (marcados[j].checked) { items.push(marcados[j].value); }
            }
            var tieneItems = marcados.length > 0;
            if ((tieneItems && items.length > 0) || (!tieneItems && cabecera.checked)) {
                res.push({ titulo: titulo, items: items });
            }
        }
        return res;
    }

    // Devuelve el documento como lista de bloques:
    //  p (párrafo), h (título), li (ítem numerado), doc/sub (lista de documentos),
    //  asunto (etiqueta en negrita + texto), firma (líneas)
    function construir() {
        var privada = $('mp-tipo').value === 'privada';
        var quien = $('mp-quien').value; // propio | menor | fallecido
        var ciudad = marca(v('mp-ciudad'), 'ciudad');
        var fecha = marca(v('mp-fecha'), 'fecha');
        var inst = marca(v('mp-inst'), 'nombre de la institución');
        var nombre = marca(v('mp-nombre'), 'nombre completo');
        var tipoDoc = v('mp-tipodoc') || 'C.C.';
        var numero = marca(v('mp-numero'), 'número de documento');
        var dir = marca(v('mp-dir'), 'dirección');
        var correo = v('mp-correo');
        var tel = v('mp-tel');
        var desde = fechaLarga($('mp-desde').value);
        var hasta = fechaLarga($('mp-hasta').value);
        var extra = ($('mp-extra').value || '').trim();
        var envioElectronico = $('mp-electronico').checked;

        var periodo = (desde && hasta) ? 'entre el ' + desde + ' y el ' + hasta
            : (desde ? 'desde el ' + desde : (hasta ? 'hasta el ' + hasta : 'en las fechas [período de atención]'));

        var pacNombre = marca(v('mp-pac-nombre'), 'nombre del paciente');
        var pacDoc = marca(v('mp-pac-doc'), 'documento del paciente');
        var parentesco = v('mp-parentesco') || (quien === 'menor' ? 'padre/madre' : 'familiar');
        var fechaFallec = fechaLarga($('mp-fallec').value);

        var b = [];
        b.push({ t: 'p', x: ciudad + ', ' + fecha });
        b.push({ t: 'p', x: 'Señores' });
        b.push({ t: 'p', x: inst });
        if (v('mp-instdir')) { b.push({ t: 'p', x: v('mp-instdir') }); }
        b.push({ t: 'asunto', e: 'Asunto:', x: 'Derecho de petición: solicitud de copia de la historia clínica.' });

        var calidad = '';
        var sujeto = 'mi historia clínica';
        var atendido = 'Fui atendido(a)';
        var paciente = 'El paciente ' + pacNombre;
        if (quien === 'menor') {
            calidad = ', en calidad de ' + parentesco + ' de ' + pacNombre + ' (documento ' + pacDoc + ')';
            sujeto = 'la historia clínica de mi menor hijo(a) ' + pacNombre;
            atendido = paciente + ' fue atendido(a)';
        } else if (quien === 'familiar') {
            calidad = ', en calidad de ' + parentesco + ' de ' + pacNombre + ' (documento ' + pacDoc + '), quien autoriza esta solicitud';
            sujeto = 'la historia clínica de ' + pacNombre;
            atendido = paciente + ' fue atendido(a)';
        } else if (quien === 'fallecido') {
            calidad = ', en calidad de ' + parentesco + ' de ' + pacNombre + ' (documento ' + pacDoc + ')' + (fechaFallec ? ', fallecido(a) el ' + fechaFallec : ', fallecido(a)');
            sujeto = 'la historia clínica de ' + pacNombre;
            atendido = paciente + ' fue atendido(a)';
        } else if (quien === 'apoderado') {
            calidad = ', actuando como apoderado(a) de ' + pacNombre + ' (documento ' + pacDoc + '), según poder que anexo';
            sujeto = 'la historia clínica de mi poderdante ' + pacNombre;
            atendido = 'Mi poderdante ' + pacNombre + ' fue atendido(a)';
        }

        b.push({ t: 'p', x: nombre + ', identificado(a) con ' + tipoDoc + ' No. ' + numero + ', domiciliado(a) en ' + dir + calidad +
            ', en ejercicio del derecho de petición consagrado en el artículo 23 de la Constitución Política y reglamentado por la Ley 1755 de 2015, me dirijo a ustedes para solicitar lo siguiente:' });

        b.push({ t: 'h', x: 'HECHOS' });
        b.push({ t: 'li', x: atendido + ' en esa institución ' + periodo + '.' });
        if (quien === 'fallecido' && fechaFallec) { b.push({ t: 'li', x: 'El paciente falleció el ' + fechaFallec + '.' }); }
        if (extra) { b.push({ t: 'li', x: extra }); }

        b.push({ t: 'h', x: 'PETICIÓN' });
        b.push({ t: 'li', x: 'Entregarme copia íntegra y legible de ' + sujeto + ' correspondiente a las atenciones prestadas ' + periodo +
            ', que contenga, si existen, los siguientes documentos:' });
        var docs = documentosSeleccionados();
        docs.forEach(function (d, i) {
            b.push({ t: 'doc', x: (i + 1) + '. ' + d.titulo });
            d.items.forEach(function (it, k) { b.push({ t: 'sub', x: (i + 1) + '.' + (k + 1) + '. ' + it }); });
        });
        b.push({ t: 'li', x: 'Entregar la copia en el término máximo de cinco (5) días calendario.' + (envioElectronico && correo
            ? ' Autorizo que se remita por medios electrónicos al correo ' + correo + ', caso en el cual el envío es gratuito.'
            : (envioElectronico ? ' Autorizo que se remita por medios electrónicos al correo electrónico indicado en las notificaciones, caso en el cual el envío es gratuito.' : '')) });
        b.push({ t: 'li', x: 'Si algún documento no existe o no puede entregarse, informarme por escrito el motivo.' });

        b.push({ t: 'h', x: 'FUNDAMENTOS DE DERECHO' });
        b.push({ t: 'li', x: 'Constitución Política, artículo 23: derecho de petición.' });
        b.push({ t: 'li', x: 'Decreto 2106 de 2019, artículo 102: el prestador de servicios de salud al que se solicite copia o información de la historia clínica debe entregarla en un término máximo de cinco (5) días calendario, y puede remitirla por medios electrónicos si el usuario lo autoriza, caso en el cual el envío es gratuito.' });
        b.push({ t: 'li', x: 'Ley 1755 de 2015, artículos 13 y 14: derecho de petición y términos para resolver las peticiones.' });
        if (privada) {
            b.push({ t: 'li', x: 'Ley 1755 de 2015, artículo 32: derecho de petición ante organizaciones privadas para garantizar los derechos fundamentales.' });
        }
        b.push({ t: 'li', x: 'Ley 1751 de 2015, artículo 10, literal g): derecho a consultar la totalidad de la historia clínica en forma gratuita y a obtener copia de ella.' });
        b.push({ t: 'li', x: 'Resolución 1995 de 1999, artículos 13 y 14: custodia de la historia clínica, entrega de copia al usuario y acceso a ella.' });

        b.push({ t: 'h', x: 'ANEXOS' });
        b.push({ t: 'li', x: 'Copia de mi documento de identidad.' });
        if (quien === 'menor') { b.push({ t: 'li', x: 'Copia del registro civil del menor, que acredita el parentesco.' }); }
        if (quien === 'familiar') {
            b.push({ t: 'li', x: 'Copia del documento de identidad del paciente.' });
            b.push({ t: 'li', x: 'Autorización firmada por el paciente para que se me entregue su historia clínica.' });
        }
        if (quien === 'fallecido') {
            b.push({ t: 'li', x: 'Copia del registro civil que acredita el parentesco.' });
            b.push({ t: 'li', x: 'Copia del registro de defunción.' });
        }
        if (quien === 'apoderado') {
            b.push({ t: 'li', x: 'Poder otorgado por el paciente.' });
            b.push({ t: 'li', x: 'Copia del documento de identidad del paciente.' });
        }

        b.push({ t: 'h', x: 'NOTIFICACIONES' });
        var notif = 'Para efecto de notificaciones, manifiesto la dirección ' + dir;
        if (correo) { notif += ', el correo electrónico ' + correo + ' (autorizo las notificaciones electrónicas)'; }
        if (tel) { notif += ' y el teléfono ' + tel; }
        b.push({ t: 'p', x: notif + '.' });
        b.push({ t: 'p', x: 'Quedo atento(a) a su respuesta dentro de los términos que fija la ley.' });
        b.push({ t: 'p', x: 'Atentamente,' });
        b.push({ t: 'firma', lineas: ['', '', '______________________________', nombre, tipoDoc + ' No. ' + numero] });
        return b;
    }

    // ---- Vista previa en pantalla ----
    function aHtml(bloques) {
        var out = [];
        var enLista = false;
        var n = 0;
        bloques.forEach(function (bl) {
            if (bl.t === 'li') {
                if (!enLista) { out.push('<ol start="' + (n + 1) + '">'); enLista = true; }
                n += 1;
                out.push('<li>' + esc(bl.x) + '</li>');
                return;
            }
            if (enLista) { out.push('</ol>'); enLista = false; }
            if (bl.t === 'doc' || bl.t === 'sub') { out.push('<p class="' + bl.t + '">' + esc(bl.x) + '</p>'); return; }
            if (bl.t === 'asunto') { out.push('<p><b>' + esc(bl.e) + '</b> ' + esc(bl.x) + '</p>'); return; }
            if (bl.t === 'firma') { out.push('<p>' + bl.lineas.map(function (l) { return l ? esc(l) : '&nbsp;'; }).join('<br>') + '</p>'); return; }
            if (bl.t === 'h') { n = 0; out.push('<h3>' + esc(bl.x) + '</h3>'); return; }
            out.push('<p>' + esc(bl.x) + '</p>');
        });
        if (enLista) { out.push('</ol>'); }
        return out.join('\n');
    }


    // Muestra solo los campos del paciente que hacen falta según a quién se pide la historia
    function mostrarCampos() {
        var q = $('mp-quien').value;
        function dePadre(id, visible) {
            var e = $(id);
            if (e && e.parentNode && e.parentNode.style) { e.parentNode.style.display = visible ? '' : 'none'; }
        }
        var otro = q !== 'propio';
        var tit = raiz.querySelector ? raiz.querySelector('.mp-aparte') : null;
        if (tit && tit.style) { tit.style.display = otro ? '' : 'none'; }
        dePadre('mp-pac-nombre', otro);
        dePadre('mp-pac-doc', otro);
        dePadre('mp-parentesco', q === 'menor' || q === 'familiar' || q === 'fallecido');
        dePadre('mp-fallec', q === 'fallecido');
    }
    function actualizar() {
        $('mp-vista').innerHTML = aHtml(construir());
    }

    // ---- PDF protegido (jsPDF) ----
    function claveAleatoria() {
        var s = '';
        var a = new Uint8Array(24);
        (window.crypto || window.msCrypto).getRandomValues(a);
        for (var i = 0; i < a.length; i++) { s += ('0' + a[i].toString(16)).slice(-2); }
        return s;
    }

    function generarPdf() {
        var aviso = $('mp-aviso');
        if (!$('mp-acepto').checked) {
            aviso.textContent = 'Marque la casilla de responsabilidad para generar el PDF.';
            return;
        }
        if (!window.jspdf || !window.jspdf.jsPDF) {
            aviso.textContent = 'No se pudo cargar el generador de PDF. Recargue la página e intente de nuevo.';
            return;
        }
        aviso.textContent = '';
        var doc = new window.jspdf.jsPDF({
            unit: 'pt',
            format: 'letter',
            compress: true,
            encryption: { userPassword: '', ownerPassword: claveAleatoria(), userPermissions: ['print'] }
        });
        doc.setProperties({
            title: 'Solicitud de historia clínica',
            subject: 'Derecho de petición',
            author: 'VerumIA',
            creator: 'VerumIA - ecosistemaverum.com'
        });

        var W = 612, H = 792;
        var MX = 62;                       // margen lateral
        var TOP = 78;                      // inicio del cuerpo (debajo del encabezado)
        var BOTTOM = H - 104;              // fin del cuerpo (encima del pie)
        var ANCHO = W - 2 * MX;
        var TAM = 11, INTERLINEA = 15.5;
        var y = TOP;

        function nuevaPagina() { doc.addPage(); y = TOP; }
        function asegurar(alto) { if (y + alto > BOTTOM) { nuevaPagina(); } }

        function escribir(texto, x, ancho, estilo) {
            doc.setFont('times', estilo || 'normal');
            doc.setFontSize(TAM);
            var lineas = doc.splitTextToSize(texto, ancho);
            lineas.forEach(function (l) {
                asegurar(INTERLINEA);
                doc.text(l, x, y);
                y += INTERLINEA;
            });
        }

        var n = 0;
        construir().forEach(function (bl) {
            if (bl.t === 'h') {
                n = 0;
                asegurar(INTERLINEA * 3);
                y += 8;
                doc.setFont('times', 'bold');
                doc.setFontSize(TAM);
                doc.text(bl.x, MX, y);
                y += INTERLINEA;
                return;
            }
            if (bl.t === 'li') {
                n += 1;
                var rot = n + '.';
                var lineas = doc.setFont('times', 'normal').setFontSize(TAM).splitTextToSize(bl.x, ANCHO - 24);
                asegurar(INTERLINEA);
                doc.text(rot, MX + 2, y);
                lineas.forEach(function (l, i) {
                    if (i > 0) { asegurar(INTERLINEA); }
                    doc.text(l, MX + 24, y);
                    y += INTERLINEA;
                });
                y += 3;
                return;
            }
            if (bl.t === 'doc') { escribir(bl.x, MX + 24, ANCHO - 24, 'bold'); return; }
            if (bl.t === 'sub') { escribir(bl.x, MX + 48, ANCHO - 48, 'normal'); return; }
            if (bl.t === 'asunto') {
                asegurar(INTERLINEA * 2);
                doc.setFont('times', 'bold').setFontSize(TAM);
                doc.text(bl.e, MX, y);
                var ancho = doc.getTextWidth(bl.e + ' ');
                doc.setFont('times', 'normal');
                var ls = doc.splitTextToSize(bl.x, ANCHO - ancho);
                ls.forEach(function (l, i) {
                    if (i > 0) { asegurar(INTERLINEA); }
                    doc.text(l, MX + (i === 0 ? ancho : 0), y);
                    y += INTERLINEA;
                });
                y += 6;
                return;
            }
            if (bl.t === 'firma') {
                asegurar(INTERLINEA * bl.lineas.length);
                bl.lineas.forEach(function (l) {
                    doc.setFont('times', 'normal').setFontSize(TAM);
                    doc.text(l, MX, y);
                    y += INTERLINEA;
                });
                return;
            }
            // párrafo
            escribir(bl.x, MX, ANCHO, 'normal');
            y += 5;
        });

        // Encabezado y pie en todas las hojas (se dibujan al final: no pisan el texto)
        var total = doc.getNumberOfPages();
        function lineaContacto(yy, tam) {
            doc.setFontSize(tam);
            doc.setFont('helvetica', 'normal');
            var t1 = 'ecosistemaverum.com/verumia.html', t2 = CORREO, t3 = 'WhatsApp ' + TEL;
            var sep = '  ·  ';
            var w1 = doc.getTextWidth(t1), w2 = doc.getTextWidth(t2), w3 = doc.getTextWidth(t3), ws = doc.getTextWidth(sep);
            var x = (W - (w1 + w2 + w3 + 2 * ws)) / 2;
            doc.setTextColor(11, 58, 122);
            doc.textWithLink(t1, x, yy, { url: URL_VERUMIA });
            doc.setTextColor(90, 90, 90);
            doc.text(sep, x + w1, yy);
            doc.setTextColor(11, 58, 122);
            doc.textWithLink(t2, x + w1 + ws, yy, { url: 'mailto:' + CORREO });
            doc.setTextColor(90, 90, 90);
            doc.text(sep, x + w1 + ws + w2, yy);
            doc.setTextColor(11, 58, 122);
            doc.textWithLink(t3, x + w1 + 2 * ws + w2, yy, { url: URL_WA });
            doc.setTextColor(0, 0, 0);
        }
        for (var p = 1; p <= total; p++) {
            doc.setPage(p);
            // encabezado
            var tA = 'VerumIA', tB = '  ·  asistente jurídico con IA para abogados y peritos';
            doc.setFont('helvetica', 'bold').setFontSize(11);
            var wA = doc.getTextWidth(tA);
            doc.setFont('helvetica', 'normal').setFontSize(8.5);
            var wB = doc.getTextWidth(tB);
            var x0 = (W - (wA + wB)) / 2;
            doc.setFont('helvetica', 'bold').setFontSize(11);
            doc.setTextColor(11, 31, 59);
            doc.text(tA, x0, 34);
            doc.setFont('helvetica', 'normal').setFontSize(8.5);
            doc.setTextColor(60, 60, 60);
            doc.text(tB, x0 + wA, 34);
            lineaContacto(47, 8.5);
            doc.setDrawColor(176, 141, 30);
            doc.setLineWidth(1.2);
            doc.line(MX, 56, W - MX, 56);
            // pie
            doc.setDrawColor(150, 150, 150);
            doc.setLineWidth(0.6);
            doc.line(MX, H - 92, W - MX, H - 92);
            doc.setFont('helvetica', 'normal').setFontSize(8);
            doc.setTextColor(60, 60, 60);
            doc.text(PIE, W / 2, H - 80, { align: 'center' });
            lineaContacto(H - 69, 8);
            doc.setFontSize(7.2);
            doc.setTextColor(95, 95, 95);
            var avisoLineas = doc.splitTextToSize(AVISO, ANCHO);
            avisoLineas.forEach(function (l, i) { doc.text(l, W / 2, H - 57 + i * 9, { align: 'center' }); });
            doc.setFontSize(7.5);
            doc.text('Página ' + p + ' de ' + total, W - MX, H - 22, { align: 'right' });
            doc.setTextColor(0, 0, 0);
        }
        doc.save('solicitud-historia-clinica.pdf');
        aviso.textContent = 'PDF generado. Está protegido: solo permite imprimir.';
    }

    function marcarTodo(valor) {
        var todos = raiz.querySelectorAll('.mp-g, .mp-i');
        for (var i = 0; i < todos.length; i++) { todos[i].checked = valor; }
        actualizar();
    }

    // Casilla de grupo: marca o desmarca todos sus documentos
    var cabeceras = raiz.querySelectorAll('.mp-g');
    for (var c = 0; c < cabeceras.length; c++) {
        (function (cab) {
            cab.addEventListener('change', function () {
                var g = cab.closest ? cab.closest('.mp-grupo') : null;
                if (g) {
                    var its = g.querySelectorAll('.mp-i');
                    for (var k = 0; k < its.length; k++) { its[k].checked = cab.checked; }
                }
                actualizar();
            });
        })(cabeceras[c]);
    }
    var items = raiz.querySelectorAll('.mp-i');
    for (var q = 0; q < items.length; q++) { items[q].addEventListener('change', actualizar); }


    // La vista previa no se puede seleccionar ni copiar (disuasión: el documento limpio es el PDF)
    var vistaCaja = raiz.querySelector ? raiz.querySelector('.generador-vista') : null;
    if (vistaCaja && vistaCaja.addEventListener) {
        ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'].forEach(function (ev) {
            vistaCaja.addEventListener(ev, function (e) { e.preventDefault(); });
        });
    }

    $('mp-fecha').value = fechaHoy();
    ['mp-ciudad', 'mp-fecha', 'mp-inst', 'mp-instdir', 'mp-tipo', 'mp-quien', 'mp-nombre', 'mp-tipodoc', 'mp-numero', 'mp-dir', 'mp-correo', 'mp-tel',
        'mp-desde', 'mp-hasta', 'mp-extra', 'mp-pac-nombre', 'mp-pac-doc', 'mp-parentesco', 'mp-fallec', 'mp-electronico'].forEach(function (id) {
        var el = $(id);
        el.addEventListener('input', actualizar);
        el.addEventListener('change', actualizar);
    });
    $('mp-quien').addEventListener('change', mostrarCampos);
    mostrarCampos();
    $('mp-todo').addEventListener('click', function () { marcarTodo(true); });
    $('mp-nada').addEventListener('click', function () { marcarTodo(false); });
    $('mp-imprimir').addEventListener('click', generarPdf);
    $('mp-acepto').addEventListener('change', function () {
        $('mp-imprimir').disabled = !$('mp-acepto').checked;
        if ($('mp-acepto').checked) { $('mp-aviso').textContent = ''; }
    });
    $('mp-imprimir').disabled = !$('mp-acepto').checked;
    actualizar();
})();
