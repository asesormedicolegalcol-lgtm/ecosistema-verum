/* Generador de la solicitud de historia clínica (derecho de petición).
   Todo ocurre en el navegador: los datos escritos no se envían a ningún servidor.
   Cada copia impresa o descargada lleva el pie de VerumIA. */
(function () {
    'use strict';
    var raiz = document.getElementById('modelo-peticion');
    if (!raiz) { return; }

    var URL_VERUMIA = 'https://ecosistemaverum.com/verumia.html';
    var CORREO = 'edmlegal.especializados@gmail.com';
    var TEL = '+57 320 241 3579';
    var URL_WA = 'https://wa.me/573202413579';
    var PIE = 'Documento elaborado con VerumIA, el asistente jurídico con IA para abogados y peritos. ecosistemaverum.com/verumia.html';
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

    // Devuelve el documento como lista de bloques {t: 'p'|'h'|'li'|'doc'|'sub', x: texto}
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
        b.push({ t: 'p', x: '<b>Asunto:</b> Derecho de petición: solicitud de copia de la historia clínica.', html: true });

        var calidad = '';
        var sujeto = 'mi historia clínica';
        var atendido = 'Fui atendido(a)';
        if (quien === 'menor') {
            calidad = ', en calidad de ' + parentesco + ' de ' + pacNombre + ' (documento ' + pacDoc + ')';
            sujeto = 'la historia clínica de mi menor hijo(a) ' + pacNombre;
            atendido = 'El paciente ' + pacNombre + ' fue atendido(a)';
        } else if (quien === 'fallecido') {
            calidad = ', en calidad de ' + parentesco + ' de ' + pacNombre + ' (documento ' + pacDoc + ')' + (fechaFallec ? ', fallecido(a) el ' + fechaFallec : ', fallecido(a)');
            sujeto = 'la historia clínica de ' + pacNombre;
            atendido = 'El paciente ' + pacNombre + ' fue atendido(a)';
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
        if (quien === 'fallecido') {
            b.push({ t: 'li', x: 'Copia del registro civil que acredita el parentesco.' });
            b.push({ t: 'li', x: 'Copia del registro de defunción.' });
        }

        b.push({ t: 'h', x: 'NOTIFICACIONES' });
        var notif = 'Para efecto de notificaciones, manifiesto la dirección ' + dir;
        if (correo) { notif += ', el correo electrónico ' + correo + ' (autorizo las notificaciones electrónicas)'; }
        if (tel) { notif += ' y el teléfono ' + tel; }
        b.push({ t: 'p', x: notif + '.' });
        b.push({ t: 'p', x: 'Quedo atento(a) a su respuesta dentro de los términos que fija la ley.' });
        b.push({ t: 'p', x: 'Atentamente,' });
        b.push({ t: 'p', x: '<br><br>______________________________<br>' + esc(nombre) + '<br>' + esc(tipoDoc) + ' No. ' + esc(numero), html: true });
        return b;
    }

    function aHtml(bloques) {
        var out = [];
        var enLista = false;
        var n = 0;
        bloques.forEach(function (bl) {
            var texto = bl.html ? bl.x : esc(bl.x);
            if (bl.t === 'li') {
                if (!enLista) { out.push('<ol start="' + (n + 1) + '">'); enLista = true; }
                n += 1;
                out.push('<li>' + texto + '</li>');
                return;
            }
            if (enLista) { out.push('</ol>'); enLista = false; }
            if (bl.t === 'doc' || bl.t === 'sub') {
                out.push('<p class="' + bl.t + '">' + texto + '</p>');
                return;
            }
            if (bl.t === 'h') { n = 0; }
            out.push(bl.t === 'h' ? '<h3>' + texto + '</h3>' : '<p>' + texto + '</p>');
        });
        if (enLista) { out.push('</ol>'); }
        return out.join('\n');
    }

    function aTexto(bloques) {
        var n = 0;
        return bloques.map(function (bl) {
            var t = bl.html ? bl.x.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '') : bl.x;
            if (bl.t === 'h') { n = 0; return '\n' + t; }
            if (bl.t === 'li') { n += 1; return n + '. ' + t; }
            if (bl.t === 'sub') { return '      ' + t; }
            if (bl.t === 'doc') { return '   ' + t; }
            return t;
        }).join('\n');
    }

    function contactoHtml() {
        return '<a href="' + URL_VERUMIA + '">ecosistemaverum.com/verumia.html</a> &middot; ' +
            '<a href="mailto:' + CORREO + '">' + CORREO + '</a> &middot; ' +
            'WhatsApp <a href="' + URL_WA + '">' + TEL + '</a>';
    }

    function documentoCompleto(cuerpo) {
        var estilo = 'body{font-family:Georgia,"Times New Roman",serif;font-size:12pt;line-height:1.5;color:#000;margin:0}' +
            'h3{font-size:12pt;margin:16px 0 6px;letter-spacing:.5px}p{margin:0 0 10px;text-align:justify}ol{margin:0 0 10px 18px;padding:0}li{margin-bottom:6px;text-align:justify}' +
            'p.doc{margin:0 0 3px 26px;font-weight:bold;text-align:left}p.sub{margin:0 0 2px 52px;text-align:left}' +
            'a{color:#0b3a7a;text-decoration:none}' +
            '.cab,.pie{font:8.5pt Arial,sans-serif;color:#333;text-align:center;line-height:1.35}' +
            '.cab{padding:0 0 6px;border-bottom:1.5px solid #b08d1e}.cab strong{font-size:10pt;color:#0b1f3b}' +
            '.pie{padding-top:6px;border-top:1px solid #888}.pie .aviso{margin-top:3px;color:#555}' +
            '@page{size:letter;margin:1.4cm 1.8cm}' +
            '@media print{.cab{position:fixed;top:0;left:0;right:0;background:#fff}.pie{position:fixed;left:0;right:0;bottom:0;background:#fff}.cuerpo{padding:1.9cm 0 3.2cm}}' +
            '@media screen{.cuerpo{padding:24px 40px}}';
        var cab = '<div class="cab"><strong>VerumIA</strong> &middot; asistente jur&iacute;dico con IA para abogados y peritos<br>' + contactoHtml() + '</div>';
        var pie = '<div class="pie">' + esc(PIE) + '<br>' + contactoHtml() + '<div class="aviso">' + esc(AVISO) + '</div></div>';
        return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Solicitud de historia clínica</title><style>' + estilo + '</style></head><body>' +
            cab + '<div class="cuerpo">' + cuerpo + '</div>' + pie + '</body></html>';
    }

    function actualizar() {
        $('mp-vista').innerHTML = aHtml(construir());
    }

    function imprimir() {
        if (!$('mp-acepto').checked) {
            $('mp-aviso').textContent = 'Marque la casilla de responsabilidad para imprimir.';
            return;
        }
        $('mp-aviso').textContent = '';
        var marco = document.createElement('iframe');
        marco.setAttribute('aria-hidden', 'true');
        marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
        document.body.appendChild(marco);
        var d = marco.contentWindow.document;
        d.open();
        d.write(documentoCompleto(aHtml(construir())));
        d.close();
        setTimeout(function () {
            marco.contentWindow.focus();
            marco.contentWindow.print();
            setTimeout(function () { document.body.removeChild(marco); }, 2000);
        }, 300);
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

    $('mp-fecha').value = fechaHoy();
    ['mp-ciudad', 'mp-fecha', 'mp-inst', 'mp-instdir', 'mp-tipo', 'mp-quien', 'mp-nombre', 'mp-tipodoc', 'mp-numero', 'mp-dir', 'mp-correo', 'mp-tel',
        'mp-desde', 'mp-hasta', 'mp-extra', 'mp-pac-nombre', 'mp-pac-doc', 'mp-parentesco', 'mp-fallec', 'mp-electronico'].forEach(function (id) {
        var el = $(id);
        el.addEventListener('input', actualizar);
        el.addEventListener('change', actualizar);
    });
    $('mp-todo').addEventListener('click', function () { marcarTodo(true); });
    $('mp-nada').addEventListener('click', function () { marcarTodo(false); });
    $('mp-imprimir').addEventListener('click', imprimir);
    $('mp-acepto').addEventListener('change', function () {
        $('mp-imprimir').disabled = !$('mp-acepto').checked;
        if ($('mp-acepto').checked) { $('mp-aviso').textContent = ''; }
    });
    $('mp-imprimir').disabled = !$('mp-acepto').checked;
    actualizar();
})();
