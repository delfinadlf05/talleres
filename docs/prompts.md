# Prompts usados con Claude (en orden)

> **Cómo completar este archivo:** cada prompt tiene un recuadro «Resultado / qué decidí». Completalo con lo que
> realmente pasó cuando lo corriste. Los prompts 2 y 3 se corren primero en claude.ai (Claude te hace preguntas) y
> después se pegan acá las preguntas y tus respuestas reales.

| # | Prompt | Dónde | Para qué |
|---|--------|-------|----------|
| 1 | Pedido inicial | claude.ai | Pedirle a Claude que arme el entregable a partir del material del curso |
| 2 | Generar el prompt del backend | claude.ai | Explicar la idea y que Claude pregunte y arme el prompt con las 5 partes |
| 3 | Generar el prompt del frontend | claude.ai | Ídem para el frontend |
| 4 | Verificar el estado y correr los tests | Claude Code | Confirmar que todo corre antes de revisar |
| 5 | Revisión del backend con el subagente revisor | Claude Code | Encontrar problemas contra el CLAUDE.md, sin modificar nada |
| 6 | Corregir un hallazgo con test primero | Claude Code | Aplicar solo la corrección que decidí |
| 7 | ¿Está listo para producción? | Claude Code | Revisar secretos, variables y conexión antes del deploy |
| 8 | README y verificación de los pasos | Claude Code | Comprobar que el README funciona desde cero |
| 9 | Plan de deploy a Vercel (plan antes de código) | Claude Code | Obtener un plan, revisarlo y ajustarlo antes de aprobar |

---

## Prompt 1 · Pedido inicial (el que realmente escribí)
**Dónde:** claude.ai, subiendo el material del curso (consignas, ejemplo de entregable, prompts de las clases 5 a 8).

> Necesito que me hagas este trabajo final integrador de forma completa, en base a todo lo que pidieron y dieron en
> clases. Necesito que me digas los pasos que tengo que hacer para abrirlo en mi VS Code y qué más debo poner yo.
> (Se adjuntaron las consignas de la profesora y la carpeta del módulo.)

**Resultado / qué decidí:** Claude leyó la consigna, el ejemplo de entregable y los prompts de las clases y generó el
proyecto (backend, frontend, tests, documentación). [COMPLETAR: qué opción elegiste y por qué — la propuesta fue la
Opción A, Inscripción a talleres.]

---

## Prompt 2 · Generar el prompt del backend con ayuda de Claude
**Dónde:** claude.ai, conversación nueva. Pegar:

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

**Preguntas que hizo Claude y mis respuestas:** *[COMPLETAR con las reales. Preguntas que suele hacer y decisiones que
el código ya implementa, para que contestes lo que vos prefieras:]*

| Pregunta de Claude | Mi respuesta |
|---|---|
| ¿Cómo se identifica a una persona inscripta? | [COMPLETAR] (el código usa el email, sin distinguir mayúsculas) |
| ¿Qué código HTTP para cupo lleno y email repetido? | [COMPLETAR] (el código usa 409 con `TALLER_FULL` / `ALREADY_ENROLLED`) |
| ¿Cómo se pide la baja: email en el cuerpo o en la URL? | [COMPLETAR] (el código usa `DELETE /talleres/:id/inscripciones/:email`) |
| ¿Se pueden ver talleres llenos en el listado general? | [COMPLETAR] (el código: sí en `/talleres`, no en `/talleres/disponibles`) |
| ¿Qué base usan los tests y se pide permiso para instalarla? | [COMPLETAR] (base en memoria; sí, con permiso) |

**Prompt resultante (referencia, con las cinco partes):**

```text
# Objetivo
Implementar el backend completo de la app de talleres a partir de las historias HU-01 a HU-06, con pruebas de
integración desde el inicio.

# Contexto
- Stack: Node.js + Express + MongoDB (Mongoose). ESM. Vitest + supertest + mongodb-memory-server.
- Modelo Taller: nombre (obligatorio, máx. 80), descripcion (opcional, máx. 500), cupo (entero >= 1),
  inscriptos ([{ nombre, email }]), fechaInicio (fecha).
- Respetá el CLAUDE.md raíz y backend/CLAUDE.md.

# Diseño de la API
- POST   /api/talleres                              → 201 | 400
- GET    /api/talleres                              → 200 (por fecha de inicio)
- GET    /api/talleres/disponibles                  → 200 (solo con lugares libres, con lugaresDisponibles)
- POST   /api/talleres/:id/inscripciones            → 201 | 400 | 404 | 409 (TALLER_FULL, ALREADY_ENROLLED)
- DELETE /api/talleres/:id/inscripciones/:email     → 200 | 400 | 404 (TALLER_NOT_FOUND, ENROLLMENT_NOT_FOUND)
- Éxito: { data }. Error: { error: { code, message, details? } }. Id con formato inválido → 400.
- El email se normaliza (trim + minúsculas). Errores centralizados en un middleware.

# Forma de trabajo
1. Primero mostrame el plan completo (archivos por capa, aislamiento de la base en los tests, orden de las historias,
   decisiones sobre concurrencia). Esperá mi aprobación.
2. Por cada historia: tests primero, verlos fallar, implementar lo mínimo, verlos pasar, resumen corto.

# Restricciones
- Si un test falla, no lo modifiques: corregí el código; si creés que el test está mal, explicame y esperá.
- No agregues funcionalidades fuera de las historias. No toques el frontend.
- Pedime permiso antes de instalar cualquier librería. Los tests nunca usan la base de desarrollo ni Atlas.
- Nada de secretos ni URLs fijas: todo desde variables de entorno. No hagas commits.

# Formato de salida
Plan primero. Después, un bloque por historia con tests escritos, resultado en rojo, archivos implementados y verde.

# Terminado cuando
- Todos los tests de backend pasan, incluidos los casos borde: último lugar, email repetido con otras mayúsculas,
  baja de alguien no inscripto, taller inexistente, cantidades inválidas y pedidos simultáneos.
- Cada endpoint responde con el formato acordado y los códigos correctos.
- Al final, el resultado completo de npm test.
```

