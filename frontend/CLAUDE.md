# Frontend (React + Vite)

## Componentes
- Solo componentes funcionales con hooks. Sin clases.
- Un componente por archivo, nombre en PascalCase (`TallerCard.jsx`), exportado por defecto.
- Componentes chicos y con una sola responsabilidad.

## Carpetas (`src/`)
- `components/`: componentes reutilizables (`TallerForm`, `TallerList`, `TallerCard`, `InscripcionForm`, `Campo`).
- `pages/`: pantallas completas (`TalleresPage`).
- `hooks/`: hooks propios (`useTalleres`).
- `services/`: llamadas al backend (`api.js`).
- `utils/`: validaciones (misma regla que el backend).
- `__tests__/`: tests de componentes, hook, servicios y validaciones.

## Llamadas al backend
- Todas pasan por `src/services/api.js`. Los componentes no usan `fetch` directamente.
- La URL base sale de `import.meta.env.VITE_API_URL`; nunca hardcodeada.
- Manejar siempre los estados de carga, vacío y error, con mensajes legibles (el `message` del contrato de la API).

## Tests
- Vitest + Testing Library + jsdom. Buscar elementos por rol y texto, no por clases CSS.
- En tests de componentes, simular `services/api.js`; no llamar al backend real.

## Otros
- Variables: solo las que empiezan con `VITE_` (ver `.env.example`). Nada secreto: el frontend es público.
- Estilos en CSS plano, sin librerías de UI ni de estado global.
- Fechas: se guardan como medianoche UTC; mostrarlas con `timeZone: 'UTC'` para no correrlas un día.
- Comandos: `npm run dev`, `npm test`, `npm run build`.
