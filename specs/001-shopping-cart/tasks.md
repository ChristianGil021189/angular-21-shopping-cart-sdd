# Tareas de implementación: carrito de compras

## Reglas de ejecución

* Implementar las tareas en el orden definido.
* Leer `spec.md`, `plan.md`, `data-model.md` y `contracts/` antes de modificar código.
* No modificar los documentos SDD durante la implementación.
* No crear otro proyecto Angular.
* No agregar requisitos no documentados.
* Cada tarea debe marcarse como completada únicamente después de verificar su resultado.
* No declarar la implementación terminada si las pruebas o el build fallan.

---

## Fase 1 — Verificación del proyecto

* [ ] **T001** Verificar que el workspace Angular 21 exista mediante `angular.json` y `package.json`.

* [ ] **T002** Verificar que el proyecto utilice TypeScript strict, componentes standalone y SCSS.

* [ ] **T003** Verificar que no exista routing, SSR, NgRx ni dependencias externas innecesarias.

* [ ] **T004** Ejecutar `npm install` únicamente si las dependencias todavía no están instaladas.

* [ ] **T005** Ejecutar `npm run build` para confirmar que el proyecto inicial compila antes de realizar cambios.

---

## Fase 2 — Estructura de carpetas

* [ ] **T006** Crear la carpeta `src/app/core/models`.

* [ ] **T007** Crear la carpeta `src/app/core/services`.

* [ ] **T008** Crear la carpeta `src/app/shared/directives`.

* [ ] **T009** Crear la carpeta `src/app/features/products/product-list`.

---

## Fase 3 — Modelos

* [ ] **T010** Crear `src/app/core/models/product.model.ts`.

El archivo debe exportar la interfaz:

```typescript
export interface Product {
  readonly id: number;
  readonly name: string;
  readonly price: number;
  readonly stock: number;
}
```

* [ ] **T011** Crear `src/app/core/models/cart-item.model.ts`.

El archivo debe importar `Product` y exportar:

```typescript
export interface CartItem {
  readonly product: Product;
  readonly quantity: number;
}
```

* [ ] **T012** Verificar que los modelos no contengan lógica, clases, valores por defecto ni propiedades mutables.

---

## Fase 4 — Pruebas de CartService

* [ ] **T013** Crear `src/app/core/services/cart.service.spec.ts`.

* [ ] **T014** Configurar cada prueba para limpiar `localStorage` antes de crear `CartService`.

* [ ] **T015** Crear una prueba que verifique que el carrito inicia vacío cuando no existe información almacenada.

* [ ] **T016** Crear una prueba que verifique la carga de un carrito válido desde `localStorage`.

* [ ] **T017** Crear una prueba que verifique que un JSON inválido produce un carrito vacío.

* [ ] **T018** Crear una prueba que verifique que una estructura inválida produce un carrito vacío.

* [ ] **T019** Crear una prueba para agregar un producto nuevo con cantidad uno.

* [ ] **T020** Crear una prueba para incrementar la cantidad de un producto existente.

* [ ] **T021** Crear una prueba para impedir agregar un producto con stock cero.

* [ ] **T022** Crear una prueba para impedir que la cantidad supere el stock.

* [ ] **T023** Crear una prueba para eliminar un producto mediante `removeItem`.

* [ ] **T024** Crear una prueba para confirmar que eliminar un identificador inexistente no genera errores.

* [ ] **T025** Crear una prueba para actualizar una cantidad válida.

* [ ] **T026** Crear una prueba para eliminar el producto cuando la nueva cantidad sea cero.

* [ ] **T027** Crear una prueba para rechazar cantidades negativas.

* [ ] **T028** Crear una prueba para rechazar cantidades decimales.

* [ ] **T029** Crear una prueba para rechazar cantidades superiores al stock.

* [ ] **T030** Crear una prueba para confirmar que una actualización produce un nuevo arreglo.

* [ ] **T031** Crear una prueba para confirmar que el elemento actualizado es un nuevo objeto `CartItem`.

* [ ] **T032** Crear una prueba para calcular correctamente `totalItems`.

* [ ] **T033** Crear una prueba para calcular correctamente `totalPrice`.

* [ ] **T034** Crear una prueba para verificar la persistencia del carrito en `localStorage`.

---

## Fase 5 — Implementación de CartService

* [ ] **T035** Crear `src/app/core/services/cart.service.ts`.

* [ ] **T036** Declarar `CartService` con `providedIn: 'root'`.

* [ ] **T037** Crear la Signal privada ECMAScript:

```typescript
#cartItems = signal<CartItem[]>([]);
```

