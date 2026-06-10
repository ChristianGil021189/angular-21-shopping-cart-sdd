# Plan técnico: carrito de compras

## 1. Objetivo

Implementar en el proyecto Angular 21 existente una aplicación de carrito de compras con:

* Estado administrado mediante Signals.
* Control de stock.
* Persistencia en `localStorage`.
* Directiva estructural `appIfStock`.
* Lista de productos mock.
* Accesibilidad mediante HTML semántico, teclado y atributos ARIA.
* Pruebas unitarias para servicio, directiva y componente.

---

## 2. Estado inicial del proyecto

El workspace Angular 21 ya existe en la raíz.

La implementación debe realizarse dentro de:

```text
src/app/
```

No debe crearse otro proyecto Angular ni una subcarpeta adicional.

---

## 3. Tecnologías obligatorias

* Angular 21.
* TypeScript con modo strict.
* Componentes standalone.
* Directivas standalone.
* Angular Signals.
* `signal`.
* `computed`.
* `effect`.
* SCSS.
* HTML semántico.
* Pruebas unitarias con la configuración existente del proyecto.

---

## 4. Restricciones técnicas

No utilizar:

* NgModules.
* NgRx.
* `BehaviorSubject`.
* `Subject`.
* `any`.
* `setTimeout`.
* Manipulación directa del DOM.
* APIs externas.
* Backend.
* Routing.
* Librerías de estado externas.
* Librerías visuales externas.
* Mutación directa de arrays u objetos.

---

## 5. Arquitectura

La solución debe organizarse así:

```text
src/app/
├── core/
│   ├── models/
│   │   ├── product.model.ts
│   │   └── cart-item.model.ts
│   └── services/
│       ├── cart.service.ts
│       └── cart.service.spec.ts
├── shared/
│   └── directives/
│       ├── if-stock.directive.ts
│       └── if-stock.directive.spec.ts
├── features/
│   └── products/
│       └── product-list/
│           ├── product-list.component.ts
│           ├── product-list.component.html
│           ├── product-list.component.scss
│           └── product-list.component.spec.ts
├── app.component.ts
├── app.component.html
├── app.component.scss
└── app.config.ts
```

---

## 6. Distribución de responsabilidades

### Product

Ubicación:

```text
src/app/core/models/product.model.ts
```

Responsabilidad:

* Definir la estructura de un producto.
* Exponer propiedades de solo lectura.
* No contener lógica de negocio.

---

### CartItem

Ubicación:

```text
src/app/core/models/cart-item.model.ts
```

Responsabilidad:

* Relacionar un producto con una cantidad.
* Exponer propiedades de solo lectura.
* No contener lógica de negocio.

---

### CartService

Ubicación:

```text
src/app/core/services/cart.service.ts
```

Responsabilidad:

* Mantener el estado del carrito.
* Exponer el estado como Signal de solo lectura.
* Agregar productos.
* Eliminar productos.
* Actualizar cantidades.
* Validar stock.
* Calcular totales.
* Cargar el estado inicial.
* Persistir cambios.

El servicio será la única fuente de verdad del carrito.

---

### IfStockDirective

Ubicación:

```text
src/app/shared/directives/if-stock.directive.ts
```

Responsabilidad:

* Recibir un `Product` o un número.
* Evaluar el stock.
* Crear o eliminar la vista.
* Evitar vistas duplicadas.

No debe depender de `CartService`.

---

### ProductListComponent

Ubicación:

```text
src/app/features/products/product-list/
```

Responsabilidad:

* Mantener la lista mock de productos.
* Mostrar el catálogo.
* Consultar el carrito.
* Delegar operaciones al servicio.
* Mostrar totales.
* Mostrar el estado del stock.
* Proporcionar controles accesibles.

No debe duplicar el estado del carrito.

---

### AppComponent

Ubicación:

```text
src/app/app.component.ts
```

Responsabilidad:

* Importar `ProductListComponent`.
* Mostrar la pantalla principal.
* No contener lógica del carrito.

---

## 7. Flujo de estado

El flujo debe ser unidireccional:

```text
Interacción del usuario
        ↓
ProductListComponent
        ↓
CartService
        ↓
#cartItems
        ↓
computed totalItems / totalPrice
        ↓
Plantilla
```

