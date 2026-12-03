# -*- coding: utf-8 -*-
"""Genera las páginas de las calculadoras nuevas a partir de la plantilla de calculadora-alimentos.html.

Uso (desde la carpeta del sitio):  python herramientas/generar_calculadora.py

Para agregar una calculadora: añada su entrada en PAGINAS (herramientas/paginas_calculadoras.py), su js/calculadora-*.js y sus muestras
en img/muestras/, y vuelva a ejecutar. El script también agrega la calculadora al índice calculadoras.html y al sitemap.
El menú del sitio enlaza solo al índice («Todas las calculadoras»), así que no hay que tocar los menús.
"""
import glob
import html
import json
import re
import sys

sys.path.insert(0, "herramientas")
sys.stdout.reconfigure(encoding="utf-8")

from paginas_calculadoras import PAGINAS, INDICE  # noqa: E402

BASE = "https://ecosistemaverum.com/"
plantilla = open("calculadora-alimentos.html", encoding="utf-8").read()
L = plantilla.split("\n")


def esc(t):
    return html.escape(t, quote=True)


def pagina(p):
    url = BASE + p["archivo"]
    head = "\n".join(L[:24])
    head = re.sub(r"<title>.*?</title>", lambda m: f"<title>{esc(p['titulo'])}</title>", head)
    head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + esc(p["desc"]), head)
    head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + esc(p["titulo"]), head)
    head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + esc(p["desc"]), head)
    head = head.replace(BASE + "calculadora-alimentos.html", url)

    app = {"@context": "https://schema.org", "@type": "WebApplication", "name": p["nombre"], "url": url, "applicationCategory": "FinanceApplication",
           "operatingSystem": "Web", "inLanguage": "es-CO", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "COP"},
           "description": p["desc"], "publisher": {"@id": BASE + "#organizacion"}}
    faq = {"@context": "https://schema.org", "@type": "FAQPage",
           "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]}
    mig = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Inicio", "item": BASE},
        {"@type": "ListItem", "position": 2, "name": "Calculadoras", "item": BASE + "calculadoras.html"},
        {"@type": "ListItem", "position": 3, "name": p["nombre"], "item": url}]}
    ld = "\n".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False, separators=(",", ":"))}</script>' for x in (app, faq, mig))
    scripts = "\n".join(f'<script src="js/{j}" defer></script>' for j in ["calc-comun.js"] + p.get("extra_js", []) + p["js"])
    cabeza = head + "\n" + ld + "\n" + scripts + "\n" + L[31] + "\n</head>\n"
    cuerpo = "\n".join(L[33:386])

    campos = "\n            ".join(p["campos"])
    portada = f'''<section class="portada">
<div class="contenedor">
    <span class="portada-etiqueta">{p["etiqueta"]}</span>
    <h1>{p["h1"]}</h1>
    <p>{p["intro"]}</p>
</div>
</section>

<section class="seccion seccion-clara">
<div class="contenedor">

    <p class="cp-nota"><strong>Referencia, no un dictamen.</strong> Esta calculadora entrega una referencia. La responsabilidad por la exactitud del resultado para su caso concreto y por el uso que se haga de él es del usuario final: verifique los datos, las normas y las tasas vigentes y, de ser necesario, consulte a un profesional.</p>

    <div id="calculadora-{p["prefijo"]}" class="generador">
        <div class="generador-form">
            {campos}
        </div>
        <div class="generador-acciones">
            <button type="button" id="{p["prefijo"]}-calcular" class="boton boton-oro">Calcular</button>
            <span id="{p["prefijo"]}-error" class="generador-aviso" role="alert"></span>
        </div>
        <div id="{p["prefijo"]}-resultado" class="generador-vista" hidden></div>
    </div>

'''
    a = plantilla.index('<div class="pdf-bloque">')
    b = plantilla.index('<div class="seccion-titulo" style="margin-top:42px"><div class="linea-oro"></div><h2>Cómo se calcula')
    pdf = plantilla[a:b]
    pdf = re.sub(r"<li><strong>Los datos de la liquidación</strong>.*?</li>", lambda m: "<li>" + p["bullet2"] + "</li>", pdf, count=1, flags=re.S)
    pdf = pdf.replace("la tabla mes a mes", "el detalle").replace("tabla mes a mes", "detalle")

    tarjetas = "\n".join(f'        <div class="tarjeta"><h3>{esc(t)}</h3><p>{esc(d)}</p></div>' for t, d in p["como"])
    preguntas = "\n".join(f'    <details class="pregunta"><summary>{esc(q)}</summary><p>{esc(r)}</p></details>' for q, r in p["faq"])
    como = f'''<div class="seccion-titulo" style="margin-top:42px"><div class="linea-oro"></div><h2>Cómo se calcula</h2></div>
    <div class="rejilla rejilla-3">
{tarjetas}
    </div>
    <p style="margin-top:18px">{esc(p["cierre"])}</p>
    <div class="seccion-titulo" style="margin-top:42px"><div class="linea-oro"></div><h2>Preguntas frecuentes</h2></div>
{preguntas}
    </div>
'''
    figs = "".join(
        f'<figure><img src="img/muestras/muestra-{p["slug_imgs"]}-{i + 1}.jpg" alt="{esc(p["alts"][i])}" width="765" height="990" loading="lazy" draggable="false">'
        f'<figcaption>{esc(p["caption"][i])}</figcaption></figure>' for i in range(p["imgs"]))
    vea = " y la de ".join(f'<a href="{h}">{t}</a>' for h, t in p["vea"])
    vista = f'''    <div class="pdf-vista">
    <div class="muestra-pdf">{figs}</div>
    <p class="muestra-nota"><em>Ejemplo con datos ficticios, solo para ilustrar el formato.</em></p>
    </div>
    </div>
    <p>Vea también la {vea}. Para revisar el caso: <a href="medico-y-abogado-colombia.html">médico y abogado en Colombia</a>.</p>
    <p>Este cálculo es una muestra de lo que hace <a href="verumia.html">VerumIA</a>, el asistente jurídico con IA para abogados y peritos, que genera el cálculo con su memoria y su detalle.</p>

</div>
</section>

'''
    resto = "\n".join(L[463:])
    return cabeza + cuerpo + "\n" + portada + pdf + como + vista + resto


