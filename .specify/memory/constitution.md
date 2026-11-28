<!--
Sync Impact Report
- Versión: 2.0.0 → 2.0.1 (PARCHE: se precisa la plataforma en Contexto del producto; ningún
  principio cambia)
- Principios modificados: ninguno
- Secciones modificadas: Contexto del producto ("aplicación móvil y web" → "aplicación móvil";
  la versión web queda fuera de la v0, según la aclaración del 2026-11-18 en
  specs/001-control-gastos-hogar/spec.md)
- Secciones agregadas: ninguna
- Secciones eliminadas: ninguna
- Plantillas: no se modifican (leen la constitución en tiempo de ejecución)
- TODOs pendientes: ninguno
-->

# Constitución de HomePaymentControl

## Principios fundamentales

### I. Simplicidad ante todo

Ante dos soluciones, se elige SIEMPRE la más simple que cumpla la spec. Esta es una
versión 0: no se agregan capas, abstracciones, dependencias ni configuraciones "por si
acaso". Toda complejidad extra DEBE justificarse por escrito en el plan.

### II. Idioma y mercado: Ecuador

Todo el producto (pantallas, mensajes, errores y archivos exportados en PDF y Excel) DEBE
estar en español de Ecuador. La moneda es el dólar estadounidense (USD), mostrado como `$`
con dos decimales (formato `$1.234,56`).

### III. Cero alcance fantasma

NO se implementa ninguna funcionalidad que no esté escrita en la spec. Si surge una idea
nueva, se anota como propuesta para una spec futura; no se construye.

### IV. Verificable por una persona no técnica

Cada criterio de éxito DEBE poder comprobarse usando la app, sin leer código ni usar
herramientas técnicas. Si un criterio no se puede verificar así, se reescribe.

### V. Respeto por los datos del usuario

Los datos financieros del usuario son suyos y DEBEN quedarse en su dispositivo: la app
funciona sin conexión, no envía información a servidores ni a terceros, y solo pide los
datos imprescindibles para registrar y analizar gastos y presupuestos. Ninguna operación
(eliminar, reasignar, restaurar un respaldo) DEBE perder datos sin que el usuario lo vea y
lo confirme antes. No se escriben claves, contraseñas ni secretos en el código; si hacen
falta, van en configuración fuera del repositorio.

## Contexto del producto

HomePaymentControl es una aplicación móvil para que personas y familias en Ecuador
registren, clasifiquen y analicen sus gastos domésticos, comparen su presupuesto mensual
con lo gastado y respalden su información. Cualquier decisión técnica se evalúa contra
este propósito.

## Flujo de trabajo

- Se trabaja con Spec Kit: spec → plan → tareas → implementación.
- Cada plan DEBE revisar el cumplimiento de estos cinco principios antes de implementar.
- Las ideas fuera de la spec se registran como propuestas, no como tareas.

## Gobierno

Esta constitución prevalece sobre cualquier otra práctica del proyecto. Para cambiarla
se documenta el cambio, su motivo y se actualiza la versión:

- MAYOR: se elimina o redefine un principio.
- MENOR: se agrega un principio o sección.
- PARCHE: aclaraciones o redacción.

**Versión**: 2.0.1 | **Ratificada**: 2026-11-09 | **Última modificación**: 2026-11-18
