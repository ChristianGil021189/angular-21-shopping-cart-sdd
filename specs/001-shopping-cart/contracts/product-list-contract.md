# Contrato técnico: ProductListComponent

## 1. Propósito

`ProductListComponent` presenta el catálogo de productos, permite administrar el carrito y muestra los totales calculados por `CartService`.

Debe integrar:

* Productos mock.
* `CartService`.
* Directiva `appIfStock`.
* Control de stock.
* Totales reactivos.
* Accesibilidad mediante HTML nativo y atributos ARIA.

---

## 2. Definición del componente

El componente debe ser standalone:

```typescript
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CurrencyPipe,
    IfStockDirective
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent {
}
```

Debe utilizar:

```typescript
ChangeDetectionStrategy.OnPush
```

---

## 3. Dependencias

El componente debe inyectar `CartService`:

```typescript
readonly cartService = inject(CartService);
```

La referencia puede ser pública y de solo lectura para acceder a sus Signals desde la plantilla.

No debe crear una segunda instancia del carrito ni duplicar su estado.

---

## 4. Productos mock

Debe existir una colección local de solo lectura:

```typescript
readonly products: readonly Product[] = [
  {
    id: 1,
    name: 'Teclado mecánico',
    price: 250000,
    stock: 4
  },
  {
    id: 2,
    name: 'Mouse inalámbrico',
    price: 120000,
    stock: 6
  },
  {
    id: 3,
    name: 'Monitor 24 pulgadas',
    price: 850000,
    stock: 2
  },
  {
    id: 4,
    name: 'Cámara web',
    price: 180000,
    stock: 0
  }
];
```

Condiciones:

* Deben existir mínimo cuatro productos.
* Los identificadores deben ser únicos.
* Debe existir mínimo un producto con stock cero.
* La colección no debe modificarse durante la ejecución.
* No debe consumirse una API externa.

---

## 5. Renderizado del catálogo

La plantilla debe recorrer los productos mediante el control de flujo moderno:

```html
@for (product of products; track product.id) {
}
```

Cada producto debe mostrar:

* Nombre.
* Precio.
* Stock total.
* Stock disponible.
* Estado de disponibilidad.
* Acción para agregar al carrito.

Debe utilizarse HTML semántico, por ejemplo:

```html
<section aria-labelledby="products-title">
  <h1 id="products-title">Productos</h1>

  <ul class="product-grid">
    @for (product of products; track product.id) {
      <li class="product-card">
      </li>
    }
  </ul>
</section>
```

---

## 6. Cantidad en el carrito

Debe existir un método de consulta:

```typescript
getQuantity(productId: number): number
```

Puede delegar directamente en `CartService`:

```typescript
getQuantity(productId: number): number {
  return this.cartService.getQuantity(productId);
}
```

Debe retornar cero cuando el producto no está agregado.

---

## 7. Stock disponible

Debe existir un método:

```typescript
getAvailableStock(product: Product): number
```

Debe calcular:

```typescript
product.stock - quantityInCart
```

Implementación esperada:

```typescript
getAvailableStock(product: Product): number {
  return this.cartService.getAvailableStock(product);
}
```

El resultado nunca debe ser negativo.

---

## 8. Uso de appIfStock

La directiva debe evaluar el stock disponible, no solamente el stock original.

Uso esperado:

```html
<button
  *appIfStock="getAvailableStock(product)"
  type="button"
  (click)="addItem(product)"
>
  Agregar
</button>
```

Esto garantiza que la acción desaparezca cuando las unidades agregadas consuman todo el stock.

Cuando no exista stock disponible, debe mostrarse una alternativa visible:

```html
@if (getAvailableStock(product) === 0) {
  <p class="stock-status">Sin stock disponible</p>
}
```

El estado no debe comunicarse únicamente mediante color.

---

## 9. Agregar producto

Debe existir un método:

```typescript
addItem(product: Product): void
```

Implementación esperada:

```typescript
addItem(product: Product): void {
  this.cartService.addItem(product);
}
```

El componente no debe duplicar las reglas de negocio.

