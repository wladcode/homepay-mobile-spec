# HomePaymentControl

App móvil (Android/iOS) sin conexión para que familias en Ecuador registren gastos, los comparen con un presupuesto mensual, vean un dashboard, exporten PDF/Excel y respalden sus datos.

## Stack y decisiones vigentes
- Expo SDK 58 + React Native 0.88 + TypeScript estricto, Expo Router. Código en `mobile/`.
- Sin servidor, cuentas ni BD: todo en un único `datos.json` privado (escritura segura: temporal + reemplazo). Mismo formato que el respaldo.
- Montos en centavos enteros; formato `$1.234,56` solo vía `src/logica/dinero.ts`.
- Totales y avisos se calculan al vuelo, nunca se guardan. Borrados con marca de fecha (no resucitan al restaurar).
- Estado global con React Context (`src/datos/contexto.tsx`); sin librería de estado ni de gráficos (barras propias).
- Exportar: PDF con `expo-print` (CSS generado desde `tema.ts`), Excel con `xlsx-js-style` (única dependencia externa).
- Guía visual única en `src/ui/tema.ts`; usar `Texto` (tope 130%) en vez de `Text` y `mostrarDialogo` en vez de `Alert.alert` en `app/`.
- [003] Esquema `datos.json`/respaldo en `version: 2`; cada cambio de esquema sube `VERSION_ESQUEMA` y agrega una migración pura (`migrarDatos` en `respaldo.ts`) que se aplica al cargar y al restaurar. Respaldos con versión mayor se rechazan con "Actualiza la aplicación".
- [003] Comparar textos del usuario sin mayúsculas ni tildes con `normalizarTexto` (`validaciones.ts`), sin `String.prototype.normalize`. Se usa para duplicados, orden alfabético y búsqueda.
- [003] Los registros sembrados por la app usan un id fijo (`<tipoId>--<slug>`) y `modificado = 2000-01-01T00:00:00.000Z`: no se duplican entre teléfonos y cualquier cambio del usuario gana al combinar.
- [003] Catálogo de dos niveles: `Datos.items` (lista plana con `tipoId`) y `Gasto.itemId?` opcional. El gasto conserva `tipoId` (los totales siguen por categoría) con la invariante `gasto.tipoId === item.tipoId`, que se mantiene en `validarGasto`, `aplicarMoverItem` y `combinar`.
- [003] Eliminar categorías o ítems se bloquea si tienen vínculos (gastos vigentes o montos proyectados); nunca se reasignan ni se borran gastos en cascada (reemplaza FR-009 de 001).

## Arrancar y probar (desde `mobile/`)
- `npm install` · `npx expo start` (QR con Expo Go)
- `npm test` (jest-expo: `tests/logica`, `tests/presentacion`) · `npx tsc --noEmit` · `npx expo lint`
- Validación manual: `quickstart.md` de cada spec.

## Convenciones
- Spec Kit: spec → plan → tasks → implement. Nada fuera de la spec; ideas nuevas = propuesta.
- Español de Ecuador en código de dominio, UI y exportados (`datos/`, `logica/`, `exportar/`, `ui/`).
- `src/logica/` = funciones puras con pruebas; las pantallas (`app/`) las llaman sin capas intermedias.
- Nueva dependencia: `npx expo install`, y solo si se justifica en el plan. No tocar `ios/`/`android/`.
- Lint + typecheck + tests antes de dar algo por terminado.

Las reglas de producto viven en .specify/memory/constitution.md y el estado del producto en specs/README.md


## Spec-kit

* Antes de ejecutar el flujo de `/speckit.specify`, SIEMPRE ejecuta primero el hook `before_specify` (skill `speckit-git-feature`) para crear la rama de la feature, y espera su resultado antes de crear la spec.
* Tras completar `/speckit.specify`, verifica con `git branch --show-current` que estamos en la rama `NNN-nombre-feature` y no en `master`. Si no es así, avísame antes de continuar.
* Al ejecutar `/speckit.plan`, SIEMPRE incluye en `plan.md`, como último paso de la fase final, un paso de mantenimiento: “Actualizar `CLAUDE.md` con las decisiones de diseño y convenciones nuevas de esta feature, una línea por decisión, con referencia a la spec (p. ej. ‘[003] ...’). No incluyas entradas por incluir, asegúrate siempre de que es información transversal y relevante para el proyecto que pueden aprovechar futuras features.”