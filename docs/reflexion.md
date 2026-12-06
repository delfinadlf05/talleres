# Reflexión

## 1. ¿Qué decisiones tomé yo y cuáles tomó Claude?
Las reglas de negocio salieron de la consigna y elegí trabajar sobre la Opción A (inscripción a talleres de un centro cultural) porque permite probar validaciones claras de cupo y duplicados. Claude propuso la separación en capas (routes, controllers, services, models), el formato único `{ data }` / `{ error: { code, message } }`, el código 409 para cupo lleno y email repetido, y el envío del email por URL en la baja. Acepté esa arquitectura porque ordena bien el código, pero al desplegar decidí flexibilizar la configuración de CORS en `backend/src/app.js` y cambiar el puerto local a 3001 porque el puerto 3000 estaba ocupado por un servicio del sistema en mi computadora.

## 2. ¿Qué error o problema encontré en lo que generó Claude y cómo lo detecté?
Al revisar manualmente el archivo `backend/src/validators/taller.validator.js`, detecté que la validación del cupo verificaba que fuera un número entero mayor o igual a 1, pero no establecía ningún límite máximo, permitiendo crear talleres con valores absurdos como un millón de lugares. Para corregirlo aplicando TDD, agregué primero en `backend/tests/talleres.test.js` un caso de prueba que intentaba crear un taller con cupo 501 y verifiqué que fallara en rojo. Luego incorporé `CUPO_MAX: 500` en el validador y volví a ejecutar `npm test` hasta ver los 49 tests en verde.

## 3. ¿Qué prompt funcionó mejor y por qué?
El prompt que mejor funcionó fue el de diseño estructurado en cinco partes (objetivo, contexto, restricciones, formato de salida y criterio de terminado), junto con el pedido explícito de mostrar el plan antes de tocar el código. Definir de antemano los casos borde y el criterio de terminado evitó que se pasaran por alto detalles como la normalización de mayúsculas en los correos o la baja de personas no inscriptas, y me permitió revisar el plan de despliegue en Vercel antes de aplicarlo.

## 4. Si empezara de nuevo, ¿qué haría distinto en la forma de organizarme?
Si arrancara de nuevo, iría sacando y guardando todas las capturas de pantalla en una carpeta ordenada a medida que avanzo en cada paso, en lugar de juntarlas al final. También probaría el despliegue en Vercel con una versión mínima desde el principio para detectar antes los ajustes de variables de entorno (`VITE_API_URL`, `CORS_ORIGIN` y la obligación de hacer redeploy tras modificarlas) sin perder tiempo depurando bloqueos entre frontend y backend.