`CartService` conserva la responsabilidad final de validar:

* Stock cero.
* Stock máximo.
* Inmutabilidad.
* Producto existente.

---

## 10. Incrementar cantidad

Debe existir un método:

```typescript
increaseQuantity(item: CartItem): void
```

Debe solicitar al servicio:

```typescript
item.quantity + 1
```

Implementación esperada:

```typescript
increaseQuantity(item: CartItem): void {
  this.cartService.updateQuantity(
    item.product.id,
    item.quantity + 1
  );
}
```

La acción debe quedar deshabilitada cuando:

```typescript
item.quantity >= item.product.stock
```

---

## 11. Disminuir cantidad

Debe existir un método:

```typescript
decreaseQuantity(item: CartItem): void
```

Debe solicitar:

```typescript
item.quantity - 1
```

Implementación esperada:

```typescript
decreaseQuantity(item: CartItem): void {
  this.cartService.updateQuantity(
    item.product.id,
    item.quantity - 1
  );
}
```

Cuando la nueva cantidad sea cero, `CartService` debe eliminar el elemento.

---

## 12. Eliminar producto

Debe existir un método:

```typescript
removeItem(productId: number): void
```

Implementación esperada:

```typescript
removeItem(productId: number): void {
  this.cartService.removeItem(productId);
}
```

---

## 13. Renderizado del carrito

La plantilla debe recorrer:

```typescript
cartService.cartItems()
```

Uso esperado:

```html
@for (
  item of cartService.cartItems();
  track item.product.id
) {
}
```

Cada elemento debe mostrar:

* Nombre del producto.
* Precio unitario.
* Cantidad actual.
* Subtotal.
* Botón para disminuir.
* Botón para incrementar.
* Botón para eliminar.

El subtotal debe calcularse como:

```typescript
item.product.price * item.quantity
```

No debe almacenarse en un estado adicional.

---

## 14. Carrito vacío

Cuando no existan elementos debe mostrarse un mensaje visible:

```html
@if (cartService.cartItems().length === 0) {
  <p>El carrito está vacío.</p>
}
```

No debe generarse un error ni ocultarse toda la interfaz.

---

## 15. Totales

Los totales deben obtenerse directamente de las Signals calculadas:

```typescript
cartService.totalItems()
cartService.totalPrice()
```

Uso esperado:

```html
<section
  class="cart-summary"
  role="status"
  aria-live="polite"
  aria-atomic="true"
>
  <p>
    Total de artículos:
    {{ cartService.totalItems() }}
  </p>

  <p>
    Precio total:
    {{ cartService.totalPrice() | currency }}
  </p>
</section>
```

El componente no debe:

* Mantener variables duplicadas para los totales.
* Calcular manualmente los totales en eventos.
* Usar un `effect` para sincronizarlos.

---

## 16. Formato monetario

Debe utilizarse `CurrencyPipe`.

Formato recomendado:

```html
{{ product.price | currency:'COP':'symbol-narrow':'1.0-0' }}
```

La misma configuración debe utilizarse para:

* Precio del producto.
* Subtotal.
* Precio total.

---

## 17. Botón agregar

Debe ser un elemento nativo:

```html
<button
  type="button"
  [attr.aria-label]="'Agregar ' + product.name + ' al carrito'"
  [attr.aria-disabled]="getAvailableStock(product) === 0"
  [disabled]="getAvailableStock(product) === 0"
  (click)="addItem(product)"
>
  Agregar
</button>
```

Condiciones:

* Debe tener `type="button"`.
* Debe tener `aria-label`.
* Debe tener `disabled` cuando no exista stock.
* Debe tener `aria-disabled` coherente con `disabled`.

---

## 18. Botón incrementar

Uso esperado:

```html
<button
  type="button"
  [attr.aria-label]="'Incrementar cantidad de ' + item.product.name"
  [attr.aria-disabled]="item.quantity >= item.product.stock"
  [disabled]="item.quantity >= item.product.stock"
  (click)="increaseQuantity(item)"
>
  +
</button>
```

Debe quedar deshabilitado cuando la cantidad alcance el stock.

---

