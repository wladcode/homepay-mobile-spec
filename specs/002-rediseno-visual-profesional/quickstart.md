# Quickstart: validar el rediseño visual

Cómo comprobar que el rediseño cumple la spec sin romper nada. Arranque de la app y juego de
datos: los de [001/quickstart.md](../001-control-gastos-hogar/quickstart.md).

## 0. Antes de empezar (línea base)

Con la versión **anterior** al rediseño y un juego de datos de ejemplo:

1. Genera un **respaldo** y guárdalo (`antes.json`).
2. Exporta los 3 reportes de marzo en PDF y en Excel, con el filtro "Todos" (6 archivos `antes-*`).
3. Toma una captura de cada una de las 8 pantallas, de cada diálogo de la sección 3b, del
   splash y del ícono de la app.
4. Guarda la **huella** (SHA-256) de los archivos que no deben cambiar:
   `cd mobile && sha256sum src/datos/* src/logica/* tests/logica/* > ../specs/002-rediseno-visual-profesional/linea-base/huella.txt`
5. Genera la **referencia de exportados** para las pruebas en
   `mobile/tests/presentacion/__referencia__/`: el texto visible del PDF y las celdas del Excel
   actuales para los 3 reportes (research D9).

## 1. No regresión (automática)

```bash
cd mobile
npm test        # toda la suite de 001 pasa sin modificar ninguna prueba existente
npm run lint
npx tsc --noEmit
```

Además, `sha256sum -c ../specs/002-rediseno-visual-profesional/linea-base/huella.txt` debe
responder `OK` en todos los archivos.

Resultado esperado: todo pasa, incluidas las pruebas nuevas de `tests/presentacion/`:
- contenido de los exportados igual a la referencia de §0;
- ningún color hex fuera del `:root` del PDF;
- contraste AA;
- 5 tamaños de letra o menos.

Verificación por búsqueda en el código ([contrato guía visual](./contracts/guia-visual.md), reglas 1–3 y 5–7). Es una
prueba técnica **complementaria**: SC-002 se comprueba sin herramientas, con la tarjeta de
referencia de la paleta (§3, Principio IV).

```bash
grep -rnE "#[0-9a-fA-F]{3,8}\b|\brgb\(" app src/ui src/exportar | grep -v "src/ui/tema.ts"   # vacío (\b: argb() no cuenta)
grep -rnE "fontSize: ?[0-9]" app src                                                    # vacío
grep -rnE "(padding|margin|gap)[A-Za-z]*: ?[1-9]" app src                               # vacío
grep -rnE "import \{[^}]*\bText\b[^}]*\} from \"react-native\"" app src/ui | grep -v "src/ui/Texto.tsx"  # vacío (regla 5)
grep -rn "Alert\.alert" app src/ui                                                      # vacío (regla 6)
grep -rnE "numberOfLines|ellipsizeMode" app src/ui | grep -v "src/ui/Barras.tsx"        # vacío (regla 7)
```

## 2. Datos y respaldos intactos (SC-005)

1. Instala la versión rediseñada **sobre** la anterior, sin desinstalar. Todos los gastos, tipos y
   presupuestos siguen ahí y los totales del día y del mes son los mismos que en las capturas.
2. Restaura `antes.json`. El resumen muestra 0 nuevos y 0 actualizados, y no aparece ningún error.
3. Genera un respaldo nuevo y restáuralo en un teléfono con la versión anterior. Funciona.
4. Recorre completa la guía [001/quickstart.md](../001-control-gastos-hogar/quickstart.md). Todos
   los escenarios dan los mismos resultados y mensajes (SC-003).

## 3. Lista de verificación visual (SC-001, SC-002)

Recorre las 8 pantallas: confirmar catálogo, día, gasto (nuevo y con error), catálogo,
presupuesto (con aviso de 80% y de superado), dashboard (1 serie, comparativa de 2 meses y de
12 meses) y reportes y ajustes. Hazlo en un teléfono de **360 pt** de ancho (p. ej., Android de
gama media) y en uno de **430 pt** (p. ej., iPhone Pro Max), ambos en vertical. En cada uno marca:

- [ ] El título de la pantalla tiene el mismo tamaño y la misma posición que en las demás.
- [ ] Los títulos de sección se ven en azul marino y con la misma separación.
- [ ] Las tablas y listas tienen encabezado diferenciado y los montos alineados a la derecha.
- [ ] Los totales se ven en azul marino (en rojo si son negativos) y más grandes que los montos
      de cada fila.
- [ ] En los formularios, las etiquetas, los campos, los errores y los botones se ven igual que en
      los demás formularios.
- [ ] El botón principal es azul marino y se distingue a simple vista.
- [ ] Los avisos llevan su texto, y no solo un color.
- [ ] **SC-002**: con la **tarjeta de referencia de la paleta** (`linea-base/tarjeta-paleta.html`,
      abierta en otra pantalla o impresa) al lado, ningún color de la pantalla falta en la
      tarjeta, salvo los colores de los tipos de gasto y los íconos emoji de las pestañas. Ningún
      texto tiene un tamaño distinto de los 5 que muestra la tarjeta.
- [ ] Con el tamaño de letra del teléfono en "Grande" (≈130%), en 360 pt, nada se superpone, no
      hay desplazamiento horizontal y todos los botones se alcanzan.
