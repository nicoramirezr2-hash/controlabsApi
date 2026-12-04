from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


OUTPUT = Path(__file__).resolve().parents[1] / "output" / "pdf" / "matriz_pruebas_controllabs.pdf"


def cell(value: str, style: ParagraphStyle) -> Paragraph:
    return Paragraph(value, style)


def header_footer(canvas, document):
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#D8E2EF"))
    canvas.line(1.6 * cm, height - 1.25 * cm, width - 1.6 * cm, height - 1.25 * cm)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#52657F"))
    canvas.drawString(1.6 * cm, height - 0.95 * cm, "ControlLabs API - Matriz de pruebas")
    canvas.drawRightString(width - 1.6 * cm, 0.85 * cm, f"Página {document.page}")
    canvas.restoreState()


def test_table(title: str, rows: list[list[str]], styles) -> list:
    title_style = ParagraphStyle(
        f"{title}-heading",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=12,
        textColor=colors.HexColor("#087FBE"),
        spaceBefore=10,
        spaceAfter=5,
    )
    data = [[
        cell("ID", styles["table_header"]),
        cell("Caso / solicitud", styles["table_header"]),
        cell("Resultado esperado", styles["table_header"]),
        cell("Evidencia", styles["table_header"]),
    ]]
    data.extend([[cell(value, styles["table_cell"]) for value in row] for row in rows])
    table = Table(data, colWidths=[1.2 * cm, 6.3 * cm, 5.1 * cm, 4.45 * cm], repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#17324D")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#C9D6E4")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F5F8FB")]),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    return [Paragraph(title, title_style), table, Spacer(1, 0.2 * cm)]


def main():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="title_custom",
            parent=styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=22,
            leading=26,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#17324D"),
            spaceAfter=8,
        )
    )
    styles.add(
        ParagraphStyle(
            name="subtitle_custom",
            parent=styles["Normal"],
            fontSize=10,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#52657F"),
            leading=14,
        )
    )
    styles.add(
        ParagraphStyle(
            name="table_header",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=7.5,
            leading=9,
            textColor=colors.white,
        )
    )
    styles.add(
        ParagraphStyle(
            name="table_cell",
            parent=styles["Normal"],
            fontSize=7.4,
            leading=9.2,
            textColor=colors.HexColor("#1E293B"),
        )
    )
    styles.add(
        ParagraphStyle(
            name="note",
            parent=styles["Normal"],
            fontSize=9,
            leading=13,
            textColor=colors.HexColor("#334155"),
        )
    )

    authentication = [
        ["AUTH-01", "POST <b>/api/v1/auth/login</b> con correo y contraseña válidos.", "200; entrega accessToken, expiresIn=900 y perfil sin hash.", "Verificado en el taller JWT."],
        ["AUTH-02", "GET <b>/api/v1/auth/me</b> con Bearer token válido.", "200; devuelve id, email y rol autenticado.", "Verificado en el taller JWT."],
        ["AUTH-03", "Consultar una ruta protegida sin encabezado Authorization.", "401 Unauthorized.", "Resultado real: HTTP 401."],
        ["AUTH-04", "Iniciar sesión con contraseña incorrecta.", "401 sin revelar si el correo existe.", "Caso preparado para demostración."],
    ]
    loans = [
        ["LOAN-01", "POST <b>/api/v1/loans</b> como GUARDA, con sala e instructor válidos.", "201; guardaId se toma del JWT, no del cuerpo.", "Verificado en el taller JWT."],
        ["LOAN-02", "PUT <b>/api/v1/loans/:id/accept</b> como el instructor asignado.", "200; estado cambia a APROBADO_Y_FIRMADO.", "Resultado real: préstamo 1 aceptado correctamente."],
        ["LOAN-03", "Intentar aceptar préstamo con token de GUARDA.", "403 Forbidden.", "Resultado real: HTTP 403."],
        ["LOAN-04", "Intentar aceptar préstamo con otro INSTRUCTOR.", "403 Forbidden.", "Resultado real: HTTP 403."],
        ["LOAN-05", "GET préstamos con guarda o instructor autenticado.", "Solo obtiene préstamos propios; ADMIN obtiene todos.", "Implementado; listo para demostración."],
    ]
    users = [
        ["USR-01", "GET <b>/api/v1/users</b>.", "200; listado de usuarios sin passwordHash.", "Resultado real: 4 usuarios listados."],
        ["USR-02", "GET <b>/api/v1/users/:id</b> con UUID existente.", "200; detalle del usuario.", "Resultado real: ADMIN consultado correctamente."],
        ["USR-03", "POST <b>/api/v1/users</b> con email, nombre, rol y password válidos.", "201; contraseña se guarda como hash bcrypt.", "Implementado; pendiente crear dato adicional solo si se desea."],
        ["USR-04", "PATCH <b>/api/v1/users/:id</b> con rol, activo o password.", "200; actualiza solo los campos enviados.", "Resultado real: actualización parcial de activo correcta."],
        ["USR-05", "DELETE <b>/api/v1/users/:id</b>.", "200; eliminación lógica: activo=false.", "Implementado; no ejecutado para preservar usuarios de prueba."],
    ]
    environments = [
        ["ENV-01", "GET <b>/api/v1/environments</b>.", "200; lista salas/laboratorios.", "Resultado real: Sala Sistemas 1 listada."],
        ["ENV-02", "POST <b>/api/v1/environments</b> con nombre, bloque y capacidadPcs.", "201; crea ambiente válido.", "Implementado; pendiente crear dato adicional si se desea."],
        ["ENV-03", "PATCH <b>/api/v1/environments/:id</b> con estado o capacidadPcs.", "200; actualiza solo los atributos enviados.", "Resultado real: PATCH de Sala Sistemas 1 correcto."],
    ]
    assets = [
        ["AST-01", "POST <b>/api/v1/assets</b> vinculado a una sala.", "201; equipo creado con identificadores únicos.", "Resultado real: equipo demo creado."],
        ["AST-02", "GET <b>/api/v1/assets?roomId=:uuid</b>.", "200; retorna solo equipos de ese ambiente.", "Resultado real: filtro devolvió 1 equipo."],
        ["AST-03", "PATCH <b>/api/v1/assets/:id</b> con estado=MANTENIMIENTO.", "200; cambia únicamente estado o roomId.", "Resultado real: equipo demo pasó a MANTENIMIENTO."],
    ]
    incidents = [
        ["INC-01", "POST <b>/api/v1/incidents</b> asociado a equipmentId.", "201; novedad creada en estado PENDIENTE.", "Resultado real: incidencia crítica creada."],
        ["INC-02", "POST <b>/api/v1/incidents</b> asociado a roomId.", "201; permite novedad directamente sobre el ambiente.", "Resultado real: incidencia de ambiente creada."],
        ["INC-03", "GET <b>/api/v1/incidents</b>.", "200; historial ordenado por fecha descendente.", "Verificado durante las pruebas de módulos."],
        ["INC-04", "PATCH <b>/api/v1/incidents/:id</b> con estado RESUELTA o EN_PROCESO.", "200; modifica solo el estado.", "Resultado real: incidencia 1 resuelta; incidencia 2 en proceso."],
        ["INC-05", "Crear incidencia sin equipo ni ambiente, o con ambos.", "400; exige exactamente una asociación.", "Validación implementada; listo para demostrar."],
    ]
    dashboard = [
        ["DSH-01", "GET <b>/api/v1/dashboard/summary</b>.", "200; totalUsuarios, ambientesActivos, equiposOperativos y novedadesCriticasSinResolver.", "Resultado real: resumen devuelto correctamente."],
        ["DSH-02", "Crear incidencia ALTA pendiente y consultar resumen.", "El contador de críticas sin resolver aumenta en 1.", "Resultado real: incrementó a 1."],
        ["DSH-03", "Resolver la incidencia ALTA y consultar resumen.", "El contador de críticas sin resolver disminuye.", "Resultado real: volvió a 0."],
    ]

    document = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        leftMargin=1.55 * cm,
        rightMargin=1.55 * cm,
        topMargin=1.7 * cm,
        bottomMargin=1.45 * cm,
        title="Matriz de Pruebas - ControlLabs API",
        author="ControlLabs",
    )
    story = [
        Spacer(1, 0.35 * cm),
        Paragraph("Matriz de Pruebas", styles["title_custom"]),
        Paragraph("ControlLabs API - Autenticación JWT, RBAC y módulos REST", styles["subtitle_custom"]),
        Spacer(1, 0.35 * cm),
        Paragraph(
            "<b>Objetivo.</b> Documentar los casos funcionales y de seguridad de la API para la presentación. "
            "La columna Evidencia distingue entre pruebas ejecutadas localmente y casos disponibles para demostración.",
            styles["note"],
        ),
        Spacer(1, 0.25 * cm),
    ]
    for title, rows in [
        ("1. Autenticación y seguridad", authentication),
        ("2. Préstamos y control RBAC", loans),
        ("3. Gestión de usuarios", users),
        ("4. Ambientes", environments),
        ("5. Equipos", assets),
        ("6. Incidencias", incidents),
        ("7. Dashboard", dashboard),
    ]:
        story.extend(test_table(title, rows, styles))
    story.extend(
        [
            Spacer(1, 0.15 * cm),
            Paragraph(
                "<b>Criterio de aprobación:</b> cada caso debe producir el código HTTP esperado, validar el cuerpo de entrada "
                "y conservar los datos consistentes en PostgreSQL. Los cambios parciales se prueban con PATCH.",
                styles["note"],
            ),
        ]
    )
    document.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
    print(OUTPUT)


if __name__ == "__main__":
    main()
