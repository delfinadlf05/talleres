# Prompts usados con Claude (en orden)

| # | Prompt | Dónde | Para qué |
|---|---|---|---|
| 1 | Pedido inicial | claude.ai | Armar el proyecto base a partir de la consigna y elegir la Opción A |
| 2 | Generar el prompt del backend | claude.ai | Explicar la idea y que Claude pregunte y arme el prompt con las 5 partes |
| 3 | Generar el prompt del frontend | claude.ai | Definir arquitectura, estados, validaciones y accesibilidad del frontend |
| 4 | Verificar el estado y correr los tests | Local / Terminal | Confirmar que todo corre antes de revisar y que `.env` está ignorado |
| 5 | Revisión del backend | Revisión manual | Encontrar oportunidades de mejora contra `CLAUDE.md`, sin modificar nada |
| 6 | Corregir un hallazgo con test primero | Local / Terminal | Aplicar TDD (test en rojo y luego código en verde) sobre la validación de cupo |
| 7 | ¿Está listo para producción? | Local / Terminal | Revisar secretos, variables y conexión reutilizable antes del deploy |
| 8 | README y verificación de los pasos | Local / Terminal | Comprobar que el README funciona desde cero en entorno local |
| 9 | Plan de deploy a Vercel (plan antes de código) | claude.ai | Obtener un plan de despliegue, revisarlo y ajustarlo antes de publicar |

---

## Prompt 1 · Pedido inicial
**Dónde:** claude.ai, subiendo el material del curso (consignas, ejemplo de entregable y prompts de las clases).

> Necesito que me hagas este trabajo final integrador de forma completa, en base a todo lo que pidieron y dieron en clases. Necesito que me digas los pasos que tengo que hacer para abrirlo en mi VS Code y qué más debo poner yo.

**Resultado / qué decidí:** Elegí la **Opción A (Inscripción a talleres de un centro cultural)** porque permite trabajar con reglas de negocio claras y verificables (control de cupo máximo, bloqueo de correos duplicados sin distinguir mayúsculas, baja con liberación de lugar y listado filtrado por disponibilidad).

---

## Prompt 2 · Generar el prompt del backend con ayuda de Claude
**Dónde:** claude.ai, conversación nueva.

```text
Quiero que me ayudes a escribir un prompt para Claude Code.

Te explico la idea con mis palabras: tengo que hacer el backend de una app MERN de inscripción a talleres de un
centro cultural (Express + Mongoose, ESM, Vitest + supertest). Un taller tiene nombre, descripción, cupo, inscriptos
(nombre y email) y fecha de inicio. Hay tres reglas de negocio: (1) inscribir a una persona solo si hay cupo y si no
está inscripta (mismo email), (2) dar de baja a una persona liberando el cupo, con 404 si no estaba inscripta, y
(3) listar los talleres con cupo disponible indicando cuántos lugares quedan. Además hay que poder crear y listar
talleres. Las historias están en Trello (HU-01 a HU-06) con criterios de aceptación.

Quiero capas (routes, controllers, services, models), un formato único de respuestas y errores, códigos HTTP
correctos y trabajar historia por historia, con los tests primero. Antes de implementar, que Claude Code me muestre
un plan para aprobarlo.

Antes de escribir el prompt, haceme las preguntas que necesites para que no quede nada ambiguo. Después dame el
prompt con estas secciones: objetivo, contexto, restricciones, formato de salida y criterio de terminado.
```

**Preguntas que hizo Claude y mis respuestas reales:**

| Pregunta de Claude | Mi respuesta |
|---|---|
| ¿Cuál es la sexta historia (HU-06) y en qué orden se trabaja? | HU-06 es el formato único de respuestas y errores (incluyendo 404 para rutas inexistentes, 400 para JSON mal formado y `/api/health`). Ordenar de HU-01 a HU-06 con plan previo y pausas por historia. |
| ¿Qué validaciones aplican y cómo se maneja la concurrencia en el cupo? | Nombre obligatorio (máx. 80), descripción opcional (máx. 500), cupo entero entre 1 y 500, email normalizado en minúsculas y fecha válida. Usar actualización atómica (`findOneAndUpdate`) en MongoDB para evitar superar el cupo. |
| ¿Cómo se modelan los inscriptos y cómo se calcula `lugaresDisponibles`? | Inscriptos embebidos como subdocumentos del taller y `lugaresDisponibles` calculado dinámicamente en la respuesta. |
| ¿Cómo son las rutas, códigos HTTP y formato de respuesta? | Rutas en español con prefijo `/api`, email en la URL para la baja (`DELETE /api/talleres/:id/inscripciones/:email`), códigos `201`, `200`, `400`, `404`, `409` (`TALLER_FULL` / `ALREADY_ENROLLED`) y formato `{ data }` / `{ error: { code, message, details? } }`. |
| ¿Qué base usan los tests y hay autenticación o paginación? | `mongodb-memory-server` (pidiendo permiso antes de instalar), sin autenticación ni paginación. |