La plantilla nunca debe modificar directamente el estado.

---

## 8. Diseño del CartService

### Signal privada

El estado se implementará como:

```typescript
#cartItems = signal<CartItem[]>([]);
```

Exposición pública:

```typescript
readonly cartItems = this.#cartItems.asReadonly();
```

---

### totalItems

Se implementará mediante:

```typescript
computed
```

Cálculo:

```text
Suma de item.quantity
```

---

### totalPrice

Se implementará mediante:

```typescript
computed
```

Cálculo:

```text
Suma de item.product.price × item.quantity
```

---

### addItem

Proceso:

1. Validar el producto.
2. Rechazar stock cero o negativo.
3. Buscar el producto por `product.id`.
4. Si no existe, agregarlo con cantidad uno.
5. Si existe, incrementar la cantidad.
6. Rechazar el incremento si alcanza el stock.
7. Retornar un nuevo arreglo.
8. Crear un nuevo `CartItem` cuando cambie una cantidad.

---

### removeItem

Proceso:

1. Recibir `productId`.
2. Filtrar el arreglo.
3. Eliminar el elemento coincidente.
4. Mantener el estado sin errores si el identificador no existe.

---

### updateQuantity

Proceso:

1. Validar que la cantidad sea entera.
2. Rechazar cantidades negativas.
3. Buscar el producto.
4. Si no existe, conservar el estado.
5. Si la cantidad es cero, eliminar el elemento.
6. Rechazar cantidades superiores al stock.
7. Actualizar el elemento mediante `map`.
8. Crear un nuevo objeto `CartItem`.

---

## 9. Persistencia

### Clave

```text
shopping-cart-items
```

### Carga

El servicio debe:

1. Leer `localStorage`.
2. Interpretar el JSON.
3. Validar la estructura.
4. Cargar únicamente información válida.
5. Usar un carrito vacío ante errores.

La carga debe ejecutarse antes de registrar el `effect`.

### Guardado

El `effect` debe:

1. Leer `#cartItems`.
2. Convertir el arreglo a JSON.
3. Guardarlo en `localStorage`.
4. Capturar errores de almacenamiento.

No debe utilizarse `effect` para cálculos o reglas de negocio.

---

## 10. Validación de localStorage

La información recuperada debe tratarse como:

```typescript
unknown
```

Debe validarse antes de convertirse en `CartItem[]`.

La validación debe comprobar:

* El valor raíz es un arreglo.
* Cada elemento es un objeto.
* Existe `product`.
* El identificador es entero y positivo.
* El nombre no está vacío.
* El precio no es negativo.
* El stock es entero y no negativo.
* La cantidad es entera y positiva.
* La cantidad no supera el stock.

No utilizar conversiones inseguras con `any`.

---

## 11. Diseño de appIfStock

La directiva debe inyectar:

```typescript
TemplateRef<unknown>
ViewContainerRef
```

Debe mantener:

```typescript
private hasView = false;
```

Proceso:

1. Recibir `Product | number`.
2. Obtener el stock.
3. Si es positivo y no existe vista, crearla.
4. Si es cero o negativo y existe vista, limpiar el contenedor.
5. Actualizar `hasView`.
6. No crear una segunda vista cuando el contenido ya esté visible.

---

## 12. Diseño de ProductListComponent

El componente debe ser:

```typescript
standalone: true
```

Debe utilizar:

```typescript
ChangeDetectionStrategy.OnPush
```

Debe importar:

* `CurrencyPipe`.
* `IfStockDirective`.

Debe inyectar:

* `CartService`.

---

## 13. Productos mock

La lista debe contener:

```typescript
readonly Product[]
```

Productos definidos:

1. Teclado mecánico, stock 4.
2. Mouse inalámbrico, stock 6.
3. Monitor 24 pulgadas, stock 2.
4. Cámara web, stock 0.

No debe modificarse la colección durante la ejecución.

---

## 14. Stock disponible

El stock disponible debe calcularse así:

```text
product.stock - cantidad actual en el carrito
```

Cuando el resultado sea cero:

* No debe permitirse agregar.
* Debe mostrarse un estado visible.
* El botón debe quedar deshabilitado o no renderizarse mediante `appIfStock`.