for p in PAGINAS:
    open(p["archivo"], "w", encoding="utf-8").write(pagina(p))
    print("escrita", p["archivo"])

# Índice de calculadoras
idx = open("calculadoras.html", encoding="utf-8").read()
for h, (cat, nom, desc) in INDICE.items():
    if f'href="{h}"' in idx:
        continue
    tarj = f'''        <div class="tarjeta tarjeta-calculadora" style="display:flex;flex-direction:column">
            <div class="tarjeta-icono"><svg><use href="#i-calculadora"></use></svg></div>
            <span class="sub-etiqueta" style="display:block">{cat}</span>
            <h3>{nom}</h3>
            <p>{desc}</p>
            <div class="generador-acciones" style="margin-top:auto;padding-top:14px"><a class="boton boton-oro" href="{h}">Abrir calculadora</a></div>
        </div>
'''
    marca = '    </div>\n    <p style="margin-top:28px;font-size:.9rem'
    assert marca in idx
    idx = idx.replace(marca, tarj + marca, 1)
    parte = json.dumps({"@type": "WebApplication", "name": nom, "url": BASE + h}, ensure_ascii=False, separators=(",", ":"))
    idx = re.sub(r'("hasPart":\[.*?\])\}</script>', lambda m: m.group(1)[:-1] + "," + parte + "]}</script>", idx, count=1, flags=re.S)
open("calculadoras.html", "w", encoding="utf-8").write(idx)

# Sitemap
s = open("sitemap.xml", encoding="utf-8").read()
for h in INDICE:
    if h not in s:
        s = s.replace("</urlset>", f"  <url><loc>{BASE}{h}</loc><lastmod>2026-12-02</lastmod></url>\n</urlset>")
open("sitemap.xml", "w", encoding="utf-8").write(s)
print("indice y sitemap al dia;", len(glob.glob("calculadora-*.html")), "calculadoras")
