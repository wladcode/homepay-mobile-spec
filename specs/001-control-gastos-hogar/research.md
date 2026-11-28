# Research: HomePaymentControl v0

Fase 0 del plan. No quedaron puntos "NEEDS CLARIFICATION" en el contexto técnico; este
documento registra cada decisión, su motivo y lo que se descartó. Criterio rector:
**Principio I — la opción más simple que cumple la spec**.

---

## 1. Tecnología de la app móvil

- **Decisión**: Expo (React Native) con TypeScript y Expo Router.
- **Motivo (negocio)**: un solo código para Android e iOS; se prueba en un teléfono real en
  minutos con Expo Go, sin cuentas de desarrollador ni tiendas. Generar un APK instalable es
  un comando (`eas build -p android --profile preview` o `npx expo run:android` local).
  Expo Router viene en la plantilla por defecto: cada pantalla es un archivo, sin configurar
  navegación a mano.
- **Alternativas descartadas**:
  - *Flutter*: equivalente en capacidad, pero sin ventaja para este caso y con menos opciones
    listas para PDF/compartir con la misma simplicidad.
  - *Apps nativas separadas (Kotlin + Swift)*: dos códigos, el doble de trabajo.
  - *PWA / web*: excluida por la spec (FR-035).

## 2. Dónde y cómo se guardan los datos

- **Decisión**: un único archivo `datos.json` en el directorio privado de la app
  (`expo-file-system`), cargado completo en memoria al abrir. Cada cambio reescribe el
  archivo: primero a `datos.tmp.json` y luego se reemplaza el original (si el teléfono se
  apaga a mitad, el archivo anterior sigue intacto).
- **Motivo (negocio)**: el volumen es pequeño (≈ 5.000 gastos ≈ menos de 1 MB). Un archivo
  es lo más simple de programar, de entender y de respaldar: **el respaldo usa exactamente el
  mismo formato**, así que no hay que traducir entre "base de datos" y "archivo".
- **Alternativas descartadas**:
  - *SQLite (`expo-sqlite`)*: más potente, pero obliga a definir tablas, migraciones y
    consultas; no aporta nada a este volumen de datos.
  - *AsyncStorage*: en Android tiene límites de tamaño por entrada y añade una dependencia;
    el archivo es igual de simple y sin límite práctico.
  - *Base de datos en la nube / Firebase*: prohibida por la spec (FR-037) y el Principio V.

## 3. Estado de la app en memoria

- **Decisión**: un React Context con los datos y funciones de acción (`agregarGasto`,
  `editarGasto`, …). Cada acción actualiza la memoria y guarda el archivo.
- **Motivo**: React lo trae incluido. Con un solo conjunto de datos no hace falta una
  librería de estado (Redux, Zustand).
- **Totales y avisos**: **no se guardan**; se calculan cuando se muestra cada pantalla con
  funciones puras de `src/logica/calculos.ts`. Así nunca pueden quedar desactualizados
  (FR-025).

## 4. Dinero y fechas

- **Decisión (dinero)**: montos guardados como **enteros en centavos** (`2500` = $25,00).
  La entrada del usuario se valida como texto: acepta coma o punto decimal, rechaza más de
  dos decimales con "El monto debe tener como máximo dos decimales" (FR-011), sin redondear.
  Formato de salida propio `$1.234,56` (punto de miles, coma decimal).
- **Motivo**: evita errores de redondeo; el formateador propio garantiza el mismo resultado en
  todos los teléfonos (el soporte de formatos regionales varía entre dispositivos).
- **Decisión (fechas)**: fechas de gasto como texto `AAAA-MM-DD` (sin hora ni zona horaria);
  marcas de modificación/eliminación como fecha-hora ISO. "Hoy" = fecha local del teléfono.
  Semana = lunes a domingo; si una semana cruza de año, solo cuentan los días del año
  seleccionado.
- **Alternativas descartadas**: librerías de fechas (date-fns, dayjs) — las operaciones
  necesarias son pocas y simples.