* [ ] **T038** Exponer el carrito como Signal pública de solo lectura mediante `asReadonly()`.

* [ ] **T039** Implementar `totalItems` mediante `computed`.

Debe sumar todas las propiedades `quantity`.

* [ ] **T040** Implementar `totalPrice` mediante `computed`.

Debe sumar:

```text
item.product.price × item.quantity
```

* [ ] **T041** Implementar:

```typescript
addItem(product: Product): void
```

Debe:

* Rechazar productos inválidos.

* Rechazar stock igual o inferior a cero.

* Agregar productos nuevos con cantidad uno.

* Incrementar productos existentes.

* Impedir superar el stock.

* Mantener la inmutabilidad.

* [ ] **T042** Implementar:

```typescript
removeItem(productId: number): void
```

Debe utilizar una operación inmutable y no fallar cuando el identificador no exista.

* [ ] **T043** Implementar:

```typescript
updateQuantity(productId: number, quantity: number): void
```

Debe:

* Aceptar únicamente cantidades enteras.

* Rechazar cantidades negativas.

* Eliminar el producto cuando la cantidad sea cero.

* Rechazar cantidades superiores al stock.

* Actualizar únicamente el producto indicado.

* Crear un nuevo arreglo y un nuevo `CartItem`.

* [ ] **T044** Implementar:

```typescript
getQuantity(productId: number): number
```

Debe retornar cero si el producto no está en el carrito.

* [ ] **T045** Implementar:

```typescript
getAvailableStock(product: Product): number
```

Debe retornar como mínimo cero.

* [ ] **T046** Crear la constante privada de almacenamiento:

```typescript
readonly #storageKey = 'shopping-cart-items';
```

* [ ] **T047** Implementar un método privado para validar valores desconocidos recuperados de `localStorage`.

No utilizar `any`.

* [ ] **T048** Implementar un método privado para cargar el carrito desde `localStorage`.

Debe:

* Leer la clave configurada.

* Interpretar el JSON.

* Validar todos los elementos.

* Cargar únicamente un arreglo completamente válido.

* Usar un carrito vacío ante cualquier error.

* [ ] **T049** Implementar un método privado para persistir el carrito.

Debe capturar errores de escritura sin propagarlos.

* [ ] **T050** Cargar el estado inicial antes de registrar el `effect`.

* [ ] **T051** Registrar un `effect` utilizado exclusivamente para guardar cambios en `localStorage`.

* [ ] **T052** Ejecutar las pruebas de `CartService` y corregir todos los fallos antes de continuar.

---

## Fase 6 — Pruebas de IfStockDirective

* [ ] **T053** Crear `src/app/shared/directives/if-stock.directive.spec.ts`.

* [ ] **T054** Crear un componente host standalone de prueba que utilice `*appIfStock`.

* [ ] **T055** Crear una prueba que muestre contenido con un `Product` de stock positivo.

* [ ] **T056** Crear una prueba que oculte contenido con un `Product` de stock cero.

* [ ] **T057** Crear una prueba que oculte contenido con un `Product` de stock negativo.

* [ ] **T058** Crear una prueba que muestre contenido con un número positivo.

* [ ] **T059** Crear una prueba que oculte contenido con número cero.

* [ ] **T060** Crear una prueba que oculte contenido con número negativo.

* [ ] **T061** Crear una prueba que elimine la vista al cambiar de positivo a cero.

* [ ] **T062** Crear una prueba que cree la vista al cambiar de cero a positivo.

* [ ] **T063** Crear una prueba que confirme que cambios de positivo a positivo no duplican la vista.

---

## Fase 7 — Implementación de IfStockDirective

* [ ] **T064** Crear `src/app/shared/directives/if-stock.directive.ts`.

* [ ] **T065** Declarar la directiva como standalone con selector:

```typescript
[appIfStock]
```

* [ ] **T066** Definir una entrada de tipo:

```typescript
Product | number
```

* [ ] **T067** Inyectar:

```typescript
TemplateRef<unknown>
ViewContainerRef
```

* [ ] **T068** Crear el estado interno:

```typescript
private hasView = false;
```

* [ ] **T069** Implementar la resolución del stock:

* Para `number`, utilizar directamente el valor.

* Para `Product`, utilizar `product.stock`.

* [ ] **T070** Crear la vista únicamente cuando el stock sea mayor que cero y la vista no exista.

* [ ] **T071** Limpiar la vista cuando el stock sea cero o negativo y la vista exista.

* [ ] **T072** Evitar vistas duplicadas después de múltiples cambios.

* [ ] **T073** Verificar que la directiva no use `ElementRef`, `Renderer2`, `document`, `setTimeout` ni `CartService`.

