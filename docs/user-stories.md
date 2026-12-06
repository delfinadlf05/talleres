# Historias de usuario · Talleres

Tablero de Trello con las listas **Backlog → En progreso → En revisión → Hecho**. Cada historia se carga como una tarjeta
con el título `HU-XX …`, la historia en la descripción y los criterios como checklist «Criterios de aceptación».

Reglas del dominio: el taller tiene nombre, descripción, cupo, inscriptos (nombre y email) y fecha de inicio.
Nombre del taller: obligatorio, no solo espacios, máximo 80 caracteres sin contar los espacios de los extremos.
Cupo: entero ≥ 1. Email: se compara sin distinguir mayúsculas.

---

## HU-01 Crear taller
**Como** organizadora del centro cultural
**quiero** crear un taller con nombre, descripción, cupo y fecha de inicio
**para** ofrecerlo y que las personas puedan inscribirse.

**Criterios de aceptación**
- [ ] El nombre es obligatorio, no puede ser solo espacios y admite hasta 80 caracteres (sin contar espacios de los extremos).
- [ ] El cupo debe ser un entero ≥ 1: 0, negativos y decimales responden 400 señalando el campo `cupo`.
- [ ] La fecha de inicio es obligatoria y válida; si no, 400 señalando `fechaInicio`.
- [ ] El taller nuevo se crea con 201, sin inscriptos y con todos sus lugares disponibles.
- [ ] Si un dato es inválido, el error se ve junto al campo y no se crea el taller.

## HU-02 Ver talleres
**Como** persona interesada en los talleres
**quiero** ver la lista de talleres
**para** conocer qué se ofrece, cuándo empieza y cuántos lugares quedan.

**Criterios de aceptación**
- [ ] Cada taller muestra nombre, descripción, fecha de inicio, cupo, lugares disponibles e inscriptos.
- [ ] Los talleres se ordenan por fecha de inicio, el más próximo primero.
- [ ] Si no hay talleres, se muestra un mensaje de lista vacía.
- [ ] Mientras se cargan los datos se muestra un indicador de carga.
- [ ] Si la API falla, se muestra un mensaje de error legible con un botón «Reintentar».

## HU-03 Inscribirse a un taller
**Como** persona interesada
**quiero** inscribirme a un taller con mi nombre y email
**para** reservar un lugar.

**Criterios de aceptación**
- [ ] Con cupo y un email no inscripto: responde 201 y los lugares disponibles bajan en uno.
- [ ] Se puede ocupar el último lugar (cupo exacto): queda en 0 lugares disponibles.
- [ ] Con el cupo completo responde 409 `TALLER_FULL` con el motivo y no agrega a nadie.
- [ ] Con un email ya inscripto, aunque cambien las mayúsculas o los espacios, responde 409 `ALREADY_ENROLLED`.
- [ ] Taller inexistente responde 404; id inválido, nombre vacío o email inválido responden 400.

## HU-04 Darse de baja de un taller
**Como** persona inscripta
**quiero** darme de baja de un taller
**para** liberar mi lugar si ya no puedo asistir.

**Criterios de aceptación**
- [ ] Dar de baja a una persona inscripta responde 200, la saca de la lista y libera un lugar.
- [ ] El email se busca sin distinguir mayúsculas.
- [ ] Si la persona no estaba inscripta responde 404 `ENROLLMENT_NOT_FOUND`; si el taller no existe, 404 `TALLER_NOT_FOUND`.
- [ ] Antes de dar de baja se pide confirmación; si se cancela, no se da de baja.
- [ ] El lugar liberado puede ocuparlo otra persona aunque el taller estuviera lleno.

## HU-05 Ver talleres con cupo disponible
**Como** persona interesada
**quiero** ver solo los talleres que tienen lugares libres, con cuántos quedan
**para** no perder tiempo en talleres completos.

**Criterios de aceptación**
- [ ] Solo se listan talleres con al menos un lugar libre; los llenos no aparecen.
- [ ] Cada taller indica cuántos lugares quedan (`lugaresDisponibles`).
- [ ] Un taller lleno vuelve a aparecer cuando alguien se da de baja.
- [ ] Si ningún taller tiene cupo, se muestra un mensaje específico.

## HU-06 Validación y manejo de errores
**Como** usuaria
**quiero** recibir mensajes claros cuando algo sale mal
**para** entender qué corregir o cuándo reintentar.

**Criterios de aceptación**
- [ ] Los datos inválidos se rechazan con 400, `VALIDATION_ERROR` y el detalle por campo.
- [ ] Los recursos inexistentes responden 404 y los errores inesperados 500, sin exponer detalles internos.
- [ ] Todas las respuestas de error de la API usan el formato `{ error: { code, message, details? } }`.
- [ ] El frontend muestra el mensaje de la API en lenguaje legible.
- [ ] Los mismos límites de validación se aplican en frontend y backend.

---

## Cobertura de los endpoints de negocio
| Endpoint de la consigna | Historia |
|---|---|
| Inscribir (solo con cupo y sin email repetido) | HU-03 |
| Dar de baja (libera cupo; 404 si no estaba) | HU-04 |
| Listar talleres con cupo disponible | HU-05 |
| Crear y listar talleres | HU-01, HU-02 |