## 19. Botón disminuir

Uso esperado:

```html
<button
  type="button"
  [attr.aria-label]="'Disminuir cantidad de ' + item.product.name"
  aria-disabled="false"
  (click)="decreaseQuantity(item)"
>
  -
</button>
```

La acción permanece disponible mientras el elemento exista.

Cuando la cantidad sea uno, disminuir elimina el producto.

---

## 20. Botón eliminar

Uso esperado:

```html
<button
  type="button"
  [attr.aria-label]="'Eliminar ' + item.product.name + ' del carrito'"
  aria-disabled="false"
  (click)="removeItem(item.product.id)"
>
  Eliminar
</button>
```

---

## 21. Accesibilidad mediante teclado

Todos los controles deben utilizar `<button>`.

Los botones HTML nativos deben permitir:

* Navegación mediante Tab.
* Activación mediante Enter.
* Activación mediante Espacio.

No deben agregarse manualmente eventos como:

```html
(keydown.enter)
(keydown.space)
```

cuando únicamente duplican el comportamiento nativo.

No debe utilizarse:

```html
<div role="button">
```

para las acciones.

---

## 22. Foco visible

Los estilos deben conservar un indicador visible:

```scss
button:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 3px;
}
```

No debe eliminarse el `outline` sin proporcionar una alternativa equivalente.

---

## 23. Estado deshabilitado

Los botones deshabilitados deben presentar:

```html
disabled
aria-disabled="true"
```

Los botones disponibles deben presentar:

```html
aria-disabled="false"
```

El estilo visual debe diferenciar el estado deshabilitado sin depender exclusivamente del color.

---

## 24. Responsabilidades excluidas

`ProductListComponent` no debe:

* Persistir directamente en `localStorage`.
* Mantener una Signal propia del carrito.
* Calcular manualmente `totalItems`.
* Calcular manualmente `totalPrice`.
* Validar definitivamente el stock.
* Mutar objetos `Product`.
* Mutar objetos `CartItem`.
* Consumir APIs externas.
* Utilizar NgRx.
* Utilizar `BehaviorSubject`.
* Utilizar `any`.
* Utilizar `setTimeout`.
* Manipular directamente el DOM.

---

## 25. Integración con AppComponent

`AppComponent` debe importar y mostrar `ProductListComponent`.

Configuración esperada:

```typescript
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ProductListComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
}
```

Plantilla raíz:

```html
<main>
  <app-product-list />
</main>
```

No se requiere routing.

---

## 26. Pruebas obligatorias

El componente debe tener pruebas para:

1. Crear correctamente el componente.
2. Renderizar todos los productos mock.
3. Mostrar un producto con stock cero.
4. Mostrar nombre, precio y stock.
5. Mostrar texto de producto sin stock.
6. Agregar un producto disponible.
7. Actualizar la cantidad visible.
8. Incrementar un producto.
9. Disminuir un producto.
10. Eliminar un producto.
11. Impedir incrementar cuando se alcanza el stock.
12. Mostrar `totalItems`.
13. Mostrar `totalPrice`.
14. Mostrar el mensaje de carrito vacío.
15. Renderizar botones HTML nativos.
16. Incluir `aria-label` en todos los botones.
17. Incluir `aria-disabled`.
18. Incluir `disabled` cuando corresponda.
19. Incluir `aria-live="polite"`.
20. Incluir `role="status"`.
21. Incluir `aria-atomic="true"`.
22. Integrar la directiva `appIfStock`.
23. No mostrar la acción de agregar cuando no existe stock disponible.

---

## 27. Criterios de cumplimiento

La implementación se considera correcta cuando:

* El componente es standalone.
* Utiliza `OnPush`.
* Renderiza mínimo cuatro productos.
* Incluye un producto con stock cero.
* Integra `CartService`.
* Integra `appIfStock`.
* Controla el stock disponible.
* Permite administrar el carrito.
* Muestra `totalItems`.
* Muestra `totalPrice`.
* Los controles son accesibles por teclado.
* Los atributos ARIA coinciden con el estado real.
* No duplica el estado administrado por el servicio.
