# Quickstart: validar el rediseño "Cuaderno cálido"

Guía para comprobar que el rediseño cumple la spec sin romper nada. Los detalles de tokens y
exportados están en [contracts/guia-visual.md](./contracts/guia-visual.md),
[contracts/presentacion-exportados.md](./contracts/presentacion-exportados.md) y
[data-model.md](./data-model.md).

## 0. Preparación

1. Desde `mobile/`: `npm install` y `npx expo start` (QR con Expo Go). Para ícono y splash hace falta una
   compilación de desarrollo (`npx expo run:android` o EAS).
2. **Tarjeta de referencia**: abrir o imprimir la tarjeta con los 18 colores de la Tabla 1, los tonos
   derivados (rampa de `tinta`, `fondo` como fila alterna), los 6 colores de categoría, los 7 niveles de
   texto y los ~25 íconos. Se regenera desde `tema.ts` (reemplaza a `linea-base/tarjeta-paleta.html`).
3. **Datos de ejemplo**: los de [001/quickstart.md](../001-control-gastos-hogar/quickstart.md) más los de
   003, y además: un día con $45,00; diciembre con $1.000,00 proyectado y $720,00 real; una categoría al
   80 % y otra superada; octubre a diciembre con gastos; una categoría personalizada con color propio.
4. **Línea base** (antes de implementar, en `linea-base/`): capturas de la versión azul marino, PDF y
   Excel de los 3 reportes para "Mes · Marzo 2026 · Todos", y huella SHA-256 de `reportes.ts`,
   `dinero.ts`, `fechas.ts` y `validaciones.ts`.

## 1. Comprobaciones automáticas (desarrollador)

```bash
cd mobile
npx expo lint && npx tsc --noEmit && npm test
```

Esperado: todo pasa; `tests/logica/` existentes sin modificar; nuevas pruebas de colores de fábrica,
avance, resumen de filtros, tema y exportados en verde. Las búsquedas de [research R13](./research.md#r13)
no devuelven resultados.

## 2. Datos y compatibilidad (SC-031, FR-010)

| Paso | Esperado |
|------|----------|
| Instalar la versión anterior, crear datos, cambiar el color de una categoría predeterminada, actualizar | Todos los datos siguen; las 4 predeterminadas sin tocar pasan a la paleta nueva ("pago de deudas" en ciruela); la editada conserva su color |
| Restaurar un respaldo generado con la versión anterior | Sin errores; mismos resultados que el paso anterior |
| Restaurar en la versión anterior un respaldo de la nueva | Sin errores; las predeterminadas llegan con los colores nuevos |
| Combinar: teléfono A (nuevo, instalado después) + respaldo de B con un color elegido en "otros" | "otros" queda con el color elegido en B |
| Crear categoría | Se ofrecen exactamente los 6 colores de la Tabla 2 |

## 3. Recorrido visual (360 × 780 pt, texto al 100 %; luego 430 pt y texto al 130 %)

| Pantalla | Verificar | SC |
|----------|-----------|----|
| Todas | Fondo crema; título en serif a la izquierda; sin azul fuera de categorías; terracota solo donde permite §1 del contrato; ningún emoji ni ◀ ▶ ↑ ↓ ← ℹ ✓ ✕ | 001–005, 007, 015, 016 |
| Barra inferior | Íconos de línea; activa en terracota con píldora; etiquetas completas (al 130 % pueden ir en 2 líneas) | 011, 021 |
| Día | "TOTAL DEL DÍA" $45,00 como texto más grande; "Agregar gasto" anclado y visible; filtros plegados con resumen; día vacío: $0,00 + "Aún no registras gastos este día." una vez y sin filtros | 006, 023, 028, 029 |
| Presupuesto | Tira de meses en 1 línea; $720,00 con barra salvia y "72 % del presupuesto de diciembre"; mes sin presupuesto con aviso informativo y sin barra | 006, 013 |
| Dashboard | Segmentado Día/Semana/Mes; cifra "Total del periodo"; periodo vacío: "Sin movimientos en este periodo." una vez; comparar oct–dic en tonos de tinta de claro a oscuro; con 4+ meses, etiqueta por barra | 006, 014, 024 |
| Reportes | Segmentado "Resumen/Comparativa/Detalle"; fila "Filtros" y comienzo de la vista previa sin desplazarse; al exportar, ambos botones deshabilitados e indicador junto al texto | 012, 014, 027 |
| Ajustes | Sin selector de año; solo "Generar respaldo" relleno; catálogo sin confirmar como aviso ocre con ícono | 012, 025 |
| Catálogo / Ítems | Fila: punto, nombre, "Predeterminado" debajo en la misma posición, "N ítems", un solo ⋯; menú con Editar/Subir/Bajar/Eliminar (Subir deshabilitado en la primera) | 017, 018 |
| Gasto / formularios | Campos iguales (48 pt, borde, etiqueta encima, error con ícono) | — |
| Estados | Año en curso: flecha "Año siguiente" apagada; al presionar, respuesta antes de soltar; avisos 80 %/superado con ícono y texto distintos | 019, 020, 022, 026 |
| Montos | En listas, alineados a la derecha y en columna; negativos en rojo ladrillo | 009 |
| 130 % | Ninguna pantalla, diálogo u hoja con textos cortados o superpuestos; $123.456,78 se reduce sin cortarse | 010 |

Además: modo oscuro del teléfono → la app sigue clara; "reducir movimiento" → sin animaciones;
lector de pantalla → "Total del día: $45,00", "Más opciones de otros", fila "Filtros" con su estado.

## 4. Exportados (SC-032, SC-033, US4, US5)

1. Exportar los 3 reportes en PDF y Excel con la muestra de la línea base.
2. Comparar con `linea-base/`: mismos registros, columnas, montos y totales; solo cambia la presentación.
3. PDF: "HomePaymentControl" en serif con línea terracota, encabezado de tabla repetido por página, sin
   filas cortadas, total en serif, pie solo con la fecha, aumento en rojo ladrillo y disminución en salvia.
4. Excel: encabezados blancos sobre `tinta`, montos sumables con formato de dólares, negativos en rojo
   ladrillo, total en negrita con borde superior, sin "#####".
5. Repetir en modo avión: la app y el PDF se ven con las mismas fuentes.

## 5. No regresión funcional (SC-030, SC-035)

Ejecutar los escenarios de [001/quickstart.md](../001-control-gastos-hogar/quickstart.md) y
[003/quickstart.md](../003-items-catalogo/quickstart.md): mismos resultados y mensajes, salvo los textos
de FR-001. Cronometrar el registro de un gasto (< 30 s).

## 6. Prueba con usuarios (SC-034, SC-036)

10 personas o más, mismos datos, versión anterior y luego la nueva: ≥ 80 % "bastante/muy cuidada", ≥ 80 %
enviaría el PDF, y ≥ 9 de 10 identifican en < 5 s el total del día, el gasto real del mes y el total del PDF.
