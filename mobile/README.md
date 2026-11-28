# HomePaymentControl (app móvil)

App Expo (React Native + TypeScript) que implementa las specs
`specs/001-control-gastos-hogar` (funcionalidad) y `specs/002-rediseno-visual-profesional`
(guía visual) de este repositorio. Funciona sin conexión: todos los datos viven en
`datos.json` dentro del teléfono.

## Arrancar

```bash
npm install
npx expo start        # escanear el QR con Expo Go
npm test              # pruebas de lógica y presentación
npx tsc --noEmit      # verificación de tipos
```

Instalable Android: `npx eas-cli@latest build -p android --profile preview` o `npx expo run:android`.

## Estructura

- `app/` — pantallas (Expo Router): Día, Presupuesto, Dashboard, Reportes, Ajustes, gasto, catálogo, confirmar catálogo.
- `src/datos/` — modelo, almacenamiento seguro y contexto con las acciones.
- `src/logica/` — funciones puras (dinero, fechas, validaciones, cálculos, reportes, respaldo).
- `src/exportar/` — PDF (`expo-print`) y Excel (`xlsx-js-style`).
- `src/ui/` — guía visual (`tema.ts`) y componentes compartidos.
- `tests/` — pruebas unitarias (`jest-expo`).

La validación manual está en `specs/001-control-gastos-hogar/quickstart.md` y
`specs/002-rediseno-visual-profesional/quickstart.md`.
