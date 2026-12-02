# Mejorar la funcionalidad de configuracion y yso de catalogos

## Objetivo
El usuario pueda configurar items para cada tipo de categoria del catalogo.
Actualmente el catalogo tiene categorias, pero no permite configurar items para cada categoria. Esto limita la capacidad del usuario de personalizar su catalogo y adaptarlo a sus necesidades.
El usuario debe poder agregar, eliminar y editar items para cada categoria del catalogo, lo que le permite tener un control más detallado de sus gastos y una mejor organización de su presupuesto.
El usuario tambien debe poder seleccionar la categoria y subitem correspondiente al ingresar un nuevo gasto, lo que le permite tener un control más detallado de sus gastos y una mejor organización de su presupuesto.


## Alcance
- La pantalla de configuracion de catalogos debe listar las caterogorias:  necesarios, no necesarios, pago de deudas, servicios básicos, otros
- Al seleccionar una categoria, se debe mostrar la lista de items correspondientes a esa categoria ordenados de forma alfabética.
  - Si no existen items para la categoria seleccionada, se debe mostrar un mensaje indicando que no hay items disponibles.
  - Debe existir un boton para agregar items a la categoria seleccionada.
    - Al agregar un item, se debe permitir al usuario ingresar el nombre del item y guardarla en la lista de items de la categoria seleccionada.
    - Al guardar el item, se debe actualizar la lista de items y mostrarla en la pantalla.
    - Se debe validar que no se puedan agregar items con nombres duplicados dentro de la misma categoria.
- Se debe permitir la creacion de mas categorias e items de esta nueva categoria, para que el usuario pueda personalizar su catalogo segun sus necesidades.
- En la pantalla de ingreso de gastos, se debe permitir al usuario seleccionar la categoria y subitem correspondiente al ingresar un nuevo gasto.
  - Se debe mostrar un mensaje de error si el usuario intenta ingresar un gasto sin seleccionar una categoria y subitem.
  - Si no existen items para la categoria seleccionada, se debe mostrar un mensaje indicando que no hay items disponibles y no permitir al usuario ingresar el gasto.
- Al ingresar un nuevo gasto, el usuario pueda seleccionar la categoria y subitem correspondiente



## Reglas de negocio
- No debe haber subcategorias duplicadas dentro de la misma categoria.
- Al agregar una subcategoria, se debe validar que el nombre ingresado no esté vacío y no contenga caracteres especiales.
- Al eliminar una subcategoria, se debe mostrar un mensaje de confirmación antes de proceder con la eliminación.
  - Se debe verificar que la subcategoria no esté asociada a ningún gasto antes de eliminarla. Si está asociada, se debe mostrar un mensaje indicando que no se puede eliminar.
- Al eliminar una categoria, se deben eliminar todas las subcategorias asociadas a esa categoria
  - Se debe mostrar un mensaje de confirmación antes de proceder con la eliminación de la categoria y sus subcategorias.
  - Se debe verificar que la categoria no esté asociada a ningún gasto antes de eliminarla. Si está asociada, se debe mostrar un mensaje indicando que no se puede eliminar.
- Al ingresar un gasto, se debe validar que la categoria y subitem seleccionados existan en el catalogo. Si no existen, se debe mostrar un mensaje de error y no permitir al usuario ingresar el gasto.
  - La categoria y subitem deben ser seleccionados de una lista desplegable que muestre todas las categorias y subitems disponibles en el catalogo.
  - Solo se debe listar los items que pertenecen a la categoria seleccionada ordenados de forma alfabética.
  - Se debe permitir al usuario buscar y filtrar las categorias y subitems disponibles en la lista desplegable.



## Criterios de éxito
- Al ingresar un nuevo gasto, el usuario puede seleccionar la categoria y subitem correspondiente.
- Al seleccionar una categoria, se muestran los items correspondientes a esa categoria ordenados de forma alfabética.
- Al agregar, editar o eliminar un item, se actualiza la lista de items y se muestra en la pantalla.


## Casos límite
- Al eliminar una categoria o subcategoria, se debe mostrar un mensaje de confirmación antes de proceder con la eliminación.
- Al eliminar una categoria o subcategoria, se debe verificar que no esté asociada a ningún gasto antes de eliminarla. Si está asociada, se debe mostrar un mensaje indicando que no se puede eliminar.
- Al ingresar un gasto, se debe validar que la categoria y subitem seleccionados existan en el catalogo. Si no existen, se debe mostrar un mensaje de error y no permitir al usuario ingresar el gasto.


Contexto: Se va mejorar la funcionalidad de configuración y uso de catálogos en la aplicación HomePaymentControl, permitiendo a los usuarios personalizar sus categorías e ítems para un mejor control de sus gastos.
Antes de redactar la especificacion formarl, hazme las preguntas que necesites resolver cualquier ambigüedad o duda que tengas sobre la funcionalidad que se va a implementar. Esto incluye detalles sobre la interfaz de usuario, validaciones, comportamiento esperado en casos límite, y cualquier otra información relevante para asegurar que la especificación sea clara y completa.
No planifiques ni emplementes nada todavia.