## 5. Año seleccionado

- **Decisión**: se guarda solo en memoria y arranca siempre en el año en curso (FR-002). No
  se persiste porque la spec dice que nunca debe recordarse.

## 6. Gráficos del dashboard

- **Decisión**: barras horizontales dibujadas con componentes `View` (ancho proporcional al
  monto), con el color del tipo, y una tabla con los valores exactos.
- **Motivo**: todos los gráficos de FR-022/FR-023 son comparaciones de montos por tipo o por
  periodo: las barras bastan y no requieren librerías.
- **Alternativa descartada**: librerías de gráficos (Victory, Gifted Charts): dependencias
  adicionales (incluido `react-native-svg`) sin necesidad en v0.

## 7. Exportación PDF y Excel

- **Decisión PDF**: armar el reporte como HTML simple y convertirlo con `expo-print`
  (`printToFileAsync`); luego `expo-sharing` para que el usuario lo guarde o envíe.
- **Decisión Excel**: SheetJS (`xlsx`) genera el `.xlsx` en memoria; se escribe con
  `expo-file-system` y se comparte con `expo-sharing`. Los montos se escriben como números
  con formato de moneda para que el usuario pueda sumar en Excel.
- **Motivo**: son las vías oficiales/estándar; `xlsx` es la única dependencia externa del
  proyecto y es imprescindible para FR-028.
- **Alternativa descartada**: exportar CSV en lugar de Excel — la spec pide Excel.

## 8. Respaldo y restauración

- **Decisión**: el respaldo es una copia de `datos.json` con un encabezado de identificación
  (ver [contracts/formato-respaldo.md](./contracts/formato-respaldo.md)), nombrado
  `HomePaymentControl-respaldo-AAAA-MM-DD.json`, compartido con `expo-sharing` (el usuario
  elige Drive, correo, Archivos, etc.). Para restaurar se elige con `expo-document-picker`.
- **Combinación**: registro a registro por identificador, gana la fecha de modificación más
  reciente; las eliminaciones se recuerdan con su fecha ("registros eliminados") y cuentan
  como modificación. Detalle en [data-model.md](./data-model.md#combinación-de-respaldos).
- **Identificadores pensados para combinar sin duplicar**:
  - Tipos predeterminados: id fijo (`necesarios`, `no-necesarios`, …) → coinciden en todos
    los teléfonos.
  - Presupuesto: id = `AAAA-MM` → un mismo mes siempre es el mismo registro.
  - Gastos y tipos personalizados: id aleatorio único (`expo-crypto.randomUUID`). Los tipos
    personalizados se emparejan además por nombre sin distinguir mayúsculas (FR-032).
- **Seguridad**: sin contraseña (supuesto de la spec). Antes de tocar nada se valida el
  archivo completo y se muestra el resumen; si algo falla, no se modifica ningún dato
  (FR-033, FR-034).

## 9. Pruebas

- **Decisión**: `jest-expo` solo sobre `src/logica/` (dinero, fechas, validaciones, cálculos,
  reportes, combinación de respaldos). Sin pruebas de pantallas ni E2E en v0.
- **Motivo**: es donde un error se traduce en totales incorrectos o datos perdidos
  (SC-003, SC-007). Las pantallas se validan con la guía manual (Principio IV).

## 10. Distribución de la v0

- **Decisión**: (1) pruebas internas con Expo Go escaneando un QR; (2) APK de prueba con EAS
  Build (perfil `preview`, plan gratuito) o compilación local. Publicación en tiendas queda
  fuera de esta spec.
- **Nota**: EAS Build es un servicio de *compilación*, no forma parte de la app en
  funcionamiento: la app instalada no se conecta a ningún servidor.

## Propuestas para specs futuras (no se construyen — Principio III)

- Protección con contraseña del respaldo.
- Respaldo automático periódico.
- Pasar a SQLite si el volumen de datos creciera mucho más allá de lo previsto.
