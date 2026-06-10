# Especificación funcional: carrito de compras

## 1. Objetivo

Crear una aplicación en Angular 21 que permita visualizar productos y administrar un carrito de compras con control de stock.

La solución debe utilizar Angular Signals para manejar el estado, una directiva estructural para controlar la visualización según el stock y controles accesibles mediante teclado y tecnologías de asistencia.

## 2. Alcance funcional

La aplicación debe incluir:

* Un servicio `CartService`.
* Una directiva estructural `appIfStock`.
* Un componente `ProductListComponent`.
* Una lista local de productos mock.
* Control de cantidades según el stock.
* Cálculo automático de totales.
* Persistencia del carrito en `localStorage`.
* Accesibilidad mediante HTML semántico y atributos ARIA.

## 3. Entidades funcionales

### Product

Representa un producto disponible para agregar al carrito.

Debe contener:

* Identificador único.
* Nombre.
* Precio unitario.
* Stock disponible.

### CartItem

Representa un producto agregado al carrito.

Debe contener:

* Producto.
* Cantidad seleccionada.

## 4. Servicio CartService

### Estado

El servicio debe mantener el carrito en una Signal privada ECMAScript llamada:

`#cartItems`

El estado debe ser un arreglo de elementos `CartItem`.

El estado debe exponerse públicamente únicamente como una Signal de solo lectura.

### Agregar productos

El método `addItem` debe cumplir estas reglas:

1. Recibe un objeto `Product`.
2. Si el producto tiene stock igual o inferior a cero, no modifica el carrito.
3. Si el producto no existe en el carrito, lo agrega con cantidad uno.
4. Si el producto ya existe, incrementa su cantidad en una unidad.
5. La cantidad nunca puede superar el stock del producto.
6. Si el producto ya alcanzó su stock máximo, la operación no modifica el carrito.
7. La actualización debe crear un nuevo arreglo.
8. No debe modificar directamente el elemento existente.

### Eliminar productos

El método `removeItem` debe cumplir estas reglas:

1. Recibe el identificador del producto.
2. Elimina completamente el producto del carrito.
3. Si el identificador no existe, no modifica el carrito.
4. La eliminación debe producir un nuevo arreglo.

### Actualizar cantidades

El método `updateQuantity` debe cumplir estas reglas:

1. Recibe el identificador del producto y la nueva cantidad.
2. Solo debe aceptar cantidades enteras.
3. Una cantidad igual a cero elimina el producto del carrito.
4. Una cantidad negativa no modifica el carrito.
5. Una cantidad superior al stock no modifica el carrito.
6. Si el producto no existe, no modifica el carrito.
7. Una cantidad válida debe actualizar únicamente el elemento correspondiente.
8. La actualización debe producir un nuevo arreglo y un nuevo objeto `CartItem`.

### Inmutabilidad

Los métodos del servicio no deben:

* Usar `push`, `splice` u otras operaciones que muten el arreglo existente.
* Modificar directamente la propiedad `quantity`.
* Modificar directamente el objeto `Product`.
* Reutilizar el mismo objeto `CartItem` cuando su cantidad cambia.

## 5. Totales calculados

### totalItems

Debe implementarse mediante `computed`.

Debe retornar la suma de las cantidades de todos los elementos del carrito.

Ejemplo:

* Producto A: cantidad 2.
* Producto B: cantidad 3.
* Resultado: `totalItems = 5`.

Cuando el carrito esté vacío debe retornar cero.

### totalPrice

Debe implementarse mediante `computed`.

Debe calcular para cada elemento:

`product.price × quantity`

Después debe sumar todos los subtotales.

Cuando el carrito esté vacío debe retornar cero.

## 6. Persistencia

El carrito debe persistirse en `localStorage`.

### Carga inicial

Al crearse el servicio:

1. Debe consultar la información almacenada.
2. Debe cargarla en `#cartItems`.
3. La carga debe realizarse antes de registrar el `effect`.
4. Si no existe información almacenada, debe iniciar con un arreglo vacío.
5. Si el contenido no es JSON válido, debe iniciar con un arreglo vacío.
6. Un error de lectura no debe impedir el funcionamiento de la aplicación.

### Guardado

Debe existir un `effect` que:

1. Observe los cambios de `#cartItems`.
2. Serialice el carrito.
3. Guarde el estado actualizado en `localStorage`.
4. No contenga lógica de negocio adicional.
5. No impida el funcionamiento de la aplicación si ocurre un error de almacenamiento.

La clave de almacenamiento será:

`shopping-cart-items`

## 7. Directiva estructural appIfStock

Debe existir una directiva estructural con selector:

`[appIfStock]`

### Entradas admitidas

La directiva debe aceptar:

* Un objeto `Product`.
* Un valor numérico.

### Evaluación

Cuando recibe un objeto `Product`, debe evaluar:

`product.stock`

Cuando recibe un número, debe evaluar directamente ese valor.

### Comportamiento

* Si el stock es mayor que cero, debe mostrar el contenido.
* Si el stock es igual a cero, debe ocultar el contenido.
* Si el stock es negativo, debe ocultar el contenido.
* Debe reaccionar cuando cambie el valor recibido.
* No debe crear vistas duplicadas.
* Debe eliminar la vista cuando deje de existir stock.

### Requisitos técnicos obligatorios

La directiva debe utilizar:

* `TemplateRef`.
* `ViewContainerRef`.

## 8. ProductListComponent

Debe existir un componente llamado:

`ProductListComponent`

### Lista de productos

El componente debe:

1. Contener una lista local de productos mock.
2. Incluir varios productos.
3. Incluir al menos un producto con stock igual a cero.
4. Mostrar el nombre de cada producto.
5. Mostrar el precio.
6. Mostrar el stock.
7. Permitir agregar productos disponibles al carrito.
8. Impedir agregar productos sin stock.
9. Impedir agregar más unidades que el stock disponible.

### Totales

El componente debe mostrar:

* `totalItems`.
* `totalPrice`.

Los valores deben obtenerse directamente desde `CartService`.

El componente no debe mantener una copia duplicada de los totales.

## 9. Accesibilidad

### Controles

Todos los controles interactivos deben utilizar elementos HTML nativos.

Las acciones deben implementarse mediante elementos `<button>`.

Cada botón debe incluir un `aria-label` que describa claramente su acción.

Ejemplos:

* `Agregar Teclado al carrito`.
* `Eliminar Teclado del carrito`.
* `Incrementar cantidad de Teclado`.
* `Disminuir cantidad de Teclado`.

### Estado deshabilitado

Cuando una acción no esté disponible:

* El botón debe tener el atributo `disabled`.
* El botón debe tener `aria-disabled="true"`.

Cuando la acción esté disponible:

* Debe tener `aria-disabled="false"`.

### Anuncio de totales

El contenedor de totales debe incluir:

* `aria-live="polite"`.
* `role="status"`.
* `aria-atomic="true"`.

Los cambios en `totalItems` y `totalPrice` deben poder ser anunciados sin interrumpir al usuario.

### Navegación mediante teclado

Los controles deben:

* Ser alcanzables mediante Tab.
* Activarse mediante Enter.
* Activarse mediante Espacio.

No deben implementarse manejadores manuales de teclado cuando un botón HTML nativo ya proporciona ese comportamiento.

### Estado de stock

El estado sin stock debe comunicarse mediante texto visible.

El estado no debe depender únicamente del color.

## 10. Criterios de aceptación

### AC-001 — Signal privada

`CartService` contiene una Signal privada `#cartItems` de tipo `CartItem[]`.

### AC-002 — Totales

`totalItems` y `totalPrice` están implementados mediante `computed` y se actualizan automáticamente.

### AC-003 — Operaciones inmutables

`addItem`, `removeItem` y `updateQuantity` no mutan el arreglo ni los objetos existentes.

### AC-004 — Control de stock

Ninguna operación permite que la cantidad de un producto supere su stock.

### AC-005 — Persistencia

El carrito se carga desde `localStorage` al iniciar y se guarda mediante un `effect`.

### AC-006 — Directiva con Product

`appIfStock` muestra contenido cuando recibe un `Product` con stock positivo.

### AC-007 — Directiva con number

`appIfStock` muestra contenido cuando recibe un número positivo.

### AC-008 — Ocultamiento

`appIfStock` oculta el contenido cuando el stock es cero o negativo.

### AC-009 — APIs estructurales

La directiva utiliza `TemplateRef` y `ViewContainerRef`.

### AC-010 — Productos mock

`ProductListComponent` muestra una lista mock que incluye al menos un producto con stock cero.

### AC-011 — ARIA

Los controles incluyen `aria-label` y `aria-disabled`, y los totales utilizan `aria-live="polite"`.

### AC-012 — Teclado

Los controles pueden recorrerse mediante Tab y activarse con Enter y Espacio.

### AC-013 — Visualización de totales

`ProductListComponent` muestra los valores actuales de `totalItems` y `totalPrice`.

## 11. Restricciones

* Utilizar Angular 21.
* Utilizar Angular Signals.
* Utilizar componentes y directivas standalone.
* No utilizar `BehaviorSubject` para manejar el carrito.
* No utilizar NgRx.
* No utilizar `any`.
* No manipular directamente el DOM.
* No utilizar `setTimeout` para sincronizar el estado.
* No agregar librerías externas innecesarias.