* [ ] **T074** Ejecutar las pruebas de `IfStockDirective` y corregir todos los fallos.

---

## Fase 8 — Pruebas de ProductListComponent

* [ ] **T075** Crear `src/app/features/products/product-list/product-list.component.spec.ts`.

* [ ] **T076** Crear una prueba que verifique la creación del componente.

* [ ] **T077** Crear una prueba que verifique el renderizado de los cuatro productos mock.

* [ ] **T078** Crear una prueba que verifique la existencia de un producto con stock cero.

* [ ] **T079** Crear una prueba que verifique nombre, precio y stock de los productos.

* [ ] **T080** Crear una prueba que verifique el texto visible para productos sin stock.

* [ ] **T081** Crear una prueba para agregar un producto al carrito.

* [ ] **T082** Crear una prueba para incrementar una cantidad.

* [ ] **T083** Crear una prueba para disminuir una cantidad.

* [ ] **T084** Crear una prueba para eliminar un producto.

* [ ] **T085** Crear una prueba que impida incrementar cuando la cantidad alcance el stock.

* [ ] **T086** Crear una prueba que verifique `totalItems`.

* [ ] **T087** Crear una prueba que verifique `totalPrice`.

* [ ] **T088** Crear una prueba que verifique el mensaje de carrito vacío.

* [ ] **T089** Crear una prueba que confirme que todos los controles interactivos son botones HTML nativos.

* [ ] **T090** Crear una prueba que verifique `aria-label` en todos los botones.

* [ ] **T091** Crear una prueba que verifique `aria-disabled`.

* [ ] **T092** Crear una prueba que verifique `disabled` cuando una acción no esté disponible.

* [ ] **T093** Crear una prueba que verifique:

```html
aria-live="polite"
```

* [ ] **T094** Crear una prueba que verifique:

```html
role="status"
```

* [ ] **T095** Crear una prueba que verifique:

```html
aria-atomic="true"
```

* [ ] **T096** Crear una prueba que confirme la integración con `appIfStock`.

---

## Fase 9 — Implementación de ProductListComponent

* [ ] **T097** Crear `src/app/features/products/product-list/product-list.component.ts`.

* [ ] **T098** Declarar el componente como standalone.

* [ ] **T099** Configurar:

```typescript
ChangeDetectionStrategy.OnPush
```

* [ ] **T100** Importar `CurrencyPipe` e `IfStockDirective`.

* [ ] **T101** Inyectar `CartService` como dependencia de solo lectura.

* [ ] **T102** Crear la colección mock definida en `data-model.md`.

Debe contener:

* Teclado mecánico.

* Mouse inalámbrico.

* Monitor 24 pulgadas.

* Cámara web con stock cero.

* [ ] **T103** Implementar los métodos delegados:

```typescript
addItem(product: Product): void
increaseQuantity(item: CartItem): void
decreaseQuantity(item: CartItem): void
removeItem(productId: number): void
getQuantity(productId: number): number
getAvailableStock(product: Product): number
```

* [ ] **T104** Verificar que el componente no contenga una Signal propia del carrito.

* [ ] **T105** Verificar que el componente no duplique `totalItems` ni `totalPrice`.

---

## Fase 10 — Plantilla

* [ ] **T106** Crear `src/app/features/products/product-list/product-list.component.html`.

* [ ] **T107** Crear una sección semántica para el catálogo.

* [ ] **T108** Renderizar los productos mediante:

```html
@for (product of products; track product.id)
```

* [ ] **T109** Mostrar nombre, precio, stock total y stock disponible.

* [ ] **T110** Utilizar `CurrencyPipe` con moneda COP.

* [ ] **T111** Integrar `appIfStock` utilizando el stock disponible.

* [ ] **T112** Mostrar texto visible `Sin stock` o `Sin stock disponible` cuando corresponda.

* [ ] **T113** Crear el botón nativo para agregar productos.

* [ ] **T114** Añadir `aria-label`, `aria-disabled` y `disabled` al botón de agregar.

* [ ] **T115** Crear una sección semántica para el carrito.

* [ ] **T116** Renderizar los elementos mediante:

```html
@for (
  item of cartService.cartItems();
  track item.product.id
)
```

* [ ] **T117** Mostrar nombre, precio unitario, cantidad y subtotal de cada elemento.

* [ ] **T118** Crear botones nativos para incrementar, disminuir y eliminar.

* [ ] **T119** Añadir `aria-label` descriptivo a cada botón.

* [ ] **T120** Deshabilitar el botón de incremento cuando la cantidad alcance el stock.

