/* Ventana de la promoción vigente de VerumIA. Solo aparece mientras el servicio de ventas devuelva `promo_hasta`,
   así que empieza y termina sola. Se muestra una vez por visita. */
(function () {
    "use strict";
    var API = "https://verumia-ventas.eduardodelahozm.workers.dev";
    var CLAVE = "promo-vista";

    function yaVista() { try { return sessionStorage.getItem(CLAVE) === "1"; } catch (e) { return false; } }
    function recordar() { try { sessionStorage.setItem(CLAVE, "1"); } catch (e) { /* sin almacenamiento: se repite */ } }

    function fuegos(x, y, radio, color) {
        var rayos = "";
        for (var i = 0; i < 12; i++) {
            var a = i * Math.PI / 6;
            rayos += '<line x1="' + (x + Math.cos(a) * radio * .4).toFixed(1) + '" y1="' + (y + Math.sin(a) * radio * .4).toFixed(1) +
                '" x2="' + (x + Math.cos(a) * radio).toFixed(1) + '" y2="' + (y + Math.sin(a) * radio).toFixed(1) + '"/>';
        }
        return '<g stroke="' + color + '" stroke-width="3" stroke-linecap="round">' + rayos + "</g>";
    }

    var ARTE = '<svg viewBox="0 0 480 220" width="100%" role="img" aria-label="Feliz 2027" style="display:block">' +
        '<rect width="480" height="220" fill="#0b1f3a"/>' +
        fuegos(70, 62, 40, "#e5484d") + fuegos(405, 150, 34, "#30a46c") + fuegos(110, 172, 24, "#e8c547") + fuegos(372, 46, 20, "#e8c547") +
        '<text x="240" y="82" text-anchor="middle" fill="#fff" font-family="Georgia,serif" font-size="44" font-style="italic">¡Feliz</text>' +
        '<text x="240" y="176" text-anchor="middle" fill="#e8c547" font-family="Georgia,serif" font-size="96" font-weight="700">2027!</text>' +
        "</svg>";

    function mostrar(plan) {
        var pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
        var hasta = plan.promo_hasta.split("-").reverse().join("/");
        var descuento = Math.round((1 - plan.pesos / plan.pesos_normal) * 100);
        var destino = document.getElementById("comprar") ? "#comprar" : "verumia.html#comprar";

        var fondo = document.createElement("div");
        fondo.id = "promo-ventana";
        fondo.style.cssText = "position:fixed;inset:0;z-index:300;background:rgba(6,16,34,.78);display:flex;align-items:center;justify-content:center;padding:16px";
        fondo.innerHTML =
            '<div role="dialog" aria-modal="true" aria-label="Promoción de fin de año" style="position:relative;width:min(480px,100%);max-height:100%;overflow:auto;background:#fff;color:#0b1f3a;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.5);text-align:center">' +
                '<div style="position:relative;overflow:hidden">' + ARTE +
                    '<div style="position:absolute;top:30px;left:-62px;width:230px;transform:rotate(-45deg);padding:8px 0;color:#fff;font-weight:800;font-size:1.05rem;letter-spacing:.04em;border-top:5px solid #1f8a4c;border-bottom:5px solid #1f8a4c;background:#c8102e;box-shadow:0 4px 10px rgba(0,0,0,.35)">' + descuento + " % DCTO</div>" +
                "</div>" +
                '<button type="button" aria-label="Cerrar" style="position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#0b1f3a;font-size:1.4rem;line-height:1;cursor:pointer">×</button>' +
                '<div style="padding:18px 22px 22px">' +
                    '<div style="font-size:1.25rem;font-weight:800;line-height:1.25">' + descuento + " % en la licencia anual de VerumIA</div>" +
                    '<div style="margin:10px 0 2px;font-size:1.05rem"><s style="opacity:.6">' + pesos.format(plan.pesos_normal) + "</s></div>" +
                    '<div style="font-size:2.4rem;font-weight:800;color:#c8102e;line-height:1.1">' + pesos.format(plan.pesos) + "</div>" +
                    '<div style="font-size:.85rem;opacity:.75">por equipo, IVA incluido</div>' +
                    '<a href="' + destino + '" style="display:block;margin-top:16px;padding:13px;border-radius:10px;background:#1f8a4c;color:#fff;font-weight:700;text-decoration:none">Aprovechar la promoción</a>' +
                    '<div style="margin-top:10px;font-size:.78rem;opacity:.7">Válida hasta el ' + hasta + " a las 11:59 p. m. (hora de Colombia). Venta individual: 1 o 2 equipos.</div>" +
                "</div>" +
            "</div>";

        function cerrar() {
            fondo.remove();
            document.removeEventListener("keydown", tecla);
        }
        function tecla(e) { if (e.key === "Escape") cerrar(); }

        fondo.addEventListener("click", function (e) { if (e.target === fondo) cerrar(); });
        fondo.querySelector("button").addEventListener("click", cerrar);
        fondo.querySelector("a").addEventListener("click", function (e) {
            cerrar();
            var bloque = document.getElementById("comprar");
            if (bloque) { e.preventDefault(); bloque.scrollIntoView({ behavior: "instant", block: "start" }); }
        });
        document.addEventListener("keydown", tecla);
        document.body.appendChild(fondo);
        fondo.querySelector("a").focus({ preventScroll: true });
        recordar();
    }

    if (yaVista()) return;
    fetch(API + "/v1/precios").then(function (r) { return r.ok ? r.json() : null; }).then(function (datos) {
        var anual = datos && datos.planes && datos.planes.filter(function (p) { return p.id === "anual" && p.promo_hasta; })[0];
        if (anual) mostrar(anual);
    }).catch(function () { /* sin servicio no hay ventana */ });
})();