- [ ] Con el tamaño de letra del teléfono al máximo, el texto de la app no pasa del tamaño que tenía en "Grande".
- [ ] Un monto de `$123.456,78`, una descripción de 40 caracteres y un aviso se ven completos.
      Solo el nombre de un tipo largo dentro de una barra del gráfico puede terminar en "…", y
      ese nombre se ve completo en la tabla de la misma pantalla. Los chips de tipo largos pasan
      a 2 líneas.
- [ ] Los bordes de los campos se ven claramente sobre el fondo blanco, y la barra más clara de
      una comparativa de 12 meses se distingue del fondo.
- [ ] Un saldo libre negativo se ve como "-$45,00" en rojo (error), y uno de $0,00 o positivo en
      verde (como hoy). Una diferencia negativa del presupuesto va en rojo.
- [ ] En la comparativa de 2 meses (dashboard), una subida del gasto va en rojo y una bajada en
      verde.
- [ ] Ninguna pantalla se desplaza en horizontal.
- [ ] Botones y chips: se aclaran al presionarlos; deshabilitados se ven grises y no responden;
      el chip seleccionado lleva el color de acento o el del tipo.
- [ ] En la comparativa de 12 meses, cada barra muestra su mes abreviado ("Ene", "Feb"…) junto
      al valor.
- [ ] Al pulsar "Exportar PDF", los dos botones se deshabilitan y solo el PDF muestra el círculo
      de carga; al terminar, o si falla, vuelven a la normalidad.
- [ ] Con TalkBack (Android) o VoiceOver (iOS): el título de cada pantalla y los títulos de sección se anuncian como
      "encabezado", un total se lee como "Total: $450,00" y un aviso se lee completo de una vez.

## 3b. Diálogos, ícono, splash y barra de estado (FR-021, FR-022)

Requiere una **compilación nueva** (development build o EAS). El ícono y el splash no se
actualizan con la recarga de Expo Go.

- [ ] Abre cada diálogo y compara título, mensaje, botones y su orden con las capturas del paso 0
      (o con el código de 001). Deben ser idénticos:
  - eliminar gasto;
  - eliminar presupuesto;
  - eliminar tipo (sin registros, y con registros → "Eliminar todo" → "Confirmar eliminación");
  - reasignar;
  - restaurar respaldo → "Respaldo restaurado";
  - revisar catálogo;
  - exportar sin datos;
  - respaldo no válido.
- [ ] Todos los diálogos tienen el estilo de la app: tarjeta blanca, título en negrita, botón
      principal azul marino y la acción de eliminar en rojo (error).
- [ ] En cada confirmación, "Cancelar" cierra el diálogo **sin** eliminar, reasignar ni restaurar
      nada.
- [ ] El botón atrás de Android y tocar fuera del diálogo **no** lo cierran ni hacen nada, como
      hoy.
- [ ] Un diálogo sin botones propios (p. ej., "Respaldo no válido") muestra un único botón "OK".
- [ ] Con TalkBack o VoiceOver, al abrirse el diálogo se anuncia su título como encabezado, y no
      se puede llegar a la pantalla que queda detrás.
- [ ] Excepción conocida: los errores "No se pudieron leer los datos" y "No se pudo guardar"
      siguen con el diálogo nativo del sistema (research D16).
- [ ] El splash tiene fondo azul marino con el símbolo blanco.
- [ ] El ícono de la app (lanzador de Android e inicio de iOS) tiene el mismo dibujo que antes,
      ahora en tonos de azul marino.
- [ ] La barra de estado se lee (texto oscuro sobre fondo claro) en todas las pantallas, también
      con el teléfono en modo oscuro: la app sigue en tema claro.

## 4. Reportes (SC-004)

Exporta los mismos 6 archivos del paso 0 (`despues-*`) y compáralos con los `antes-*`:

- [ ] **PDF**: los registros, montos, totales y líneas de encabezado son idénticos.
- [ ] **PDF**: aparece "HomePaymentControl" arriba y la cabecera de la tabla en azul marino.
- [ ] **PDF**: con 60 gastos o más, la cabecera se repite en cada página y no hay filas cortadas.
- [ ] **PDF**: el pie repite exactamente la línea "Generado: …" del encabezado, sin número de
      página, igual en Android e iOS.
- [ ] **Excel**: las filas y los valores son idénticos y los montos se suman como números.
- [ ] **Excel**: el título está en negrita y combinado. Los encabezados de columna van en negrita
      blanca sobre azul marino y tienen autofiltro. El total va en negrita con una línea encima.
      Ninguna columna muestra "#####".
- [ ] Un chip activo de un tipo con color claro muestra el texto oscuro y se lee bien.
- [ ] **PDF y Excel**: en la comparativa de 2 meses, las diferencias positivas van en rojo y las
      negativas en verde. Los textos y valores son los mismos que en `antes-*`.

## 5. Uso (SC-007, SC-008)

- [ ] Registrar un gasto sigue tomando menos de 30 s.
- [ ] Muestra a 10 personas la pantalla del día y un PDF. Al menos 9 señalan el total en menos de
      5 s, y al menos 8 califican la app como "profesional" o "muy profesional" (SC-006).