El servicio conserva la validación final del stock.

---

## 15. Plantilla del componente

La plantilla debe incluir:

* Título principal.
* Lista semántica de productos.
* Tarjeta o artículo por producto.
* Nombre.
* Precio.
* Stock.
* Stock disponible.
* Botón agregar.
* Lista del carrito.
* Controles para incrementar.
* Controles para disminuir.
* Control para eliminar.
* Subtotal por elemento.
* Resumen con totales.
* Mensaje de carrito vacío.

Debe usarse:

```html
@for
```

con:

```html
track product.id
```

y:

```html
track item.product.id
```

---

## 16. Accesibilidad

### Botones

Todos los controles deben ser:

```html
<button type="button">
```

Cada botón debe incluir un `aria-label` descriptivo.

### Estado deshabilitado

Debe mantenerse consistencia entre:

```html
disabled
```

y:

```html
aria-disabled
```

### Totales

El resumen debe incluir:

```html
role="status"
aria-live="polite"
aria-atomic="true"
```

### Teclado

La navegación debe utilizar el comportamiento nativo de los botones:

* Tab para desplazar el foco.
* Enter para activar.
* Espacio para activar.

No deben agregarse manejadores manuales que dupliquen este comportamiento.

### Foco

Los estilos deben incluir:

```scss
button:focus-visible
```

con un indicador claramente visible.

### Estado sin stock

Debe mostrarse texto visible como:

```text
Sin stock
```

No debe depender únicamente de estilos o colores.

---

## 17. Estilos

Los estilos deben:

* Mantener una distribución clara.
* Adaptarse a pantallas pequeñas.
* Diferenciar productos y carrito.
* Mostrar correctamente botones deshabilitados.
* Conservar un indicador de foco.
* Evitar dependencias externas.
* Priorizar funcionalidad y accesibilidad.

---

## 18. Estrategia de pruebas

### CartService

Ubicación:

```text
src/app/core/services/cart.service.spec.ts
```

Debe validar:

* Estado inicial.
* Carga desde `localStorage`.
* Datos inválidos.
* Agregar.
* Incrementar.
* Control de stock.
* Eliminar.
* Actualizar cantidad.
* Inmutabilidad.
* Totales.
* Persistencia.

---

### IfStockDirective

Ubicación:

```text
src/app/shared/directives/if-stock.directive.spec.ts
```

Debe utilizar un componente host de prueba.

Debe validar:

* Entrada `Product`.
* Entrada `number`.
* Stock positivo.
* Stock cero.
* Stock negativo.
* Cambios dinámicos.
* Ausencia de vistas duplicadas.

---

### ProductListComponent

Ubicación:

```text
src/app/features/products/product-list/product-list.component.spec.ts
```

Debe validar:

* Renderizado de productos.
* Producto con stock cero.
* Operaciones del carrito.
* Estado deshabilitado.
* Totales.
* Atributos ARIA.
* Botones nativos.
* Integración con `appIfStock`.

---

## 19. Orden de implementación

1. Crear `Product`.
2. Crear `CartItem`.
3. Crear pruebas de `CartService`.
4. Implementar `CartService`.
5. Crear pruebas de `IfStockDirective`.
6. Implementar `IfStockDirective`.
7. Crear pruebas de `ProductListComponent`.
8. Implementar `ProductListComponent`.
9. Crear la plantilla.
10. Crear los estilos.
11. Integrar `ProductListComponent` en `AppComponent`.
12. Ejecutar pruebas.
13. Ejecutar build.
14. Corregir errores.
15. Verificar todos los criterios de aceptación.

---

## 20. Validación final

La implementación debe considerarse terminada únicamente cuando:

```bash
npm test -- --watch=false
```

y:

```bash
npm run build
```

finalicen correctamente.

También debe verificarse:

* Existe `#cartItems`.
* Los totales usan `computed`.
* La persistencia usa `effect`.
* La directiva usa `TemplateRef`.
* La directiva usa `ViewContainerRef`.
* No existe `any`.
* No existe NgRx.
* No existe `BehaviorSubject`.
* No existe `setTimeout`.
* Los controles contienen los atributos ARIA definidos.
* La aplicación funciona mediante teclado.
