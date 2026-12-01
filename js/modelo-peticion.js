/* Generador de la solicitud de historia clínica (derecho de petición).
   Todo ocurre en el navegador: los datos escritos no se envían a ningún servidor.
   Cada copia impresa o descargada lleva el pie de VerumIA. */
(function () {
    'use strict';
    var raiz = document.getElementById('modelo-peticion');
    if (!raiz) { return; }

    var PIE = 'Documento elaborado con VerumIA, el asistente jurídico con IA para abogados y peritos. ecosistemaverum.com/verumia.html';
    var AVISO = 'Modelo orientativo: no constituye asesoría jurídica ni reemplaza la revisión de un abogado.';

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

    // Devuelve el documento como lista de bloques {t: 'p'|'h'|'li', x: texto}
    function construir() {
        var privada = $('mp-tipo').value === 'privada';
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

        var periodo = (desde && hasta) ? 'entre el ' + desde + ' y el ' + hasta
            : (desde ? 'desde el ' + desde : (hasta ? 'hasta el ' + hasta : 'en las fechas [período de atención]'));

        var b = [];
        b.push({ t: 'p', x: ciudad + ', ' + fecha });
        b.push({ t: 'p', x: 'Señores' });
        b.push({ t: 'p', x: inst });
        if (v('mp-instdir')) { b.push({ t: 'p', x: v('mp-instdir') }); }
        b.push({ t: 'p', x: '<b>Asunto:</b> Derecho de petición: solicitud de copia de mi historia clínica completa.', html: true });
        b.push({ t: 'p', x: nombre + ', identificado(a) con ' + tipoDoc + ' No. ' + numero + ', domiciliado(a) en ' + dir +
            ', en ejercicio del derecho de petición consagrado en el artículo 23 de la Constitución Política y reglamentado por la Ley 1755 de 2015, me dirijo a ustedes para solicitar lo siguiente:' });
        b.push({ t: 'h', x: 'HECHOS' });
        b.push({ t: 'li', x: 'Fui atendido(a) en esa institución ' + periodo + '.' });
        if (extra) { b.push({ t: 'li', x: extra }); }
        b.push({ t: 'h', x: 'PETICIÓN' });
        b.push({ t: 'li', x: 'Entregarme copia completa y legible de mi historia clínica correspondiente a las atenciones prestadas ' + periodo +
            ', que incluya registros de ingreso, notas de evolución, órdenes médicas, resultados de exámenes, informes de imágenes diagnósticas, hojas de enfermería, consentimientos informados y epicrisis.' });
        b.push({ t: 'li', x: 'Si algún documento no existe o no puede entregarse, informarme por escrito el motivo.' });
        b.push({ t: 'h', x: 'FUNDAMENTOS DE DERECHO' });
        b.push({ t: 'li', x: 'Constitución Política, artículo 23: derecho de petición.' });
        b.push({ t: 'li', x: 'Ley 1755 de 2015, artículos 13 y 14: derecho de petición y término para resolver las peticiones de documentos e información.' });
        if (privada) {
            b.push({ t: 'li', x: 'Ley 1755 de 2015, artículo 32: derecho de petición ante organizaciones privadas para garantizar los derechos fundamentales.' });
        }
        b.push({ t: 'li', x: 'Ley 1751 de 2015, artículo 10, literal g): derecho a consultar la totalidad de la historia clínica en forma gratuita y a obtener copia de ella.' });
        b.push({ t: 'li', x: 'Resolución 1995 de 1999, artículos 13 y 14: custodia de la historia clínica, entrega de copia al usuario y acceso a ella.' });
        b.push({ t: 'h', x: 'ANEXOS' });
        b.push({ t: 'li', x: 'Copia de mi documento de identidad.' });
        b.push({ t: 'h', x: 'NOTIFICACIONES' });
        var notif = 'Recibiré la respuesta en la dirección ' + dir;
        if (correo) { notif += ', en el correo electrónico ' + correo; }
        if (tel) { notif += ' y en el teléfono ' + tel; }
        b.push({ t: 'p', x: notif + '.' });
        b.push({ t: 'p', x: 'Quedo atento(a) a su respuesta dentro de los términos que fija la ley.' });
        b.push({ t: 'p', x: 'Atentamente,' });
        b.push({ t: 'p', x: '<br><br>______________________________<br>' + esc(nombre) + '<br>' + esc(tipoDoc) + ' No. ' + esc(numero), html: true });
        return b;
    }

    function aHtml(bloques) {
        var out = [];
        var enLista = false;
        bloques.forEach(function (bl) {
            var texto = bl.html ? bl.x : esc(bl.x);
            if (bl.t === 'li') {
                if (!enLista) { out.push('<ol>'); enLista = true; }
                out.push('<li>' + texto + '</li>');
                return;
            }
            if (enLista) { out.push('</ol>'); enLista = false; }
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
            return t;
        }).join('\n');
    }

    function documentoCompleto(cuerpo, paraWord) {
        var estilo = 'body{font-family:Georgia,"Times New Roman",serif;font-size:12pt;line-height:1.5;color:#000;margin:2cm 2cm 3cm}' +
            'h3{font-size:12pt;margin:16px 0 6px;letter-spacing:.5px}p{margin:0 0 10px;text-align:justify}ol{margin:0 0 10px 18px;padding:0}li{margin-bottom:6px;text-align:justify}' +
            '.pie{margin-top:28px;padding-top:8px;border-top:1px solid #888;font:9pt Arial,sans-serif;color:#444;text-align:center}' +
            '@page{size:letter;margin:1.8cm}' +
            (paraWord ? '' : '@media print{.pie{position:fixed;left:0;right:0;bottom:0;background:#fff;margin:0}body{margin:0 0 2.2cm}}');
        var pie = '<div class="pie">' + esc(PIE) + '<br>' + esc(AVISO) + '</div>';
        var cab = paraWord
            ? '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">'
            : '<html lang="es">';
        return '<!DOCTYPE html>' + cab + '<head><meta charset="utf-8"><title>Solicitud de historia clínica</title><style>' + estilo + '</style></head><body>' + cuerpo + pie + '</body></html>';
    }

    function actualizar() {
        $('mp-vista').innerHTML = aHtml(construir());
    }

    function imprimir() {
        var marco = document.createElement('iframe');
        marco.setAttribute('aria-hidden', 'true');
        marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
        document.body.appendChild(marco);
        var d = marco.contentWindow.document;
        d.open();
        d.write(documentoCompleto(aHtml(construir()), false));
        d.close();
        setTimeout(function () {
            marco.contentWindow.focus();
            marco.contentWindow.print();
            setTimeout(function () { document.body.removeChild(marco); }, 2000);
        }, 300);
    }

    function descargar(nombre, tipo, contenido) {
        var blob = new Blob(['﻿', contenido], { type: tipo });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = nombre;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    }

    function copiar() {
        var texto = aTexto(construir()) + '\n\n' + PIE;
        var aviso = $('mp-aviso');
        function listo(ok) { aviso.textContent = ok ? 'Texto copiado.' : 'No se pudo copiar: seleccione el texto de la vista previa.'; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(texto).then(function () { listo(true); }, function () { listo(false); });
        } else { listo(false); }
    }

    $('mp-fecha').value = fechaHoy();
    ['mp-ciudad', 'mp-fecha', 'mp-inst', 'mp-instdir', 'mp-tipo', 'mp-nombre', 'mp-tipodoc', 'mp-numero', 'mp-dir', 'mp-correo', 'mp-tel', 'mp-desde', 'mp-hasta', 'mp-extra'].forEach(function (id) {
        var el = $(id);
        el.addEventListener('input', actualizar);
        el.addEventListener('change', actualizar);
    });
    $('mp-imprimir').addEventListener('click', imprimir);
    $('mp-word').addEventListener('click', function () {
        descargar('solicitud-historia-clinica.doc', 'application/msword', documentoCompleto(aHtml(construir()), true));
    });
    $('mp-copiar').addEventListener('click', copiar);
    actualizar();
})();
