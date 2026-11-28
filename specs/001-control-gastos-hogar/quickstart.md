# Quickstart: validar HomePaymentControl v0

Guía para comprobar, **usando la app** (Principio IV), que cada historia funciona de punta a
punta. Detalle de datos en [data-model.md](./data-model.md); formatos de archivos en
[contracts/](./contracts/).

## Requisitos

- Computadora con Node.js LTS.
- Un teléfono Android o iPhone con la app **Expo Go** instalada, en la misma red Wi-Fi.

## Arrancar la app

```bash
cd mobile
npm install
npx expo start        # escanear el QR con Expo Go (Android) o la cámara (iPhone)
```

Pruebas automáticas de los cálculos:

```bash
cd mobile
npm test              # todas en verde
```

Instalable Android (opcional): `npx eas build -p android --profile preview` (requiere cuenta
gratuita de Expo) o `npx expo run:android` con Android Studio.

## Escenarios de validación

Antes de cada recorrido completo: desinstalar y reinstalar (o borrar datos de la app) para
partir del primer uso.

### US1 — Gastos del día
1. Abrir la app → ir a Día → intentar "Agregar gasto": aparece el aviso de confirmar catálogo.
2. Confirmar catálogo (5 tipos visibles).
3. Registrar $25,00 "servicios básicos" hoy → aparece en la lista; total del tipo $25,00.
4. Intentar monto `0`, `-50` y `12,345` → mensajes de error respectivos; nada se guarda.
5. Intentar fecha de mañana → "La fecha del gasto no puede ser futura".
6. Registrar $10,00 "otros" como reposición → total de gastos no cambia; 1 reposición, $10,00.
7. Editar un gasto "necesarios" a "no necesarios" → los totales se mueven.
8. Ir a otro día y filtrar "solo reposiciones" + "otros" → solo esas filas.
9. Eliminar un gasto → pide confirmación.

### US2 — Catálogo
1. Crear "entretenimiento" → disponible en el formulario de gasto y en presupuesto.
2. Crear "hogar" y luego "Hogar" → error de nombre repetido.
3. Intentar renombrar/eliminar "necesarios" → error explicativo; cambiar su color y orden sí funciona.
4. Con 5 gastos y 2 meses de presupuesto en "entretenimiento", eliminarlo → mensaje "5 gastos y 2 meses de presupuesto afectados"; probar Cancelar (nada cambia) y luego Reasignar.

### US3 — Presupuesto y avisos
1. Marzo: Sueldo $1.000,00, proyectados $700,00, ahorro $200,00, inversión $100,00 → saldo libre $0,00.
2. Cambiar a proyectados $800 + ahorro $150 + inversión $100 → error; no guarda.
3. Proyectado "no necesarios" $100 → gastos por $80 → aviso 80%; +$20,01 → "superado" (en presupuesto y dashboard).
4. Gasto de $5,00 en un tipo sin proyectado → "superado — sin proyectado".
5. Gasto en un mes sin presupuesto → se guarda; resumen dice "sin presupuesto".

### US4 — Dashboard
1. Con gastos en enero y febrero → comparar: totales por tipo lado a lado y diferencia $/%.
2. Mes sin gastos → "No hay datos disponibles para este periodo".
3. Eliminar un gasto de $50 → al volver al dashboard bajó $50.
4. Cambiar año a 2025, registrar un gasto; volver a 2026 → vista anual compara con 2025.
5. Cerrar y abrir la app → vuelve al año en curso.

### US5 — Reportes
1. Mes con 12 gastos → exportar Detalle en Excel → 12 filas de datos ([contrato](./contracts/archivos-exportados.md)).
2. Exportar Resumen en PDF → muestra año, periodo, filtros y montos `$1.234,56`.
3. Periodo vacío → no exporta; muestra el mensaje de sin datos.

### US6 — Respaldo
1. Generar respaldo → archivo `HomePaymentControl-respaldo-AAAA-MM-DD.json`; guardarlo en Drive/Archivos.
2. En un segundo teléfono con gastos propios, restaurarlo → resumen (nuevos / actualizados / sin cambios) → confirmar → están los datos de ambos, sin duplicados.
3. Editar un gasto en el teléfono A después del respaldo; restaurar en A → queda la versión editada.
4. Eliminar un gasto después del respaldo; restaurar → sigue eliminado y no figura como nuevo.
5. Intentar restaurar una foto o un JSON cualquiera → rechazado; ningún dato cambia.

## Resultado esperado

Todos los pasos se cumplen tal como se describen, y `npm test` pasa. Con esto quedan
cubiertos SC-001…SC-008; SC-009 requiere la prueba con usuarios reales.
