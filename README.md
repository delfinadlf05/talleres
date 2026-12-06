# Talleres · Inscripción a talleres

**Opción elegida: A · Inscripción a talleres.** Un centro cultural publica talleres con cupo limitado; las personas se inscriben y se dan de baja. Entregable final del curso *Desarrollo de software asistido por IA con Claude* (Pilar Tecno).

- **Repositorio GitHub:** https://github.com
- **App publicada (frontend):** https://vercel.app
- **API publicada (backend):** https://vercel.app
- **Tablero de Trello:** https://trello.com/invite/b/6b1584dbe0650cbf71b28d59/ATTI9dacb4a96f7db621b2e759b6c628fa815D0954E9/talleres


## Stack tecnológico y estructura
- **Frontend:** React + Vite (JavaScript ESM, CSS propio).
- **Backend:** Node.js + Express (arquitectura por capas).
- **Base de datos:** MongoDB Atlas con Mongoose.
- **Testing:** Vitest + Supertest + `mongodb-memory-server` (integración en backend) y Testing Library (componentes en frontend).
- **Deploy:** Vercel (proyectos separados para `frontend/` y `backend/`).

```text
backend/    API Express: routes → controllers → services → models (+ validators, middlewares, config)
frontend/   React + Vite: pages, components, hooks, services, utils
docs/       user-stories.md, api.md, prompts.md, reflexion.md
CLAUDE.md   reglas del proyecto para Claude (también en backend/ y frontend/)
.claude/    subagente revisor
```

## Reglas de negocio (endpoints)

| Endpoint | Regla |
|---|---|
| `POST /api/talleres/:id/inscripciones` | Inscribe solo si hay cupo y el email (sin distinguir mayúsculas) no está inscripto. Si no, devuelve `409` (`TALLER_FULL` o `ALREADY_ENROLLED`). |
| `DELETE /api/talleres/:id/inscripciones/:email` | Da de baja y libera el cupo. Si el taller o la inscripción no existen, devuelve `404`. |
| `GET /api/talleres/disponibles` | Lista los talleres con lugares libres e indica cuántos quedan (`lugaresDisponibles`). |
| `POST /api/talleres` · `GET /api/talleres` | Crear (cupo entero entre 1 y 500) y listar talleres ordenados por fecha de inicio. |

Contrato completo con ejemplos: [`docs/api.md`](docs/api.md).

## Cómo correrlo en local
**Requisitos:** Node.js 20 o superior y una base MongoDB (local o un cluster gratuito de MongoDB Atlas).

```bash
# 1. Backend
cd backend
cp .env.example .env        # completá MONGODB_URI con tu cadena de conexión
npm install
npm run dev                 # http://localhost:3000/api/health

# 2. Frontend (en otra terminal)
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm install
npm run dev                 # http://localhost:5173
```
*(En Windows PowerShell usá `copy .env.example .env` en lugar de `cp`. Si el puerto 3000 está ocupado en tu sistema, podés configurar `PORT=3001` en `backend/.env` y actualizar `VITE_API_URL=http://localhost:3001` en `frontend/.env`).*

## Variables de entorno (sin valores reales)

| App | Variable | Descripción |
|---|---|---|
| backend | `PORT` | Puerto local de la API (por defecto `3000`). |
| backend | `MONGODB_URI` | Cadena de conexión de MongoDB/Atlas. **Secreta**: solo en `.env` local o en el panel de Vercel. |
| backend | `CORS_ORIGIN` | URL(s) del frontend permitidas por CORS, separadas por coma. |
| frontend | `VITE_API_URL` | URL base de la API. Pública (queda en el bundle al compilar): nunca poner secretos. |

El `.env` real está en el `.gitignore`; el repositorio solo contiene los archivos `.env.example`.

## Tests
```bash
cd backend  && npm test    # 49 tests de integración (base en memoria, no usa Atlas ni la de desarrollo)
cd frontend && npm test    # 35 tests de componentes, hook, servicios y validaciones
```
La primera vez, `mongodb-memory-server` descarga un binario de MongoDB (requiere conexión a internet).

**Casos borde cubiertos:** último lugar (cupo exacto), email repetido con distintas mayúsculas, baja de alguien no inscripto, taller inexistente, ID inválido, cupo 0/negativo/decimal/mayor a 500 y pedidos simultáneos por el último lugar.

## Deploy (Vercel + MongoDB Atlas)
Dos proyectos independientes en Vercel conectados al mismo repositorio:
- **Backend (`talleres-backend`):** Root Directory `backend`. Vercel detecta Express desde `src/app.js` (export por defecto). Variables: `MONGODB_URI` y `CORS_ORIGIN`.
- **Frontend (`talleres-frontend-mu`):** Root Directory `frontend`, framework Vite. Variable: `VITE_API_URL` apuntando al backend publicado (exige *Redeploy* tras modificarla).
- **Base de datos:** MongoDB Atlas (cluster M0), usuario propio con contraseña segura y acceso de red permitido (`0.0.0.0/0`).

## Documentación
- [`docs/user-stories.md`](docs/user-stories.md): historias HU-01 a HU-06 con criterios de aceptación.
- [`docs/api.md`](docs/api.md): contrato de la API.
- [`docs/prompts.md`](docs/prompts.md): prompts usados con Claude y decisiones tomadas.
- [`docs/reflexion.md`](docs/reflexion.md): reflexión final sobre el desarrollo asistido por IA.

## Cómo se usó la IA
Las historias se definieron primero en Trello y en `docs/user-stories.md`. El archivo `CLAUDE.md` fija las reglas del proyecto: plan antes de código, sin funcionalidades fuera de las historias, permiso previo antes de instalar dependencias, sin modificar tests para forzar aprobaciones y sin exponer secretos. El desarrollo siguió TDD (test en rojo antes de implementar o corregir) y el detalle completo del proceso se documenta en `docs/prompts.md` y `docs/reflexion.md`.
