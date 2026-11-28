# Especificación: HomePaymentControl v0

## 1. Objetivo y contexto de negocio
HomePaymentControl es una aplicación que permite a los usuarios ecuatorianos controlar sus gastos domésticos de manera eficiente. La aplicación ayuda a los usuarios a registrar, categorizar y analizar sus gastos, proporcionando una visión clara de su situación financiera. Esto es especialmente útil para familias o individuos que desean mantener un presupuesto equilibrado y evitar gastos innecesarios.

Hoy en día, muchas personas enfrentan dificultades para gestionar sus finanzas personales debido a la falta de herramientas adecuadas. HomePaymentControl aborda este problema al ofrecer una solución intuitiva y accesible que facilita el seguimiento de los gastos diarios en un solo lugar.

Exito negocio: poder registrar todos los gastos de manera rápida y sencilla, obtener informes claros sobre el estado financiero y recibir alertas sobre posibles excesos de gasto.

## 2. Usuarios
Cualquier persona que desee llevar un control de sus gastos domésticos puede usar HomePaymentControl. Los usuarios pueden ser individuos, parejas o familias que buscan una manera efectiva de gestionar su presupuesto. No se requiere experiencia previa en finanzas para utilizar la aplicación, ya que está diseñada para ser intuitiva y fácil de usar.


## 3. Escenarios de usuario (historias)
- HU1 — Como usuario, quiero configurar un catalogo de tipos de gastos (necesarios, no necesarios, pago de deudas, servicios básicos, otros), para poder clasificar mis gastos de manera personalizada y obtener un análisis más detallado de mis finanzas.
- HU2 — Como usuario, quiero registrar los diferentes tipos de gastos diarios, para visualizar el monto total de gastos por tipo en el día, semana o mes.
- HU3 — Como usuario, quiero registrar un presupuesto mes a mes en donde pueda ingresar: las fuentes de ingresos, total de gastos proyectados, registro de ahorros y de inversiones, para poder visualizar el estado des gastos proyectados vs los gastos reales de cada mes y poder tomar decisiones financieras más informadas.
- HU4 — Como usuario, quiero visualizar un dashboard con gráficos y estadísticas de mis gastos, para poder identificar patrones de gasto y áreas donde puedo reducir costos.
- HU5 — Como usuario, quiero generar comparativas de gastos entre diferentes meses, para poder evaluar mi progreso financiero y ajustar mi presupuesto según sea necesario.
- HU6 — Como usuario, quiero visualizar informacion sobre mis gastos por tipo, de forma mensual y anual para poder filtrar y analizar mis gastos de manera más detallada y tomar decisiones financieras más informadas.
- HU7 — Como usuario, quiero visualizar de forma separada el numero de gastos y de reposiciones (reembolsos) por tipo para poder identificar patrones de gasto y áreas donde puedo reducir costos.
- HU8 — Como usuario, quiero poder respaldar y restaurar mis datos de gastos y presupuestos, para asegurarme de no perder información importante en caso de un fallo del sistema o cambio de dispositivo.  

## 4. Requisitos funcionales
- RF1. El sistema debe permitir crear un catalogo de tipos de gastos (necesarios, no necesarios, pago de deudas, servicios básicos, otros) y permitir al usuario personalizarlo según sus necesidades.
- RF2. El sistema debe permitir registrar, editar y eliminar los diferentes tipos de gastos diarios, incluyendo:
    - fecha
    - monto
    - el tipo de gasto
    - una descripción opcional
    - ademas de poder seleccionar si es una reposición (reembolso).
- RF3. El sistema debe permitir registrar un presupuesto mes a mes, incluyendo:
    - fuentes de ingresos
    - total de gastos proyectados (por tipo de gasto)
    - registro de ahorros
    - registro de inversiones
- RF4. El sistema debe permitir visualizar un dashboard con gráficos y estadísticas de los gastos, incluyendo:
    - monto total de gastos por tipo en el día, semana o mes
    - comparativas de gastos entre diferentes meses
    - información sobre los gastos por tipo, de forma mensual y anual
    - número de gastos y de reposiciones (reembolsos) por tipo