* [ ] **T121** Mostrar el mensaje `El carrito está vacío` cuando no existan elementos.

* [ ] **T122** Crear el resumen de totales utilizando directamente:

```typescript
cartService.totalItems()
cartService.totalPrice()
```

* [ ] **T123** Configurar el resumen con:

```html
role="status"
aria-live="polite"
aria-atomic="true"
```

* [ ] **T124** Verificar que no existan eventos manuales `keydown.enter` o `keydown.space`.

---

## Fase 11 — Estilos

* [ ] **T125** Crear `src/app/features/products/product-list/product-list.component.scss`.

* [ ] **T126** Crear una distribución responsive para catálogo y carrito.

* [ ] **T127** Crear estilos para tarjetas de productos.

* [ ] **T128** Crear estilos para el resumen del carrito.

* [ ] **T129** Crear estilos visibles para botones deshabilitados.

* [ ] **T130** Crear un indicador visible con:

```scss
button:focus-visible
```

* [ ] **T131** Verificar que el estado sin stock no dependa únicamente del color.

* [ ] **T132** Verificar que no se utilicen librerías CSS externas.

---

## Fase 12 — Integración raíz

* [ ] **T133** Actualizar `src/app/app.component.ts` para importar `ProductListComponent`.

* [ ] **T134** Actualizar `src/app/app.component.html` para mostrar:

```html
<main>
  <app-product-list />
</main>
```

* [ ] **T135** Actualizar `src/app/app.component.scss` únicamente con estilos generales necesarios.

* [ ] **T136** Eliminar el contenido demostrativo generado por Angular CLI que ya no sea necesario.

* [ ] **T137** Verificar que `AppComponent` no contenga lógica del carrito.

---

## Fase 13 — Validaciones automáticas

* [ ] **T138** Ejecutar las pruebas sin modo interactivo mediante el comando compatible con el runner configurado.

Comando inicial:

```bash
npm test -- --watch=false
```

* [ ] **T139** Corregir todos los errores de pruebas.

* [ ] **T140** Repetir las pruebas hasta que finalicen correctamente.

* [ ] **T141** Ejecutar:

```bash
npm run build
```

* [ ] **T142** Corregir todos los errores y advertencias relevantes de compilación.

* [ ] **T143** Repetir el build hasta que finalice correctamente.

---

## Fase 14 — Verificación de restricciones

* [ ] **T144** Buscar y confirmar que no existe uso de `any` dentro de `src/app`.

* [ ] **T145** Confirmar que no existe uso de `BehaviorSubject`.

* [ ] **T146** Confirmar que no existe uso de NgRx.

* [ ] **T147** Confirmar que no existe uso de `setTimeout`.

* [ ] **T148** Confirmar que no existe manipulación directa del DOM.

* [ ] **T149** Confirmar que no se utilizan operaciones mutables como `push`, `splice` o incremento directo de `quantity`.

* [ ] **T150** Confirmar que no se instaló ninguna dependencia externa innecesaria.

---

## Fase 15 — Verificación de criterios de aceptación

* [ ] **T151** Confirmar que `CartService` contiene la Signal privada `#cartItems`.

* [ ] **T152** Confirmar que `totalItems` y `totalPrice` utilizan `computed`.

* [ ] **T153** Confirmar que `addItem`, `removeItem` y `updateQuantity` son inmutables.

* [ ] **T154** Confirmar que ninguna cantidad puede superar el stock.

* [ ] **T155** Confirmar que el carrito se carga desde `localStorage` antes de registrar el `effect`.

* [ ] **T156** Confirmar que los cambios se persisten mediante `effect`.

* [ ] **T157** Confirmar que `appIfStock` acepta `Product | number`.

* [ ] **T158** Confirmar que `appIfStock` utiliza `TemplateRef` y `ViewContainerRef`.

* [ ] **T159** Confirmar que `appIfStock` no crea vistas duplicadas.

* [ ] **T160** Confirmar que existe un producto mock con stock cero.

* [ ] **T161** Confirmar que todos los botones tienen `aria-label`.

* [ ] **T162** Confirmar que los controles no disponibles incluyen `disabled` y `aria-disabled="true"`.

* [ ] **T163** Confirmar que el resumen incluye `aria-live="polite"`.

* [ ] **T164** Confirmar que los controles son accesibles mediante Tab, Enter y Espacio usando el comportamiento nativo de `<button>`.

* [ ] **T165** Confirmar que `ProductListComponent` muestra `totalItems` y `totalPrice`.

* [ ] **T166** Marcar como completadas únicamente las tareas realmente verificadas.
