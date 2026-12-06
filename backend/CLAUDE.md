# Backend (Express + Mongoose)

## Capas (`src/`)
- `routes/`: solo define rutas y las conecta con controllers. Sin lógica.
- `controllers/`: lee la request, valida con `validators/`, llama al service y arma la respuesta HTTP.
- `services/`: lógica de negocio y acceso a datos. No conoce `req` ni `res`.
- `models/`: esquemas de Mongoose.
- `validators/`: funciones puras de validación y normalización.
- `middlewares/`: `errorHandler` (único lugar que arma errores), `notFound`, `ensureDb`.
- `config/`: variables de entorno y conexión a la base (reutilizable entre invocaciones serverless).
- Las rutas cuelgan de `/api` (ej. `/api/health`, `/api/talleres`).

## Validación
- Validar y normalizar (`trim`, email en minúsculas) antes de llegar al service. Nunca confiar en lo que valida el frontend.
- Id con formato inválido → 400 `INVALID_ID`.

## Respuestas
- Éxito: `{ "data": ... }`. Error: siempre `{ "error": { "code", "message", "details?" } }`.
- No exponer stack traces ni mensajes internos en errores 500.

## Códigos HTTP
- 200 OK, 201 creado, 400 datos inválidos, 404 recurso inexistente, 409 conflicto de negocio (cupo lleno, email repetido), 500 error inesperado, 503 base no disponible.

## Reglas de concurrencia
- Inscribir y dar de baja usan una única operación atómica (`findOneAndUpdate`) con la condición dentro de la consulta: nunca "leer, comprobar y guardar" en pasos separados.

## Tests
- Vitest + supertest sobre `src/app.js`, con base en memoria (`mongodb-memory-server`). Nunca la base de desarrollo ni la de Atlas.
- Tests en `tests/`, nombres en español. Un test por caso borde de la consigna.

## Otros
- ESM, async/await, sin `console.log` de datos sensibles.
- Variables (ver `.env.example`): `PORT`, `MONGODB_URI`, `CORS_ORIGIN`.
- El servidor levanta aunque MongoDB no esté disponible; `/api/health` informa `db: "connected" | "disconnected"`.
- Comandos: `npm run dev`, `npm test`.
