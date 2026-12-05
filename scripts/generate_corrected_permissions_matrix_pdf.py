from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


OUTPUT = (
    Path(__file__).resolve().parents[1]
    / "output"
    / "pdf"
    / "ControlLabs-Matriz-Unificada-Permisos-Pruebas-corregida.pdf"
)


def paragraph(value: str, style: ParagraphStyle) -> Paragraph:
    return Paragraph(value, style)


def page_header_footer(canvas, document):
    canvas.saveState()
    width, height = landscape(A4)
    canvas.setStrokeColor(colors.HexColor("#D8E2EF"))
    canvas.line(1.25 * cm, height - 1.08 * cm, width - 1.25 * cm, height - 1.08 * cm)
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(colors.HexColor("#52657F"))
    canvas.drawString(1.25 * cm, height - 0.78 * cm, "ControlLabs API - Matriz corregida de permisos y pruebas")
    canvas.drawRightString(width - 1.25 * cm, 0.72 * cm, f"Página {document.page}")
    canvas.restoreState()


def build_table(title: str, rows: list[list[str]], styles) -> list:
    heading = ParagraphStyle(
        f"heading_{title}",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=13,
        textColor=colors.HexColor("#087FBE"),
        spaceBefore=8,
        spaceAfter=4,
    )
    data = [[
        paragraph("ID", styles["header"]),
        paragraph("Método y endpoint", styles["header"]),
        paragraph("Acceso actual", styles["header"]),
        paragraph("Caso de prueba", styles["header"]),
        paragraph("Resultado esperado", styles["header"]),
    ]]
    data.extend([[paragraph(value, styles["cell"]) for value in row] for row in rows])
    table = Table(
        data,
        colWidths=[1.1 * cm, 5.5 * cm, 5.0 * cm, 8.0 * cm, 7.15 * cm],
        repeatRows=1,
    )
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#17324D")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#C9D6E4")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F5F8FB")]),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    return [Paragraph(title, heading), table, Spacer(1, 0.14 * cm)]