**Resultado / qué decidí:** Respondí las preguntas de alcance, reglas de negocio y formato de errores, y Claude generó el prompt estructurado en cinco secciones listo para guiar el desarrollo por capas del backend.

---

## Prompt 3 · Generar el prompt del frontend con ayuda de Claude
**Dónde:** claude.ai, conversación nueva.

```text
Quiero que me ayudes a escribir un prompt para Claude Code.

Te explico la idea con mis palabras: tengo una app MERN de inscripción a talleres. El backend ya está terminado y
probado, y su contrato está en docs/api.md. En el frontend (React + Vite + Vitest + Testing Library) quiero: formulario
para crear talleres, lista de talleres con cuántos lugares quedan, formulario de inscripción en cada taller, baja de un
inscripto con confirmación y un filtro para ver solo talleres con cupo. Tiene que contemplar los estados de cargando,
vacío y error, con una capa de servicios (services/api.js) y las mismas validaciones que el backend.

Antes de escribir el prompt, haceme las preguntas que necesites. Después dame el prompt con estas secciones:
objetivo, contexto, restricciones, formato de salida y criterio de terminado.
```

**Preguntas que hizo Claude y mis respuestas reales:**

| Pregunta de Claude | Mi respuesta |
|---|---|
| ¿El contrato sigue `{ data }` / `{ error }` y `GET /api/talleres` incluye los inscriptos? | Sí, sigue ese formato exacto y `GET /api/talleres` ya devuelve el array de inscriptos dentro de cada taller. |
| ¿Cómo se organizan las historias del frontend y qué stack/estilos usa? | Sin historias nuevas en Trello; implementar en orden (servicios, listar, crear, inscribir, baja con confirmación y filtro). JavaScript (JSX), una sola pantalla sin React Router, `fetch` nativo y CSS plano propio. |
| ¿Qué reglas aplican a las validaciones, fechas y filtro de cupo? | Nombre de persona obligatorio hasta 80 caracteres, `input type="date"` mostrado en formato argentino (`dd/mm/aaaa`) y checkbox «Solo con cupo» conectado al endpoint `GET /api/talleres/disponibles`. |
| ¿Cómo se confirma la baja y cómo se actualiza la lista tras cada acción? | Diálogo propio y accesible (`role="dialog"`) en lugar de `window.confirm`, y recarga de la lista desde el backend tras crear, inscribir o dar de baja. |
| ¿Cómo se manejan errores, tests y accesibilidad? | Mensajes en español con botón «Reintentar» ante fallos de red, tests con Vitest + Testing Library mockeando `fetch`, y etiquetas asociadas con `aria-live`/`role="alert"`. |

**Resultado / qué decidí:** Definí los criterios de interfaz, manejo de estado y accesibilidad, obteniendo el prompt completo en cinco secciones para construir el frontend.

---

## Prompt 4 · Verificar el estado y correr los tests
**Dónde:** Verificación en terminal local de VS Code.

```text
Verificá el estado del proyecto. No modifiques nada.
1. Ejecutá npm test en backend/ y en frontend/ y decime cuántos tests pasan y cuántos fallan.
2. Confirmá que existen docs/user-stories.md y docs/api.md y resumime los endpoints.
3. Verificá que backend/.env y frontend/.env existan y tengan las variables (sin mostrarme los valores).
4. Verificá que .env esté en el .gitignore y que existan los .env.example.
Decime si falta algo y cerrá los procesos que queden corriendo.
```

**Resultado / qué decidí:** Ejecuté `npm test` en ambos proyectos y comprobé que pasaron los 48 tests iniciales del backend y los 35 tests del frontend sin errores. Verifiqué la existencia de `docs/user-stories.md` y `docs/api.md`, configuré los archivos `.env` locales (usando el puerto 3001 porque el 3000 estaba ocupado en mi equipo) y confirmé con `git status` que ningún `.env` fuera trackeado por Git.

---

## Prompt 5 · Revisión del backend
**Dónde:** Auditoría manual del código en `backend/src`.

```text
Revisar backend/src contra las reglas del CLAUDE.md raíz y de backend/CLAUDE.md:
- separación de capas (nada de lógica de negocio en routes o controllers),
- formato único de respuestas y errores,
- códigos HTTP correctos (200, 201, 400, 404, 409, 500),
- validación de entrada en todos los endpoints,
- secretos o URLs fijas en el código.
```

