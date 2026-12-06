# Talleres · Inscripción a talleres

**Opción elegida: A · Inscripción a talleres.** Un centro cultural publica talleres con cupo limitado; las personas se
inscriben y se dan de baja. Entregable final del curso *Desarrollo de software asistido por IA con Claude* (Pilar Tecno).

- App publicada (frontend): `https://[COMPLETAR].vercel.app`
- API publicada (backend): `https://[COMPLETAR]-api.vercel.app/api/health`
- Tablero de Trello: `https://trello.com/b/[COMPLETAR]`

## Stack y estructura
MongoDB (Mongoose) + Express + React (Vite) + Node.js, JavaScript con ESM. Tests con Vitest.

```
backend/    API Express: routes → controllers → services → models (+ validators, middlewares, config)
frontend/   React + Vite: pages, components, hooks, services, utils
docs/       user-stories.md, api.md, prompts.md, reflexion.md
CLAUDE.md   reglas del proyecto para Claude (también en backend/ y frontend/)
.claude/    subagente revisor
```

## Reglas de negocio (endpoints)
| Endpoint | Regla |
|---|---|
| `POST /api/talleres/:id/inscripciones` | Inscribe solo si hay cupo y el email (sin distinguir mayúsculas) no está inscripto. Si no, 409 con el motivo. |
| `DELETE /api/talleres/:id/inscripciones/:email` | Da de baja y libera el cupo. Si no estaba inscripta, 404. |
| `GET /api/talleres/disponibles` | Lista los talleres con lugares libres e indica cuántos quedan. |
| `POST /api/talleres` · `GET /api/talleres` | Crear y listar talleres. |

Contrato completo con ejemplos: [`docs/api.md`](docs/api.md).

## Cómo correrlo en local
Requisitos: Node.js 20 o superior y una base MongoDB (local o un cluster gratuito de MongoDB Atlas).

```bash
# 1. Backend
cd backend
cp .env.example .env        # completá MONGODB_URI con tu cadena de conexión
npm install
npm run dev                 # http://localhost:3000/api/health

# 2. Frontend (otra terminal)
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm install
npm run dev                 # http://localhost:5173
```
En Windows (PowerShell) usá `copy .env.example .env` en lugar de `cp`.

## Variables de entorno (sin valores reales)
| App | Variable | Descripción |
|---|---|---|
| backend | `PORT` | Puerto local de la API (por defecto 3000). |
| backend | `MONGODB_URI` | Cadena de conexión de MongoDB/Atlas. **Secreta**: solo en `.env` local o en el panel de Vercel. |
| backend | `CORS_ORIGIN` | URL(s) del frontend permitidas por CORS, separadas por coma. |
| frontend | `VITE_API_URL` | URL base de la API. Pública (queda en el bundle): nunca poner secretos. |

El `.env` real está en el `.gitignore`; el repositorio solo tiene los `.env.example`.

## Tests
```bash
cd backend  && npm test    # integración de los endpoints (base en memoria, no usa Atlas ni la de desarrollo)
cd frontend && npm test    # componentes, hook, servicios y validaciones
```
La primera vez, `mongodb-memory-server` descarga un binario de MongoDB (necesita internet).
Casos borde cubiertos: último lugar (cupo exacto), email repetido con otras mayúsculas, baja de alguien no inscripto,
taller inexistente, id inválido, cupo 0/negativo/decimal, pedidos simultáneos por el último lugar.

## Deploy (Vercel + MongoDB Atlas)
Dos proyectos de Vercel del mismo repositorio:
- **Backend**: Root Directory `backend`. Vercel detecta Express desde `src/app.js` (export por defecto). Variables: `MONGODB_URI`, `CORS_ORIGIN` (URL del frontend publicado).
- **Frontend**: Root Directory `frontend`, framework Vite. Variable: `VITE_API_URL` (URL del backend). Cambiarla exige un nuevo deploy.
- **Base**: MongoDB Atlas, usuario propio con contraseña fuerte y acceso de red permitido para Vercel.

## Documentación
- [`docs/user-stories.md`](docs/user-stories.md): historias HU-01 a HU-06 con criterios de aceptación.
- [`docs/api.md`](docs/api.md): contrato de la API.
- [`docs/prompts.md`](docs/prompts.md): prompts usados con Claude.
- [`docs/reflexion.md`](docs/reflexion.md): reflexión sobre el uso de la IA.

## Cómo se usó la IA
Las historias se escribieron primero (Trello + `docs/user-stories.md`). `CLAUDE.md` fija las reglas: plan antes de código,
sin funcionalidades fuera de las historias, sin instalar sin preguntar, sin tocar tests para que pasen y sin secretos.
El trabajo fue por historia, con tests primero, y el subagente `revisor` (`.claude/agents/revisor.md`) revisó el código
contra esas reglas antes de integrar. Detalle en `docs/prompts.md` y `docs/reflexion.md`.