- RF5. El sistema debe permitir navegar a un dia especifico y ver los gastos registrados en ese día, incluyendo la opción de filtrar por tipo de gasto y si es una reposición (reembolso) para poder visualizar la información detallada y poder agregar, editar o eliminar los gastos registrados en ese día.    
- RF6. El sistema debe permitir filtrar información para visualizar reportes y poder exportarlos en formato PDF o Excel, incluyendo:
    - resumen de gastos por tipo y periodo
    - comparativas de gastos entre diferentes meses
    - información detallada sobre los gastos registrados, incluyendo fecha, monto, tipo de gasto, descripción y si es una reposición (reembolso).
- RF7. El sistema debe permitir respaldar y restaurar los datos de gastos y presupuestos, para asegurar la continuidad de la información en caso de un fallo del sistema o cambio de dispositivo.

## 5. Reglas de negocio (con ejemplos)
- El sistema debe indicar claramente el año en el que está operando, el año seleccionado será la base para todas las operaciones y reportes. Por ejemplo, si un usuario selecciona el año 2024, todos los gastos registrados y reportes generados se basarán en ese año.
- El sistema debe permitir al usuario personalizar el catalogo de tipos de gastos, pero no debe permitir eliminar los tipos de gastos predeterminados (necesarios, no necesarios, pago de deudas, servicios básicos, otros). Por ejemplo, si un usuario intenta eliminar el tipo de gasto "necesarios", el sistema debe mostrar un mensaje de error indicando que este tipo de gasto no puede ser eliminado.
- El sistema debe permitir editar, mover los items del catalogo de tipos de gastos, pero no debe permitir cambiar el nombre de los tipos de gastos predeterminados. Por ejemplo, si un usuario intenta cambiar el nombre del tipo de gasto "no necesarios" a "gastos opcionales", el sistema debe mostrar un mensaje de error indicando que este tipo de gasto no puede ser renombrado.
- El sistema debe permitir registrar gastos diarios, pero no debe permitir registrar un gasto con un monto negativo o cero. Por ejemplo, si un usuario intenta registrar un gasto con un monto de -50, el sistema debe mostrar un mensaje de error indicando que el monto del gasto debe ser mayor a cero.
- El sistema debe permitir registrar y editar un presupuesto mes a mes del año seleccionado, pero no debe permitir registrar un presupuesto con un total de gastos proyectados mayor al total de ingresos. Por ejemplo, si un usuario intenta registrar un presupuesto con ingresos de 1000 y gastos proyectados de 1200, el sistema debe mostrar un mensaje de error indicando que los gastos proyectados no pueden ser mayores a los ingresos.
- El sistema debe permitir visualizar un dashboard con gráficos y estadísticas de los gastos, pero no debe permitir mostrar información de gastos que no han sido registrados. Por ejemplo, si un usuario intenta visualizar un gráfico de gastos por tipo en un mes donde no se han registrado gastos, el sistema debe mostrar un mensaje indicando que no hay datos disponibles para ese periodo.
- El sistema debe permitir filtrar información para visualizar reportes, pero no debe permitir exportar reportes con información incompleta o incorrecta. Por ejemplo, si un usuario intenta exportar un reporte de gastos por tipo en un periodo donde no se han registrado gastos, el sistema debe mostrar un mensaje indicando que no hay datos disponibles para ese periodo y no permitir la exportación del reporte.
- El sistema debe permitir registrar gastos diarios, pero no debe permitir registrar un gasto con una fecha futura. Por ejemplo, si un usuario intenta registrar un gasto con la fecha del 30 de diciembre de 2024, el sistema debe mostrar un mensaje de error indicando que la fecha del gasto no puede ser futura.



