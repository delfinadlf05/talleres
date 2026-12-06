# API · Talleres

Base: `{API_URL}/api`. Todas las respuestas son JSON.

- Éxito: `{ "data": ... }`
- Error: `{ "error": { "code": "...", "message": "...", "details": [ { "field", "message" } ] } }` (`details` solo en 400 de validación)

## Modelo Taller (como lo devuelve la API)
```json
{
  "id": "64b7f0c2a1b2c3d4e5f60718",
  "nombre": "Cerámica inicial",
  "descripcion": "Modelado y esmaltado básico",
  "cupo": 3,
  "inscriptos": [{ "nombre": "Ana", "email": "ana@mail.com" }],
  "lugaresDisponibles": 2,
  "fechaInicio": "2027-03-01T00:00:00.000Z",
  "createdAt": "2026-12-05T15:00:00.000Z"
}
```
`lugaresDisponibles = cupo − inscriptos.length`. Los emails se guardan en minúsculas.

## Códigos de error
| HTTP | code | Cuándo |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Datos inválidos (con `details`) |
| 400 | `INVALID_ID` | El id del taller no tiene 24 caracteres hexadecimales |
| 400 | `INVALID_JSON` | Cuerpo que no es JSON válido |
| 404 | `TALLER_NOT_FOUND` | El taller no existe |
| 404 | `ENROLLMENT_NOT_FOUND` | La persona no estaba inscripta |
| 404 | `ROUTE_NOT_FOUND` | Ruta inexistente |
| 409 | `TALLER_FULL` | No hay cupo |
| 409 | `ALREADY_ENROLLED` | El email ya está inscripto en ese taller |
| 500 | `INTERNAL_ERROR` | Error inesperado (sin detalles internos) |
| 503 | `DB_UNAVAILABLE` | No hay conexión con la base de datos |

---

## GET /api/health
Estado del servicio. `200` → `{ "data": { "status": "ok", "db": "connected" } }` (`db` puede ser `"disconnected"`).

## POST /api/talleres · crear taller (HU-01)
Body: `{ "nombre": string (1–80), "descripcion"?: string (≤500), "cupo": entero ≥ 1, "fechaInicio": "YYYY-MM-DD" }`

- `201` → `{ "data": <Taller> }` (sin inscriptos, `lugaresDisponibles = cupo`)
- `400 VALIDATION_ERROR` →
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Los datos enviados no son válidos.",
  "details": [{ "field": "cupo", "message": "El cupo debe ser un número entero mayor o igual a 1." }] } }
```

## GET /api/talleres · listar todos (HU-02)
`200` → `{ "data": [<Taller>, ...] }` ordenados por `fechaInicio` ascendente. Lista vacía: `{ "data": [] }`.

## GET /api/talleres/disponibles · listar con cupo (HU-05) — endpoint de negocio 3
Solo talleres con `lugaresDisponibles > 0`, por `fechaInicio` ascendente.
`200` → `{ "data": [<Taller>, ...] }`

## POST /api/talleres/:id/inscripciones · inscribir (HU-03) — endpoint de negocio 1
Body: `{ "nombre": string (1–80), "email": string con formato de email }`

- `201` → `{ "data": <Taller actualizado> }`
- `400 VALIDATION_ERROR` | `400 INVALID_ID`
- `404 TALLER_NOT_FOUND`
- `409 TALLER_FULL` →
```json
{ "error": { "code": "TALLER_FULL", "message": "El taller no tiene cupo disponible." } }
```
- `409 ALREADY_ENROLLED` →
```json
{ "error": { "code": "ALREADY_ENROLLED", "message": "Esa persona ya está inscripta en este taller." } }
```
La comprobación de cupo y de email repetido se hace dentro de una única actualización atómica.

## DELETE /api/talleres/:id/inscripciones/:email · dar de baja (HU-04) — endpoint de negocio 2
`:email` va codificado en la URL (`encodeURIComponent`) y se compara en minúsculas.

- `200` → `{ "data": <Taller actualizado> }` (el cupo queda liberado)
- `400 INVALID_ID`
- `404 TALLER_NOT_FOUND` | `404 ENROLLMENT_NOT_FOUND`
