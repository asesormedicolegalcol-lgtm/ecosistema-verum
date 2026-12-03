# -*- coding: utf-8 -*-
"""Contenido de las calculadoras generadas con herramientas/generar_calculadora.py."""


def campo(i, etiqueta, ctrl, extra=""):
    return f'<div class="campo"{extra}><label for="{i}">{etiqueta}</label>{ctrl}</div>'


def campo_completo(i, etiqueta, ctrl):
    return f'<div class="campo completo"><label for="{i}">{etiqueta}</label>{ctrl}</div>'


def entrada(i, ph="", tipo="", modo=""):
    return (f'<input id="{i}"' + (f' type="{tipo}"' if tipo else "") + (f' inputmode="{modo}"' if modo else "")
            + (f' placeholder="{ph}"' if ph else "") + ">")


def seleccion(i, ops):
    return f'<select id="{i}">' + "".join(f'<option value="{v}">{t}</option>' for v, t in ops) + "</select>"


PREGUNTA_FINAL = ("¿Esto es asesoría jurídica?", "No. Es una referencia. Para revisar su caso, escriba por WhatsApp con los documentos.")

PAGINAS = [
    dict(
        archivo="calculadora-vencimiento-terminos-libertad.html", prefijo="cl", js=["calculadora-libertad.js"],
        nombre="Calculadora de vencimiento de términos para libertad", slug_imgs="libertad", imgs=1,
        titulo="Calculadora de vencimiento de términos para libertad (art. 317 Ley 906)",
        desc=("Calcule gratis cuándo vence el término de libertad por vencimiento de términos del art. 317 de la Ley 906 de 2004: 60, 120 y 150 días "
              "calendario, duplicación del parágrafo 1 y maniobras dilatorias. Referencia."),
        etiqueta="Herramienta gratuita · Derecho penal · Ley 906 de 2004, art. 317",
        h1="Calculadora de <em>vencimiento de términos</em> para libertad",
        intro=("Cuente los días de las causales del art. 317 que se miden por términos (numerales 4, 5 y 6) y conozca la fecha en que vence. Las demás causales (pena cumplida, preclusión, absolución, principio de oportunidad o acuerdo) no dependen de días. El cálculo se hace en su navegador: "
               "ningún dato sale de su equipo."),
        campos=[
            campo_completo("cl-causal", "¿Qué término quiere contar? (causales del art. 317 que se miden en días)", seleccion("cl-causal", [
                ("imputacion", "Imputación a escrito de acusación: 60 días"),
                ("acusacion", "Escrito de acusación a inicio del juicio: 120 días"),
                ("juicio", "Inicio del juicio a lectura de fallo: 150 días")])),
            campo("cl-hito", "Fecha en que empieza a contarse el término", entrada("cl-hito", tipo="date")),
            campo("cl-corte", "Fecha de corte", entrada("cl-corte", tipo="date")),
            campo("cl-amp", "¿Se duplican los términos (parágrafo 1)?", seleccion("cl-amp", [
                ("no", "No"),
                ("si", "Sí: justicia especializada, 3 o más imputados o acusados, corrupción, Título IV del Libro Segundo, art. 103A o feminicidio")])),
            '<div class="campo" id="cl-desc-campo"><label for="cl-desc">Días por maniobras dilatorias de la defensa (parágrafo 3)</label>'
            + entrada("cl-desc", "Ej. 0", "number", "numeric") + "</div>",
        ],
        bullet2="<strong>Los datos del cómputo</strong>: causal, fecha de inicio del término, duplicación y días descontados.",
        como=[
            ("Término de cada causal", "Num. 4: 60 días desde la imputación sin que se presente el escrito de acusación o se pida la preclusión. Num. 5: 120 días desde el escrito de acusación sin que haya empezado el juicio. Num. 6: 150 días desde el inicio del juicio sin audiencia de lectura de fallo."),
            ("Duplicación y descuentos", "El parágrafo 1 incrementa los términos «por el mismo término inicial» en los casos que enumera. En las causales 5 y 6 no se cuentan los días de maniobras dilatorias del acusado o su defensor (parágrafo 3)."),
            ("Fecha de vencimiento", "Se suman los días calendario a la fecha de inicio. Si la fecha de corte es posterior al vencimiento, el término está vencido; si no, se muestran los días restantes."),
        ],
        cierre=("El texto aplicado es el del art. 317 modificado por la Ley 2477 de 2025 (julio de 2025). Quien decide si procede la libertad es el juez: "
                "se restablecen los términos en los casos del parágrafo 2 y puede haber causas de fuerza mayor. No cubre el art. 317A (grupos delictivos y armados organizados)."),
        faq=[
            ("¿Cuántos días son los términos del art. 317?", "Con el texto vigente: 60 días de la imputación al escrito de acusación, 120 del escrito de acusación al inicio del juicio y 150 del inicio del juicio a la lectura de fallo, en días calendario. Se duplican en los casos del parágrafo 1."),
            ("¿Se cuentan días hábiles o calendario?", "Esta calculadora cuenta días calendario, que es como suele aplicarse el término para la libertad. Verifique el criterio de su despacho."),
            ("¿Qué son las maniobras dilatorias?", "Son actuaciones del acusado o su defensa que impiden iniciar o terminar la audiencia de juicio; los días empleados en ellas no se cuentan en las causales 5 y 6. Cuáles días son atribuibles a maniobras dilatorias lo decide el juez: aquí solo puede indicarlos usted."),
            PREGUNTA_FINAL,
        ],
        caption=["Resultado y memoria de cálculo"],
        alts=["Ejemplo de PDF de VerumIA con el vencimiento de términos para libertad: datos, resultado y memoria de cálculo"],
        vea=[("calculadora-libertad-condicional-redencion.html", "calculadora de libertad condicional y redención de pena")],
    ),
    dict(
        archivo="calculadora-libertad-condicional-redencion.html", prefijo="cs", js=["calculadora-subrogados.js"],
        nombre="Calculadora de libertad condicional y redención de pena", slug_imgs="subrogados", imgs=1,
        titulo="Calculadora de libertad condicional y redención de pena (art. 64 Código Penal)",
        desc=("Calcule gratis si se cumple el requisito de tiempo de la libertad condicional (3/5 partes de la pena, art. 64 del Código Penal) "
              "sumando la redención por trabajo, estudio o enseñanza. Referencia."),
        etiqueta="Herramienta gratuita · Derecho penal · Código Penal art. 64 · Ley 65 de 1993",
        h1="Calculadora de <em>libertad condicional</em> y redención de pena",
        intro=("Sume el tiempo en prisión y los días redimidos por trabajo, estudio o enseñanza y vea si se cumplen las tres quintas partes de la pena. "
               "El cálculo se hace en su navegador: ningún dato sale de su equipo."),
        campos=[
            campo("cs-meses", "Pena impuesta: meses", entrada("cs-meses", "Ej. 60", "number", "numeric")),
            campo("cs-dias", "Pena impuesta: días adicionales", entrada("cs-dias", "Ej. 0", "number", "numeric")),
            campo("cs-ini", "Privado de la libertad desde", entrada("cs-ini", tipo="date")),
            campo("cs-corte", "Fecha de corte", entrada("cs-corte", tipo="date")),
            campo("cs-trabajo", "Días de trabajo redimibles", entrada("cs-trabajo", "Ej. 200", "number", "numeric")),
            campo("cs-estudio", "Días de estudio redimibles", entrada("cs-estudio", "Ej. 100", "number", "numeric")),
            campo("cs-ensenanza", "Horas de enseñanza a otros internos", entrada("cs-ensenanza", "Ej. 0", "number", "numeric")),
        ],
        bullet2="<strong>Los datos de la pena</strong>: tiempo cumplido, días redimidos y fracción requerida.",
        como=[
            ("Tiempo requerido", "El art. 64 del Código Penal (texto de la Ley 1709 de 2014) exige haber cumplido las tres quintas partes (3/5) de la pena. Aquí la pena se pasa a días con el mes de 30 días y se multiplica por 3/5."),
            ("Redención de pena", "Se abona un día de pena por cada dos días de trabajo (Ley 65 de 1993, art. 82) o de estudio (art. 97); en la enseñanza, cada cuatro horas cuentan como un día de estudio (art. 98). El juez de ejecución de penas reconoce solo lo que se evalúe y apruebe."),
            ("Resultado", "Tiempo físico más días redimidos, comparado con el 3/5 de la pena. Si falta tiempo, se estima la fecha en que se cumpliría sin redimir más días."),
        ],
        cierre=("El tiempo es solo uno de los requisitos: el art. 64 también exige adecuado desempeño y comportamiento en el tratamiento penitenciario, "
                "arraigo familiar y social, y reparación a la víctima o aseguramiento de su pago, y puede haber delitos que excluyan subrogados. Verifique su caso con un profesional."),
        faq=[
            ("¿Cuánto tiempo se necesita para la libertad condicional?", "Con el texto vigente del art. 64 del Código Penal, haber cumplido las tres quintas partes de la pena, además de los otros requisitos del artículo."),
            ("¿Cómo se redime la pena?", "Dos días de trabajo o de estudio abonan un día de pena. La enseñanza se asimila al estudio a razón de cuatro horas por día. La redención la concede el juez de ejecución de penas según la evaluación y la conducta."),
            ("¿Por qué el mes se cuenta de 30 días?", "Es una simplificación para pasar la pena a días. Cada despacho puede computarla de forma distinta: verifique cómo lo hace el suyo."),
            PREGUNTA_FINAL,
        ],
        caption=["Resultado y memoria de cálculo"],
        alts=["Ejemplo de PDF de VerumIA con la libertad condicional y la redención de pena: datos, resultado y memoria de cálculo"],
        vea=[("calculadora-vencimiento-terminos-libertad.html", "calculadora de vencimiento de términos para libertad")],
    ),
    dict(
        archivo="calculadora-propiedad-horizontal.html", prefijo="ph", js=["calculadora-ph.js"], extra_js=["datos-mesadas.js", "abonos-ui.js"],
        nombre="Calculadora de mora en propiedad horizontal", slug_imgs="propiedad-horizontal", imgs=2,
        titulo="Calculadora de mora de cuotas de administración en propiedad horizontal",
        desc=("Calcule gratis los intereses de mora de las cuotas de administración impagas (Ley 675 de 2001, art. 30): una y media veces el interés "
              "bancario corriente, cuota por cuota y con abonos. Referencia."),
        etiqueta="Herramienta gratuita · Propiedad horizontal · Ley 675 de 2001, art. 30",
        h1="Calculadora de <em>mora</em> en propiedad horizontal",
        intro=("Liquide los intereses de mora de las cuotas de administración impagas, cada una desde su vencimiento y con abonos. "
               "El cálculo se hace en su navegador: ningún dato sale de su equipo."),
        campos=[
            campo("ph-cuota", "Valor de la cuota de administración mensual, en pesos", entrada("ph-cuota", "Ej. 350.000", modo="numeric")),
            campo("ph-dia", "Día del mes en que vence la cuota (1 a 28)", entrada("ph-dia", "Ej. 10", "number", "numeric")),
            campo("ph-mes", "Primer mes impago", entrada("ph-mes", tipo="month")),
            campo("ph-corte", "Fecha de corte", entrada("ph-corte", tipo="date")),
            campo("ph-modo", "Tasa de mora", seleccion("ph-modo", [
                ("legal", "Máximo legal (1,5 × interés corriente)"),
                ("manual", "Tasa menor de la asamblea")])),
            '<div class="campo" id="ph-c-ea"><label for="ph-ea">Tasa efectiva anual aprobada, en %</label>' + entrada("ph-ea", "Ej. 18", modo="decimal") + "</div>",
            campo("ph-extra-valor", "Cuota extraordinaria, en pesos (opcional)", entrada("ph-extra-valor", "Ej. 500.000", modo="numeric")),
            campo("ph-extra-fecha", "Vencimiento de la cuota extraordinaria", entrada("ph-extra-fecha", tipo="date")),
            '<div class="campo completo"><label for="ph-abonos">Abonos recibidos (opcional): agregue uno por cada pago</label>'
            '<textarea id="ph-abonos" rows="3" placeholder="2026-06-15 1000000"></textarea></div>',
        ],
        bullet2="<strong>Los datos de la liquidación</strong> y la mora de cada cuota con su fecha de vencimiento y sus intereses.",
        como=[
            ("Mora por cuota", "Cada cuota vencida e impaga causa su propia mora desde su fecha de vencimiento. El art. 30 de la Ley 675 de 2001 fija el interés de mora en una y media veces el interés bancario corriente certificado, salvo que la asamblea fije uno inferior."),
            ("Tasa", "Con el máximo legal se usa, mes a mes, el interés bancario corriente certificado multiplicado por 1,5. Si elige una tasa de la asamblea, se aplica constante y se avisa si supera el máximo legal."),
            ("Abonos", "Cada abono se aplica primero a los intereses y luego al capital, empezando por la cuota más antigua (Código Civil, art. 1653)."),
        ],
        cierre=("Solo se calcula el interés de mora que permite la ley; no se suman sanciones adicionales del reglamento de propiedad horizontal, porque sería "
                "una doble sanción por el mismo incumplimiento (punto discutido). Las tasas certificadas están cargadas desde 2015."),
        faq=[
            ("¿Cuánto es el interés de mora de las cuotas de administración?", "Una y media veces el interés bancario corriente certificado por la Superintendencia Financiera (antes Superintendencia Bancaria), salvo que la asamblea haya fijado uno inferior (Ley 675 de 2001, art. 30)."),
            ("¿Cada cuota corre su mora por separado?", "Sí: cada cuota vencida causa mora desde su propio vencimiento, y los abonos se imputan primero a intereses y luego a capital, de la cuota más antigua a la más reciente."),
            ("¿Se pueden cobrar además multas del reglamento?", "Es un punto discutido: sumar una sanción del reglamento al interés de mora puede ser una doble sanción por el mismo incumplimiento. Esta herramienta no las suma; verifique su caso."),
            PREGUNTA_FINAL,
        ],
        caption=["Página 1: datos y mora por cuota", "Página 2: mora por cuota (continuación)"],
        alts=["Ejemplo de PDF de VerumIA con la mora de cuotas de administración: datos y tabla por cuota",
              "Ejemplo de PDF de VerumIA con la mora por cuota de administración, continuación"],
        vea=[("calculadora-intereses-moratorios.html", "calculadora de intereses moratorios"), ("calculadora-alimentos.html", "calculadora de alimentos atrasados")],
    ),
    dict(
        archivo="calculadora-depreciacion.html", prefijo="dp", js=["calculadora-depreciacion.js"],
        nombre="Calculadora de depreciación en línea recta", slug_imgs="depreciacion", imgs=1,
        titulo="Calculadora de depreciación en línea recta de un bien",
        desc=("Calcule gratis la depreciación en línea recta de un bien: depreciación mensual y anual, acumulada y valor en libros, con valor residual. "
              "Referencia contable, no avalúo comercial."),
        etiqueta="Herramienta gratuita · Contabilidad e inventarios · Estatuto Tributario arts. 134 a 137",
        h1="Calculadora de <em>depreciación</em> en línea recta",
        intro=("Reparta el costo de un bien en partes iguales sobre su vida útil y conozca su valor en libros a una fecha. "
               "El cálculo se hace en su navegador: ningún dato sale de su equipo."),
        campos=[
            campo("dp-valor", "Valor de adquisición, en pesos", entrada("dp-valor", "Ej. 10.000.000", modo="numeric")),
            campo("dp-residual", "Valor residual al final de la vida útil, en pesos (opcional)", entrada("dp-residual", "Ej. 1.000.000", modo="numeric")),
            campo("dp-tipo", "Tipo de bien (rellena la vida útil con la tasa fiscal por defecto)", seleccion("dp-tipo", [
                ("", "Otro: escribo la vida útil"),
                ("construcciones", "Construcciones y edificaciones (2,22 % anual)"),
                ("maquinaria", "Maquinaria y equipos (10 %)"),
                ("muebles", "Muebles y enseres (10 %)"),
                ("transporte", "Flota y equipo de transporte terrestre (10 %)"),
                ("medico", "Equipo médico científico (12,5 %)"),
                ("computacion", "Equipo de computación (20 %)"),
                ("comunicacion", "Equipo de comunicación (20 %)")])),
            campo("dp-vida", "Vida útil, en años", entrada("dp-vida", "Ej. 10", "number", "decimal")),
            campo("dp-adq", "Fecha de adquisición", entrada("dp-adq", tipo="date")),
            campo("dp-corte", "Fecha de corte", entrada("dp-corte", tipo="date")),
        ],
        bullet2="<strong>Los datos del bien</strong>: valor de adquisición, valor residual, vida útil y fechas.",
        como=[
            ("Depreciación mensual", "(Valor de adquisición − valor residual) ÷ meses de vida útil. Es el método de línea recta: la misma cuota cada mes."),
            ("Acumulada y valor en libros", "La depreciación mensual se multiplica por los meses transcurridos hasta la fecha de corte (mes de 30 días) sin pasar de la vida útil. El valor en libros es el costo menos lo depreciado, sin bajar del valor residual."),
            ("Tasas fiscales", "Para el impuesto de renta, la tasa anual deducible no puede superar las máximas que fije el Gobierno; si no hay reglamento, el parágrafo 1 del art. 137 del Estatuto Tributario trae tasas por defecto, que el selector usa para sugerir la vida útil."),
        ],
        cierre=("Es una referencia contable: no es un avalúo comercial y el valor de mercado del bien puede ser muy distinto. Los métodos de depreciación para quienes "
                "llevan contabilidad son los de la técnica contable (art. 134 del Estatuto Tributario); verifique las tasas máximas vigentes."),
        faq=[
            ("¿Qué es la depreciación en línea recta?", "Es repartir el costo del bien, menos su valor residual, en partes iguales durante su vida útil."),
            ("¿Sirve como avalúo del bien?", "No. El valor en libros es un dato contable; el valor comercial depende del mercado y del estado del bien. Para un avalúo se necesita un perito."),
            ("¿Qué tasa de depreciación se acepta para el impuesto de renta?", "La que corresponda según la técnica contable, sin exceder las tasas máximas que determine el Gobierno; el art. 137 del Estatuto Tributario trae tasas por defecto si no hay reglamento. Verifique la norma vigente."),
            ("¿Esto es asesoría jurídica o contable?", "No. Es una referencia. Para revisar su caso, escriba por WhatsApp con los documentos."),
        ],
        caption=["Resultado y memoria de cálculo"],
        alts=["Ejemplo de PDF de VerumIA con la depreciación de un bien: datos, resultado y memoria de cálculo"],
        vea=[("calculadora-valor-presente-neto.html", "calculadora de valor presente neto")],
    ),
    dict(
        archivo="calculadora-valor-presente-neto.html", prefijo="vp", js=["calculadora-vpn.js"],
        nombre="Calculadora de valor presente neto y TIR", slug_imgs="vpn", imgs=2,
        titulo="Calculadora de valor presente neto (VPN) y TIR",
        desc=("Calcule gratis el valor presente neto y la tasa interna de retorno de un flujo de caja, con período 0 y tasa de descuento anual o mensual. "
              "Referencia de matemática financiera."),
        etiqueta="Herramienta gratuita · Matemática financiera · Peritajes y liquidaciones",
        h1="Calculadora de <em>valor presente neto</em> y TIR",
        intro=("Lleve un flujo de caja a valor presente con la tasa de descuento que elija y conozca su tasa interna de retorno. "
               "El cálculo se hace en su navegador: ningún dato sale de su equipo."),
        campos=[
            '<div class="campo completo"><label for="vp-flujos">Flujos de caja: uno por línea; el primero es el período 0 (las salidas van en negativo)</label>'
            '<textarea id="vp-flujos" rows="6" placeholder="-10000000&#10;3000000&#10;4000000&#10;5000000&#10;2000000"></textarea></div>',
            campo("vp-tasa", "Tasa de descuento, en % efectiva anual", entrada("vp-tasa", "Ej. 12", modo="decimal")),
            campo("vp-per", "Cada línea corresponde a un", seleccion("vp-per", [("anual", "Año"), ("mensual", "Mes")])),
        ],
        bullet2="<strong>Los datos del flujo</strong> y la tabla período a período con su factor de descuento.",
        como=[
            ("Valor presente neto", "VPN = suma de cada flujo dividido por (1 + i) elevado al período. El período 0 no se descuenta; el período n se descuenta n períodos."),
            ("Tasa por período", "Si cada línea es un año, se usa la tasa anual. Si es un mes, la tasa efectiva anual se convierte a mensual como (1 + tasa)^(1/12) − 1."),
            ("TIR", "Es la tasa que hace el VPN igual a cero, calculada por bisección. No existe si el flujo no cambia de signo."),
        ],
        cierre=("Es matemática financiera estándar, sin norma de por medio: la tasa de descuento la elige y la justifica quien presenta el cálculo "
                "(por ejemplo, un perito en su dictamen). Esta herramienta no la valida."),
        faq=[
            ("¿Qué tasa de descuento debo usar?", "La que corresponda al costo de oportunidad o la que fije el contrato, la ley o su perito; debe justificarse. La herramienta no la valida."),
            ("¿Por qué el período 0 no se descuenta?", "Porque es el momento inicial: el flujo de ese momento ya está en valor presente."),
            ("¿Cuándo no existe la TIR?", "Cuando todos los flujos tienen el mismo signo, o cuando no hay una tasa en el rango razonable que haga el VPN igual a cero."),
            ("¿Esto es asesoría?", "No. Es una referencia. Para revisar su caso, escriba por WhatsApp con los documentos."),
        ],
        caption=["Página 1: datos y resultado", "Página 2: período a período"],
        alts=["Ejemplo de PDF de VerumIA con el valor presente neto: datos y resultado",
              "Ejemplo de PDF de VerumIA con el valor presente neto período a período"],
        vea=[("calculadora-depreciacion.html", "calculadora de depreciación"), ("calculadora-intereses-moratorios.html", "calculadora de intereses moratorios")],
    ),
]

INDICE = {
    "calculadora-vencimiento-terminos-libertad.html": ("Penal", "Vencimiento de términos para libertad", "Fecha de vencimiento de las causales 4, 5 y 6 del art. 317 de la Ley 906: 60, 120 y 150 días."),
    "calculadora-libertad-condicional-redencion.html": ("Penal", "Libertad condicional y redención de pena", "Requisito de tiempo de las 3/5 partes de la pena, sumando días redimidos por trabajo, estudio o enseñanza."),
    "calculadora-propiedad-horizontal.html": ("Propiedad horizontal", "Mora en propiedad horizontal", "Intereses de mora de las cuotas de administración, cuota por cuota y con abonos (Ley 675, art. 30)."),
    "calculadora-depreciacion.html": ("Contabilidad", "Depreciación en línea recta", "Depreciación mensual, acumulada y valor en libros de un bien, con valor residual."),
    "calculadora-valor-presente-neto.html": ("Matemática financiera", "Valor presente neto y TIR", "Lleve un flujo de caja a valor presente y conozca su tasa interna de retorno."),
}