def main():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="title_custom",
            parent=styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=24,
            textColor=colors.HexColor("#17324D"),
            alignment=TA_CENTER,
            spaceAfter=5,
        )
    )
    styles.add(
        ParagraphStyle(
            name="subtitle",
            parent=styles["Normal"],
            fontSize=9.5,
            leading=12,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#52657F"),
        )
    )
    styles.add(
        ParagraphStyle(
            name="header",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=7.5,
            leading=9,
            textColor=colors.white,
        )
    )
    styles.add(
        ParagraphStyle(
            name="cell",
            parent=styles["Normal"],
            fontSize=7.2,
            leading=8.6,
            textColor=colors.HexColor("#1E293B"),
        )
    )
    styles.add(
        ParagraphStyle(
            name="note",
            parent=styles["Normal"],
            fontSize=8.5,
            leading=11.5,
            textColor=colors.HexColor("#334155"),
        )
    )

    authentication = [
        ["CP-01", "POST <b>/api/v1/auth/login</b>", "Público.", "Iniciar sesión con correo y contraseña válidos.", "200 con JWT, expiresIn=900 y rol. Credenciales inválidas: 401."],
        ["CP-02", "GET <b>/api/v1/auth/me</b>", "JWT requerido. ADMIN, INSTRUCTOR y GUARDA.", "Consultar perfil con token Bearer válido.", "200 con id, email y rol. Sin token o token inválido: 401."],
    ]
    loans = [
        ["CP-03", "POST <b>/api/v1/loans</b>", "JWT + rol GUARDA.", "Crear préstamo sin enviar guardaId.", "201 para GUARDA. ADMIN o INSTRUCTOR: 403. Sin token: 401."],
        ["CP-04", "GET <b>/api/v1/loans/search?roomId=:uuid</b>", "JWT. ADMIN ve todos; GUARDA solo creados por él; INSTRUCTOR solo asignados a él.", "Listar préstamos y opcionalmente filtrar por roomId.", "200 según alcance del rol. roomId inválido: 400."],
        ["CP-05", "GET <b>/api/v1/loans/:id</b>", "JWT. ADMIN todos; GUARDA/INSTRUCTOR solo propios.", "Consultar préstamo por id numérico positivo.", "200 si está autorizado. id no numérico o no positivo: 400. Ajeno: 403."],
        ["CP-06", "PUT <b>/api/v1/loans/:id/accept</b>", "JWT + INSTRUCTOR asignado al préstamo.", "Aceptar préstamo pendiente como instructor destinatario.", "200 y estado APROBADO_Y_FIRMADO. Otro rol u otro instructor: 403."],
    ]
    users = [
        ["CP-07", "GET <b>/api/v1/users</b>", "JWT + rol ADMIN.", "Listar usuarios.", "200 sin passwordHash. INSTRUCTOR/GUARDA: 403. Sin token: 401."],
        ["CP-08", "POST <b>/api/v1/users</b>", "JWT + rol ADMIN.", "Crear usuario con email, nombre, rol y password.", "201; password se almacena cifrado. Duplicado: 409. Cuerpo inválido: 400."],
        ["CP-09", "GET <b>/api/v1/users/:id</b>", "JWT + rol ADMIN.", "Consultar usuario por UUID.", "200 si existe; UUID inválido: 400; inexistente: 404."],
        ["CP-10", "PATCH <b>/api/v1/users/:id</b>", "JWT + rol ADMIN.", "Modificar rol, activo o password.", "200; actualiza solo los campos enviados. UUID/cuerpo inválido: 400."],
        ["CP-11", "DELETE <b>/api/v1/users/:id</b>", "JWT + rol ADMIN.", "Desactivar usuario lógicamente.", "200 con activo=false; no elimina la fila."],
    ]
    environments = [
        ["CP-12", "GET <b>/api/v1/environments</b>", "JWT. ADMIN, INSTRUCTOR y GUARDA.", "Listar salas y laboratorios.", "200 con listado de ambientes. Sin token: 401."],
        ["CP-13", "POST <b>/api/v1/environments</b>", "JWT + rol ADMIN.", "Crear ambiente con nombre, bloque y capacidadPcs.", "201. Nombre duplicado: 409. Otros roles: 403. Cuerpo inválido: 400."],
        ["CP-14", "PATCH <b>/api/v1/environments/:id</b>", "JWT + rol ADMIN.", "Actualizar parcialmente capacidad, bloque, nombre o estado.", "200. Otros roles: 403. UUID/cuerpo inválido: 400; inexistente: 404."],
    ]
    assets = [
        ["CP-15", "POST <b>/api/v1/assets</b>", "JWT + rol ADMIN.", "Registrar equipo vinculado a roomId.", "201. Otros roles: 403. Identificadores duplicados: 409. Sala/cuerpo inválido: 400."],
        ["CP-16", "GET <b>/api/v1/assets?roomId=:uuid</b>", "JWT. ADMIN, INSTRUCTOR y GUARDA.", "Listar equipos globalmente o por ambiente.", "200. roomId inválido: 400."],
        ["CP-17", "PATCH <b>/api/v1/assets/:id</b>", "JWT. ADMIN o GUARDA.", "Cambiar estado técnico o roomId.", "200. INSTRUCTOR: 403. UUID/cuerpo inválido: 400; inexistente: 404."],
    ]
    incidents = [
        ["CP-18", "POST <b>/api/v1/incidents</b>", "JWT. ADMIN, INSTRUCTOR y GUARDA.", "Crear novedad con <b>equipmentId</b> o <b>roomId</b>, nunca ambos.", "201. Debe haber exactamente una asociación; cuerpo inválido: 400."],
        ["CP-19", "GET <b>/api/v1/incidents</b>", "JWT. ADMIN, INSTRUCTOR y GUARDA.", "Consultar historial de incidencias.", "200 ordenado por fecha descendente."],
        ["CP-20", "PATCH <b>/api/v1/incidents/:id</b>", "JWT. ADMIN o GUARDA.", "Cambiar únicamente estado a PENDIENTE, EN_PROCESO o RESUELTA.", "200. INSTRUCTOR: 403. id/valor inválido: 400. No hay regla adicional de transición."],
    ]
    dashboard_and_health = [
        ["CP-21", "GET <b>/api/v1/dashboard/summary</b>", "JWT + rol ADMIN.", "Consultar contadores consolidados.", "200 para ADMIN. INSTRUCTOR/GUARDA: 403. Sin token: 401."],
        ["CP-22", "GET <b>/api/v1/health</b>", "Público.", "Comprobar disponibilidad de la API.", "200 con estado, mensaje y timestamp."],
    ]

    document = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=landscape(A4),
        leftMargin=1.2 * cm,
        rightMargin=1.2 * cm,
        topMargin=1.45 * cm,
        bottomMargin=1.25 * cm,
        title="ControlLabs - Matriz corregida de permisos y pruebas",
        author="ControlLabs",
    )
    story = [
        Spacer(1, 0.22 * cm),
        Paragraph("Matriz Unificada de Permisos y Pruebas - Corregida", styles["title_custom"]),
        Paragraph("Rutas reales de ControlLabs API - Express, Prisma, JWT y RBAC", styles["subtitle"]),
        Spacer(1, 0.22 * cm),
        Paragraph(
            "<b>Alcance de permisos actual:</b> todos los módulos de negocio requieren JWT. Las restricciones "
            "por rol se aplican con authenticate y authorize según cada fila de esta matriz.",
            styles["note"],
        ),
        Spacer(1, 0.16 * cm),
    ]
    for title, rows in [
        ("1. Autenticación", authentication),
        ("2. Préstamos - JWT y RBAC", loans),
        ("3. Usuarios", users),
        ("4. Ambientes", environments),
        ("5. Equipos", assets),
        ("6. Incidencias", incidents),
        ("7. Dashboard y salud", dashboard_and_health),
    ]:
        story.extend(build_table(title, rows, styles))
    story.extend([
        Spacer(1, 0.1 * cm),
        Paragraph(
            "<b>Convención:</b> en las rutas protegidas, una solicitud sin token devuelve 401 y un token válido "
            "con un rol no permitido devuelve 403. La ruta de salud y el login permanecen públicos.",
            styles["note"],
        ),
    ])
    document.build(story, onFirstPage=page_header_footer, onLaterPages=page_header_footer)
    print(OUTPUT)


if __name__ == "__main__":
    main()
