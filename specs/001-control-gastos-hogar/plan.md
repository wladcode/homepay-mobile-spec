# Implementation Plan: HomePaymentControl v0 — Control de gastos del hogar

**Branch**: `001-control-gastos-hogar` | **Date**: 2026-11-18 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-control-gastos-hogar/spec.md`

## Summary

Aplicación móvil (Android e iOS) para registrar gastos diarios, clasificarlos con un catálogo
de tipos, comparar el gasto real con un presupuesto mensual, ver un dashboard, exportar
reportes en PDF/Excel y respaldar/restaurar los datos con un archivo.

**Enfoque técnico en una frase**: una sola app hecha con **Expo (React Native + TypeScript)**
que guarda **todos los datos en un único archivo dentro del teléfono**; todos los totales,
avisos y reportes se calculan al vuelo a partir de ese archivo. No hay servidor, ni cuentas,
ni base de datos en la nube.

### Decisiones clave explicadas en lenguaje de negocio

| Decisión | Qué significa para el negocio |
|----------|-------------------------------|
| **Una sola app con Expo** para Android e iOS | Un solo código para ambos teléfonos. Se puede probar en un celular real **el mismo día** con la app gratuita *Expo Go* (escaneando un código QR), sin pasar por las tiendas. Cuando se quiera un instalable (APK), se genera con un comando. |
| **Sin servidor ni cuentas** | No hay costos mensuales de hosting, no hay contraseñas que gestionar y los datos financieros nunca salen del teléfono (Principio V). La app funciona sin internet. |
| **Todos los datos en un archivo del teléfono** (en vez de una base de datos) | Una familia registra, como mucho, unos miles de gastos al año: cabe holgadamente en un archivo pequeño. Es la opción más simple de construir y de mantener, y ese **mismo formato** sirve como archivo de respaldo, así que respaldar es casi "copiar el archivo". |
| **Totales y avisos calculados al instante, no guardados** | Nunca puede haber un total desactualizado: si se edita o borra un gasto, el dashboard, los avisos y los reportes ya lo reflejan al volver a ellos (FR-025, SC-005). |
| **Montos guardados en centavos enteros** | Evita los errores de redondeo típicos de las calculadoras de computadora (p. ej., que 0,10 + 0,20 no dé exactamente 0,30). Garantiza que los totales cuadren al centavo (SC-003). |
| **Gráficos dibujados con barras simples**, sin librería de gráficos | Los gráficos pedidos (totales por tipo, comparativas) son barras. Dibujarlas directamente evita una dependencia más y simplifica el mantenimiento. |
| **Recordar cuándo se borró cada registro** | Es la única forma de que, al restaurar un respaldo antiguo, no "resuciten" gastos que el usuario ya había eliminado (FR-032). |
| **Pruebas automáticas solo para los cálculos** | Los totales, avisos, validaciones y la combinación de respaldos son donde un error cuesta dinero o datos. Las pantallas se verifican a mano con la [guía de validación](./quickstart.md), como pide el Principio IV. |

## Technical Context

**Language/Version**: TypeScript 5.x (modo estricto)

**Primary Dependencies**: Expo SDK estable más reciente al iniciar (≥ 54) con Expo Router;
módulos oficiales de Expo: `expo-file-system` (guardar datos), `expo-print` (PDF),
`expo-sharing` (compartir/guardar archivos), `expo-document-picker` (elegir respaldo),
`expo-crypto` (identificadores únicos). Una sola librería externa: `xlsx` (SheetJS) para Excel.
Ver justificación en [research.md](./research.md).

**Storage**: un único archivo JSON en el almacenamiento privado de la app
(`datos.json`), escrito de forma segura (se escribe en un archivo temporal y luego se
reemplaza). Mismo esquema que el respaldo. Ver [data-model.md](./data-model.md).

**Testing**: `jest-expo` para pruebas unitarias de la lógica pura (cálculos, validaciones,
combinación de respaldos). Verificación funcional manual según [quickstart.md](./quickstart.md).

**Target Platform**: Android 10+ e iOS 16+ (los que soporte la versión de Expo elegida).
Prueba inmediata con Expo Go; instalable APK con `eas build` o compilación local.

**Project Type**: mobile-app (una sola app, sin backend)

**Performance Goals**: abrir la pantalla del día y registrar un gasto en < 30 s de uso humano
(SC-001); recálculo de totales imperceptible (< 100 ms) con ~5.000 gastos.

**Constraints**: 100% sin conexión; ningún dato sale del dispositivo salvo que el usuario
comparta un archivo exportado o un respaldo; todo en español de Ecuador, montos `$1.234,56`.

**Scale/Scope**: 1 usuario por instalación; del orden de miles de gastos por año; ~10 pantallas.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cómo lo cumple el plan | Estado |
|-----------|------------------------|--------|
| **I. Simplicidad ante todo** | Una sola app, sin servidor, sin base de datos (un archivo JSON), estado en memoria con React Context, sin librería de gráficos ni de estado global, sin capas "repositorio/servicio". Única dependencia externa: `xlsx`, imprescindible para exportar Excel (FR-028). | ✅ Pasa |
| **II. Idioma y mercado: Ecuador** | Textos en español de Ecuador escritos directamente en las pantallas (sin sistema de traducciones, porque hay un solo idioma). Formateador propio de montos `$1.234,56` probado con pruebas unitarias. | ✅ Pasa |
| **III. Cero alcance fantasma** | Las pantallas y cálculos se derivan 1:1 de FR-001…FR-037. Explícitamente fuera: cuentas, nube, sincronización, notificaciones del sistema, contraseña del respaldo, versión web. | ✅ Pasa |
| **IV. Verificable por una persona no técnica** | Cada historia tiene su escenario en [quickstart.md](./quickstart.md) ejecutable desde la app. Las pruebas automáticas son un apoyo, no reemplazan esa verificación. | ✅ Pasa |
| **V. Respeto por los datos del usuario** | Datos solo en el almacenamiento privado del teléfono; sin permisos de internet usados, sin analítica ni reportes de errores remotos. Eliminar tipo, eliminar gasto y restaurar muestran resumen y piden confirmación. Escritura segura del archivo para no corromperlo. Sin secretos en el código. | ✅ Pasa |

**Re-evaluación post-diseño (Fase 1)**: ✅ Sin cambios. El diseño de datos
([data-model.md](./data-model.md)) y los contratos ([contracts/](./contracts/)) no agregan
componentes nuevos. No hay violaciones que justificar.

## Project Structure

### Documentation (this feature)

```text
specs/001-control-gastos-hogar/
├── plan.md              # Este archivo
├── research.md          # Fase 0: decisiones técnicas y alternativas
├── data-model.md        # Fase 1: entidades, reglas y combinación de respaldos
├── quickstart.md        # Fase 1: guía de validación manual
├── contracts/
│   ├── formato-respaldo.md   # Formato del archivo de respaldo (y de datos.json)
│   └── archivos-exportados.md # Contenido de los PDF y Excel
└── tasks.md             # Fase 2 (/speckit-tasks; no lo crea este comando)
```

### Source Code (repository root)

```text
mobile/                         # App Expo (única pieza de software del proyecto)
├── app/                        # Pantallas (Expo Router: cada archivo es una pantalla)
│   ├── _layout.tsx             # Carga los datos y provee el contexto global
│   ├── confirmar-catalogo.tsx  # Primer uso: revisar y confirmar catálogo (FR-005)
│   ├── gasto.tsx               # Formulario crear/editar gasto
│   ├── catalogo.tsx            # Gestión de tipos de gasto (US2)
│   └── (tabs)/
│       ├── _layout.tsx         # Pestañas + selector de año visible (FR-001)
│       ├── index.tsx           # Día (US1)
│       ├── presupuesto.tsx     # Presupuesto mensual y avisos (US3)
│       ├── dashboard.tsx       # Dashboard (US4)
│       ├── reportes.tsx        # Reportes y exportación (US5)
│       └── ajustes.tsx         # Catálogo, respaldo y restauración (US6)
├── src/
│   ├── datos/
│   │   ├── modelo.ts           # Tipos TypeScript de las entidades
│   │   ├── almacen.ts          # Leer/escribir datos.json de forma segura
│   │   └── contexto.tsx        # Estado en memoria + acciones (agregar, editar, eliminar…)
│   ├── logica/                 # Funciones puras, sin React (todas con pruebas)
│   │   ├── dinero.ts           # Centavos ↔ texto, formato $1.234,56, validación 2 decimales
│   │   ├── fechas.ts           # Hoy, semana lunes-domingo, rangos de periodos
│   │   ├── validaciones.ts     # Reglas de gasto, presupuesto y catálogo con mensajes
│   │   ├── calculos.ts         # Totales, conteos, proyectado vs. real, avisos 80%/100%
│   │   ├── reportes.ts         # Filtrado y armado de los 3 reportes
│   │   └── respaldo.ts         # Validar archivo, combinar y resumir (nuevos/actualizados/sin cambios)
│   ├── exportar/
│   │   ├── pdf.ts              # Reporte → HTML → PDF (expo-print)
│   │   └── excel.ts            # Reporte → .xlsx (SheetJS)
│   └── ui/                     # Pocos componentes compartidos: Monto, Barras, Aviso, SinDatos
└── tests/
    └── logica/                 # Pruebas unitarias de src/logica
```

**Structure Decision**: un único proyecto Expo en `mobile/`, separado de los documentos de
Spec Kit en la raíz. La lógica de negocio vive en `src/logica/` como funciones puras: es lo
único que se prueba automáticamente y lo que garantiza que los números cuadren. Las pantallas
llaman a esas funciones; no hay capas intermedias.

## Complexity Tracking

> Sin violaciones de la constitución. No aplica.