## 6. Criterios de aceptación (verificables sin código)
- CA1. [Algo que se mira en la app y se sabe si está bien con un sí/no.]
- CA1. En la pantalla de gastos del día actual, se debe mostrar un resumen de los gastos registrados, incluyendo el monto total de gastos por tipo y el número de gastos y reposiciones (reembolsos); ademas, se debe permitir al usuario agregar, editar o eliminar los gastos registrados en ese día. El usuario tambien debe poder navegar a un día específico y ver los gastos registrados en ese día, incluyendo la opción de filtrar por tipo de gasto y si es una reposición (reembolso).
- CA2. En la pantalla de presupuesto del mes seleccionado, se debe mostrar un resumen del presupuesto registrado, incluyendo las fuentes de ingresos, el total de gastos proyectados por tipo de gasto, el registro de ahorros y el registro de inversiones; ademas, se debe permitir al usuario agregar, editar o eliminar el presupuesto registrado en ese mes.
- CA3. En la pantalla de dashboard, se debe mostrar un resumen de los gastos registrados, incluyendo gráficos y estadísticas de los gastos por tipo en el día, semana o mes, comparativas de gastos entre diferentes meses, información sobre los gastos por tipo de forma mensual y anual, y el número de gastos y reposiciones (reembolsos) por tipo; ademas, se debe permitir al usuario filtrar la información para visualizar reportes y poder exportarlos en formato PDF o Excel.
- CA4. En la pantalla de configuración del catalogo de tipos de gastos, se debe permitir al usuario personalizar el catalogo de tipos de gastos, incluyendo la opción de agregar nuevos tipos de gastos y editar los tipos de gastos existentes; ademas, se debe mostrar un mensaje de error si el usuario intenta eliminar un tipo de gasto predeterminado (necesarios, no necesarios, pago de deudas, servicios básicos, otros).


## 7. Casos límite
- CL1. El usuario no puede empezar a registrar gastos si no ha configurado el catalogo de tipos de gastos. El sistema debe mostrar un mensaje indicando que el usuario debe configurar el catalogo de tipos de gastos antes de poder registrar gastos.
- CL2. No se debe permitir la exportación de reportes si no hay datos disponibles para el periodo seleccionado. El sistema debe mostrar un mensaje indicando que no hay datos disponibles para ese periodo y no permitir la exportación del reporte.
- CL3. No se debe permitir registrar un gasto con una fecha futura.
- CL4. No se debe permitir registrar un presupuesto con un total de gastos proyectados mayor al total de ingresos.
- CL5. No se debe permitir eliminar los tipos de gastos predeterminados (necesarios, no necesarios, pago de deudas, servicios básicos, otros).
- CL6. Si se agrega, edita o elimina un gasto, el sistema debe actualizar automáticamente los totales y estadísticas en el dashboard y en los reportes correspondientes. Por ejemplo, si un usuario elimina un gasto de $50 registrado en la categoría "no necesarios", el sistema debe reflejar la reducción de $50 en el total de gastos por tipo y en las comparativas de gastos entre diferentes meses.
- CL7. Si se agrega, edita o elimina un presupuesto, el sistema debe actualizar automáticamente los totales y estadísticas en el dashboard y en los reportes correspondientes. Por ejemplo, si un usuario edita el presupuesto de un mes para aumentar los gastos proyectados en $100, el sistema debe reflejar el aumento de $100 en el total de gastos proyectados por tipo y en las comparativas de gastos entre diferentes meses.
- CL8. Si se eliminan los tipos de gastos personalizados y si existen gastos registrados con esos tipos de gastos, el sistema debe mostrar un mensaje de advertencia indicando que se eliminarán todos los gastos asociados a esos tipos de gastos y solicitar confirmación antes de proceder con la eliminación. Por ejemplo, si un usuario elimina un tipo de gasto personalizado llamado "entretenimiento" y existen 5 gastos registrados bajo ese tipo, el sistema debe mostrar un mensaje indicando que se eliminarán esos 5 gastos y solicitar confirmación antes de proceder con la eliminación.


## 8. Fuera de alcance
- Al momento, HomePaymentControl no incluye funcionalidades de sincronización en la nube ni integración con bancos o servicios financieros externos. Los datos se almacenan localmente en el dispositivo del usuario y no se comparten con terceros.
- La aplicación no proporciona asesoramiento financiero personalizado ni recomendaciones de inversión. Los usuarios son responsables de sus propias decisiones financieras y deben consultar con profesionales si necesitan orientación específica.
- HomePaymentControl no incluye funcionalidades de recordatorios automáticos para pagos o vencimientos de facturas. Los usuarios deben gestionar sus propios recordatorios y alertas fuera de la aplicación.
- La aplicación no ofrece soporte para múltiples usuarios o cuentas dentro de un mismo dispositivo. Cada usuario debe utilizar su propia instancia de la aplicación para mantener la privacidad y seguridad de sus datos financieros.
- La aplicación no incluye funcionalidades de gamificación ni recompensas por el uso de la aplicación.