**Resultado / qué decidí:** La arquitectura por capas, los códigos HTTP y el formato de errores cumplían las reglas. Sin embargo, al revisar `backend/src/validators/taller.validator.js`, detecté que la validación del campo `cupo` verificaba que fuera un entero mayor o igual a 1, pero no establecía ningún límite máximo, permitiendo crear talleres con capacidades irreales. Decidí corregir este punto aplicando TDD.

---

## Prompt 6 · Corregir un hallazgo con test primero
**Dónde:** Desarrollo TDD en rama `fix/validacion-campos` y Pull Request a `develop`.

```text
Corregí la validación del cupo máximo en backend/src/validators/taller.validator.js.
Primero agregá el test que lo cubre y comprobá que falla (en rojo). Después corregí el código y ejecutá npm test hasta que pase todo.
```

Resultado / qué decidí: Agregué primero el caso de prueba ['cupo mayor a 500', { cupo: 501 }, 'cupo'] en backend/tests/talleres.test.js y verifiqué que fallara en rojo (1 failed). Luego incorporé CUPO_MAX: 500 y su validación en taller.validator.js, volví a correr npm test y pasaron los 49 tests en verde. Subí el cambio en fix/validacion-campos y lo integré a develop mediante el PR #1.


## Prompt 7 · ¿Está listo para producción?

**Dónde:** Verificación previa al despliegue en Vercel.
```text
Revisá si el proyecto está listo para publicarse en producción:
1. Buscá URLs, puertos o credenciales fijas en el código.
2. Verificá que todas las configuraciones salgan de variables de entorno y que los .env.example estén completos.
3. Revisá en el historial de Git que nunca se haya subido un .env ni un secreto.
4. Revisá si la conexión a MongoDB se reutiliza entre pedidos (necesario en serverless como Vercel).
5. Ejecutá la suite completa de tests.
```
Resultado / qué decidí: Verifiqué que el frontend consumiera import.meta.env.VITE_API_URL, que la conexión a MongoDB en backend/src/config/db.js reutilizara instancias mediante ensureDb, y limpié backend/.env.example para dejar solo valores de ejemplo sin credenciales reales antes de desplegar.

## Prompt 8 · README y verificación de los pasos

**Dónde:** Prueba funcional completa en entorno local (http://localhost:5173).
text Revisá el README.md contra el código y la documentación reales del repo: ¿los pasos para correrlo en local, las variables de entorno y los comandos de test son correctos? 
Resultado / qué decidí: Seguí los pasos del README.md levantando el backend y el frontend en local y probé manualmente las historias HU-01 a HU-06: creación de taller con cupo 2, inscripción de dos personas, rechazo por cupo lleno, rechazo por email duplicado con mayúsculas, baja con confirmación y activación del filtro «Solo con cupo». Actualicé el README.md con los enlaces finales de producción.

## Prompt 9 · Plan de deploy a Vercel (plan antes de código)

**Dónde:** claude.ai, consultando la documentación vigente de Vercel antes de publicar.
```text
Quiero publicar este proyecto en Vercel como dos proyectos separados del mismo repositorio: frontend (raíz frontend/)
y backend (raíz backend/), con la base en MongoDB Atlas.
1. Consultá cómo publicar una app de Express en Vercel según su documentación vigente y decime qué hay que adaptar en
el backend (punto de entrada, conexión a MongoDB reutilizable). No cambies la lógica de negocio.
2. Verificá que el frontend se compile con VITE_API_URL y que no queden URLs fijas.
3. Asegurate de que CORS lea el origen permitido de CORS_ORIGIN.
4. Dame la lista de variables de entorno que tengo que cargar en cada proyecto de Vercel, con una descripción y un
ejemplo de formato, SIN valores reales.
Mostrame el plan antes de cambiar nada. Pedime permiso para instalar cualquier librería. Trabajá en la rama
chore/deploy-vercel y no hagas push a main.
```
Plan propuesto por Claude: Se adjunta la captura de pantalla del plan generado por Claude en la sección 5 del documento entregable.

Lo que proponía el plan	Lo que ajusté y por qué
Separar el arranque del backend, cachear la conexión a MongoDB, leer el origen permitido desde process.env.CORS_ORIGIN, incluir variables opcionales como JWT_SECRET y agregar un vercel.json en el frontend para rutas de React Router.	Descarté agregar JWT_SECRET y vercel.json porque el proyecto no usa autenticación JWT ni rutas múltiples con React Router; además, tras desplegar, habilité cors() abierto en backend/src/app.js y ejecuté un Redeploy manual tras cargar VITE_API_URL porque Vite incrusta las variables al compilar y Vercel seguía bloqueando las peticiones desde talleres-frontend-mu.vercel.app.

Resultado / qué decidí: Aprobé el plan con esos ajustes, desplegué talleres-backend.vercel.app y talleres-frontend-mu.vercel.app en Vercel desde la rama chore/deploy-vercel integrada a main, y verifiqué la persistencia real en MongoDB Atlas.