# Reflexión

> **BORRADOR para reescribir con tus palabras.** Debe tener entre 15 y 25 líneas y mostrar *tu* criterio. Los datos
> técnicos de abajo son reales del proyecto (podés usarlos como ejemplos), pero lo que va en primera persona tiene que
> reflejar lo que de verdad decidiste y viviste: cambiá o borrá lo que no sea así y completá los [corchetes].

## 1. ¿Qué decisiones tomé yo y cuáles tomó Claude?
Las reglas de negocio vinieron de la consigna, y yo elegí [COMPLETAR: la opción A y por qué]. Claude propuso la
estructura en capas (routes, controllers, services, models), el formato `{ data }` / `{ error: { code, message } }`, el
uso de 409 para cupo lleno y email repetido, poner el email en la URL de la baja y hacer la inscripción con una única
operación atómica en la base. [COMPLETAR: cuáles de estas aceptaste tal cual, cuáles cambiaste y por qué — por ejemplo, si
preferías un 400 en lugar de 409 o el email en el cuerpo de la baja.]

## 2. ¿Qué error o problema encontré en lo que generó Claude y cómo lo detecté?
[COMPLETAR con el hallazgo REAL que corregiste, el mismo de la sección «Corrección» del entregable. Contá: qué estaba
mal, cómo lo detectaste (subagente revisor, un test que no pasó, probando a mano) y cómo lo corregiste con el test
primero. Si lo encontraste al correr los tests por primera vez, ese también vale.]

## 3. ¿Qué prompt funcionó mejor y por qué?
[COMPLETAR. Candidatos: el prompt con las cinco partes (objetivo, contexto, restricciones, formato y criterio de
terminado) o el de corrección con «primero el test en rojo, después el código». Explicá por qué: por ejemplo, que el
criterio de terminado evitó que Claude diera por cerrada la tarea sin los casos borde.]

## 4. Si empezara de nuevo, ¿qué haría distinto en la forma de organizarme?
[COMPLETAR. Ideas basadas en el proceso: escribir las historias con criterios medibles antes de pedir código, correr
el subagente revisor después de cada historia y no al final, guardar las capturas del plan y de los tests en rojo
mientras trabajo y no después, y probar el deploy desde el principio con una versión mínima.]