**Resultado / qué decidí:** [COMPLETAR]

---

## Prompt 3 · Generar el prompt del frontend con ayuda de Claude
**Dónde:** claude.ai, conversación nueva. Pegar:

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

**Preguntas de Claude y mis respuestas:** [COMPLETAR con las reales]

**Resultado / qué decidí:** [COMPLETAR]

---

## Prompt 4 · Verificar el estado y correr los tests
**Dónde:** Claude Code en VS Code, con la carpeta del proyecto abierta.

```text
Verificá el estado del proyecto. No modifiques nada.
1. Ejecutá npm test en backend/ y en frontend/ y decime cuántos tests pasan y cuántos fallan.
2. Confirmá que existen docs/user-stories.md y docs/api.md y resumime los endpoints.
3. Verificá que backend/.env y frontend/.env existan y tengan las variables (sin mostrarme los valores).
4. Verificá que .env esté en el .gitignore y que existan los .env.example.
Decime si falta algo y cerrá los procesos que queden corriendo.
```

**Resultado / qué decidí:** [COMPLETAR: cuántos tests pasaron / fallaron y qué hiciste]

---

## Prompt 5 · Revisión del backend con el subagente revisor
**Dónde:** Claude Code.

```text
Usá el subagente revisor para revisar todo backend/src contra las reglas del CLAUDE.md raíz y de backend/CLAUDE.md.
Revisá especialmente:
- separación de capas (nada de lógica de negocio en routes o controllers),
- formato único de respuestas y errores,
- códigos HTTP correctos (200, 201, 400, 404, 409, 500),
- validación de entrada en todos los endpoints,
- secretos o URLs fijas en el código.
Listá cada problema con archivo, línea y sugerencia. No apliques cambios.
```

**Resultado / qué decidí:** [COMPLETAR: lista de hallazgos del revisor y cuáles decidiste corregir]

---

## Prompt 6 · Corregir un hallazgo con test primero
**Dónde:** Claude Code. Este es el prompt que respalda la sección «Corrección sobre lo que generó Claude» del entregable.

```text
Corregí este punto del informe del revisor: [DESCRIBIR EL HALLAZGO ELEGIDO].
Como cambia un comportamiento, primero agregá el test que lo cubre y mostrame que falla (en rojo). Después corregí el
código y ejecutá npm test hasta que pase todo. No toques nada que no esté en esta lista y no modifiques tests
existentes para que pasen.
```

**Resultado / qué decidí:** [COMPLETAR: qué problema era, cómo lo detectaste, test en rojo y luego en verde]

---

## Prompt 7 · ¿Está listo para producción?
**Dónde:** Claude Code.

```text
Revisá si el proyecto está listo para publicarse en producción. No modifiques nada.
1. Buscá URLs, puertos o credenciales fijas en el código (localhost, contraseñas).
2. Verificá que todas las configuraciones salgan de variables de entorno y que los .env.example estén completos.
3. Revisá en el historial de Git que nunca se haya subido un .env ni un secreto.
4. Revisá si la conexión a MongoDB se reutiliza entre pedidos (necesario en serverless como Vercel).
5. Ejecutá la suite completa de tests.
6. Decime qué habría que cambiar antes de publicar, ordenado por importancia.
```

**Resultado / qué decidí:** [COMPLETAR]

---

## Prompt 8 · README y verificación de los pasos
**Dónde:** Claude Code.

```text
Revisá el README.md contra el código y la documentación reales del repo: ¿los pasos para correrlo en local, las
variables de entorno y los comandos de test son correctos? Mostrame las diferencias antes de modificar nada.
```

**Resultado / qué decidí:** [COMPLETAR: seguí los pasos desde cero; ¿algo falló?]

---

## Prompt 9 · Plan de deploy a Vercel (plan antes de código)
**Dónde:** Claude Code. De este prompt sale la **captura del plan** que pide la consigna: Claude propone un plan, lo
revisás y anotás qué ajustaste antes de aprobar.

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

**Plan propuesto por Claude (pegar captura en el entregable):** [COMPLETAR]

| Lo que proponía el plan | Lo que ajusté y por qué |
|---|---|
| [COMPLETAR] | [COMPLETAR] |

**Resultado / qué decidí:** [COMPLETAR]
