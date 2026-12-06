# Talleres · Inscripción a talleres de un centro cultural

App para que un centro cultural publique talleres con cupo limitado y las personas se inscriban y se den de baja.
Entregable final del curso de desarrollo asistido por IA con Claude (Opción A).

## Stack
MongoDB (Mongoose) + Express + React (Vite) + Node.js. JavaScript con ESM, sin TypeScript.
Tests: Vitest (+ supertest y base en memoria en el backend; Testing Library + jsdom en el frontend).

## Estructura
- `backend/`: API Express + Mongoose. Ver `backend/CLAUDE.md`.
- `frontend/`: app React (Vite). Ver `frontend/CLAUDE.md`.
- `docs/`: historias de usuario, contrato de la API (`api.md`), prompts y reflexión.

## Reglas
- Antes de escribir código, explicá qué entendiste y proponé un plan. Esperá mi aprobación.
- No agregues funcionalidades fuera de las historias HU-01 a HU-06 (`docs/user-stories.md`, y su tablero de Trello).
- No instales librerías sin preguntar.
- Si un test falla, no lo modifiques para que pase: primero revisá y corregí el código. Si creés que el test está mal, explicame por qué y esperá mi respuesta.
- Nunca escribas claves, tokens, contraseñas ni cadenas de conexión reales en el código ni en archivos del repositorio.
- Cada historia se identifica como HU-XX. Trabajá una historia por vez: primero los tests (en rojo), después el código mínimo para que pasen.
- Git: una rama por historia (`feature/HU-03-inscribir`), commits con la historia (`feat(HU-03): ...`), nunca push directo a `main` ni force push.

## Dominio y reglas de negocio
- Taller: nombre (obligatorio, máx. 80), descripción (opcional, máx. 500), cupo (entero ≥ 1), inscriptos (lista de `{ nombre, email }`), fecha de inicio.
- Inscribir: solo si hay cupo y el email no está inscripto. El email se compara sin distinguir mayúsculas ni espacios.
- Dar de baja: libera el cupo. Si la persona no estaba inscripta, 404.
- Listar con cupo: solo talleres con al menos un lugar libre, indicando cuántos quedan (`lugaresDisponibles`).

## Convenciones generales
- Código y nombres de archivos en inglés para la infraestructura; el dominio (taller, inscriptos, cupo) y los textos de la interfaz y la documentación, en español.
- Configuración solo por variables de entorno; cada app tiene su `.env.example` y el `.env` real no se versiona.
- Cada app tiene su propio `package.json`; los comandos se corren dentro de `frontend/` o `backend/`.
- Respuestas de la API: `{ "data": ... }` en éxito y `{ "error": { "code", "message", "details?" } }` en error.
