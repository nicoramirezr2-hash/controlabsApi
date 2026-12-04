# ControlLabs API

API REST construida con Express, TypeScript, PostgreSQL y Prisma. Incluye autenticación JWT, permisos por rol y módulos de gestión para usuarios, ambientes, equipos, incidencias, préstamos y dashboard.

## Configuración

1. Copie `.env.example` a `.env` y complete las variables `PG*` y `JWT_SECRET`.
2. Para una base nueva, ejecute `bd.sql`. Para una base ya creada, aplique los parches:

   ```powershell
   npx prisma db execute --schema prisma/schema.prisma --file prisma/patches/add_user_password_hash.sql
   npx prisma db execute --schema prisma/schema.prisma --file prisma/patches/add_incident_room_association.sql
   ```

3. Instale dependencias: `npm install`.
4. Genere el cliente Prisma: `npm run db:generate`.
5. Compile y ejecute: `npm run build` y `npm run dev`.

El servidor comprueba la conexión con PostgreSQL antes de comenzar a escuchar peticiones.

## Endpoints

| Módulo | Endpoint | Operación |
| --- | --- | --- |
| Autenticación | `POST /api/v1/auth/login` | Inicia sesión y entrega JWT. |
| Autenticación | `GET /api/v1/auth/me` | Consulta el perfil del token. |
| Usuarios | `GET, POST /api/v1/users` | Lista o registra usuarios. |
| Usuarios | `GET, PATCH, DELETE /api/v1/users/:id` | Consulta, actualiza parcialmente o desactiva un usuario. |
| Ambientes | `GET, POST /api/v1/environments` | Lista o crea salas/laboratorios. |
| Ambientes | `PATCH /api/v1/environments/:id` | Actualiza datos parciales del ambiente. |
| Equipos | `GET, POST /api/v1/assets` | Lista o registra equipos; admite `?roomId=<uuid>`. |
| Equipos | `PATCH /api/v1/assets/:id` | Actualiza ubicación o estado técnico. |
| Incidencias | `GET, POST /api/v1/incidents` | Consulta historial o crea una novedad. |
| Incidencias | `PATCH /api/v1/incidents/:id` | Actualiza el estado de una novedad. |
| Dashboard | `GET /api/v1/dashboard/summary` | Devuelve contadores consolidados. |
| Préstamos | `POST /api/v1/loans` | Crea un préstamo como guarda autenticado. |
| Préstamos | `GET /api/v1/loans/search`, `GET /api/v1/loans/:id` | Consulta préstamos aplicando el alcance del rol. |
| Préstamos | `PUT /api/v1/loans/:id/accept` | El instructor asignado acepta un préstamo. |

Los cambios parciales se realizan exclusivamente con `PATCH`. Las operaciones de préstamos requieren un encabezado `Authorization: Bearer <token>`.

El cuerpo para crear un préstamo es:

```json
{
  "roomId": "UUID de una sala existente",
  "instructorId": "UUID de un instructor existente",
  "numeroPc": 1
}
```

Las restricciones SQL se conservan en `bd.sql`; Prisma mapea las columnas `snake_case` a propiedades TypeScript en `camelCase`.
