# Quickstart: validar ítems por categoría

## Requisitos previos

- Desde `mobile/`, ejecutar `npm install` y luego `npx expo start`. Abrir la app en Expo Go.
- Tener a mano un respaldo de la versión anterior (v1) con algunos gastos y presupuesto. Si no lo hay, generarlo con la app **antes** de instalar este cambio.

## Comprobaciones automáticas

```bash
cd mobile
npm test            # incluye tests/logica/items.test.ts y la migración v1 → v2
npx tsc --noEmit
npx expo lint
```

Resultado esperado: todo en verde.

## Escenarios manuales

| # | Pasos | Resultado esperado | Cubre |
|---|-------|--------------------|-------|
| 1 | Instalación nueva → Confirmar catálogo | Cada tipo muestra sus ítems sugeridos (p. ej., servicios básicos: agua, internet, luz, teléfono) | FR-003 |
| 2 | Nuevo gasto → escribir "luz" → tocar "servicios básicos › luz" → monto 25,00 → Guardar. Cronometrar. | Gasto guardado en menos de 30 s; el total del día de servicios básicos sube $25,00 | SC-001, FR-014 |
| 3 | Nuevo gasto → escribir "tel" | Aparece "servicios básicos › teléfono" y se elige con un toque | SC-002 |
| 4 | Nuevo gasto → escribir "telefono" (sin tilde) | Aparece "teléfono" | Edge Cases |
| 5 | Nuevo gasto → escribir "servicios" | Filas agua, internet, luz, teléfono de "servicios básicos" en ese orden; no hay chips de categorías ni de ítems en ningún momento | FR-015 |
| 6 | Elegir "servicios básicos › luz", luego buscar "salud" y tocar "necesarios › salud" | La selección cambia a "necesarios › salud" (categoría e ítem juntos). Editar un gasto antiguo sin ítem → Guardar muestra "Selecciona un ítem" | FR-016, FR-017 |
| 7 | Guardar sin categoría | "Selecciona una categoría y un ítem"; no se guarda | SC-003 |
| 8 | Catálogo → Agregar tipo "mascotas" → Nuevo gasto → escribir "mascotas" | "No hay ítems disponibles para esta categoría"; no hay nada que elegir ni se puede guardar | FR-018 |
| 9 | Catálogo → necesarios → Ítems → Agregar "farmacia" | Aparece entre "educación" y "salud" | FR-004, SC-004 |
| 10 | Agregar "Farmacia", luego "fármacia" | "Ya existe un ítem con ese nombre en esta categoría" | FR-006, SC-005 |
| 11 | Agregar "", "   ", "luz*" y un nombre de 41 caracteres | Mensaje correspondiente en cada caso; no se agrega | FR-005 |
| 12 | Agregar "Cta. Cte./2-a, b" | Se acepta | FR-005 |
| 13 | Renombrar "farmacia" a "medicinas" | La lista se reordena y un gasto con ese ítem muestra "medicinas" al editarlo | FR-007 |
| 14 | Registrar 3 gastos de $10,00 en "no necesarios › comida fuera" → editar el ítem y cambiar su categoría a "necesarios" | Aviso "Sus 3 gastos pasarán…"; tras guardar, el día, el presupuesto y el dashboard muestran $30,00 menos en no necesarios y $30,00 más en necesarios | FR-008 |
| 15 | Mover a "otros" un ítem llamado "varios" de otra categoría | "Ya existe un ítem con ese nombre en la categoría de destino" | FR-008 |
| 16 | Eliminar "luz" (con gastos) | "No se puede eliminar… está asociado a N gastos"; nada cambia | FR-009, SC-005 |
| 17 | Eliminar un ítem sin gastos → Cancelar → Eliminar → Eliminar | Al cancelar nada cambia; al confirmar desaparece | FR-009, SC-007 |
| 18 | "mascotas" con ítems y 2 gastos → Eliminar tipo | "No se puede eliminar… 2 gastos…" | FR-011 |
| 19 | Borrar esos gastos, poner un monto proyectado de mascotas en marzo → Eliminar tipo | Bloqueado por "1 mes de presupuesto" | FR-011 |
| 20 | Quitar el proyectado → Eliminar tipo | Confirmación "¿Eliminar el tipo "mascotas" y sus 2 ítems?"; al confirmar desaparecen ambos | FR-012, SC-007 |
| 21 | Eliminar "necesarios" | "Este tipo de gasto no puede ser eliminado" | FR-013 |
| 22 | Con la versión anterior instalada y datos cargados, anotar los totales del día, del mes y del dashboard → actualizar la app | Mismos totales; los ítems sugeridos aparecen en el catálogo | SC-006, FR-020 |
| 23 | Editar un gasto antiguo | Abre con la categoría elegida y sin ítem; Guardar exige elegir un ítem | FR-020 |
| 24 | Eliminar el sugerido "varios" → restaurar el respaldo v1 | Se restaura; "varios" **no** reaparece y no hay ítems duplicados | FR-022 |
| 25 | Crear respaldo → restaurarlo en una instalación nueva | Se restauran los ítems personalizados y los gastos con su ítem | FR-022 |
| 26 | Exportar el detalle del mes en PDF y Excel | Mismas columnas que antes (sin ítem) | FR-021 |
