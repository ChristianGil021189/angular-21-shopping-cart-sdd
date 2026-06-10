# Contrato técnico: CartService

## 1. Propósito

`CartService` administra el estado completo del carrito de compras.

Es responsable de:

* Agregar productos.
* Eliminar productos.
* Actualizar cantidades.
* Controlar el stock.
* Calcular totales.
* Cargar el estado desde `localStorage`.
* Persistir cambios mediante `effect`.

---

## 2. Definición del servicio

```typescript
@Injectable({
  providedIn: 'root'
})
export class CartService {
}
```

El servicio debe estar disponible globalmente mediante:

```typescript
providedIn: 'root'
```

---

## 3. Estado interno

El carrito debe almacenarse en una Signal privada ECMAScript:

```typescript
#cartItems = signal<CartItem[]>([]);
```

Condiciones obligatorias:

* Debe llamarse exactamente `#cartItems`.
* Debe ser privada.
* Debe contener un arreglo de `CartItem`.
* No debe exponerse directamente.
* No debe ser modificada fuera del servicio.

---

## 4. Estado público

El servicio debe exponer el carrito como una Signal de solo lectura:

```typescript
readonly cartItems = this.#cartItems.asReadonly();
```

Los consumidores pueden leer el estado:

```typescript
cartService.cartItems()
```

Los consumidores no pueden ejecutar:

```typescript
set()
update()
```

sobre la Signal pública.

---

## 5. totalItems

Debe declararse mediante `computed`:

```typescript
readonly totalItems = computed(() =>
  this.#cartItems().reduce(
    (total, item) => total + item.quantity,
    0
  )
);
```

### Contrato

* Retorna un `number`.
* Suma las cantidades de todos los elementos.
* Retorna cero cuando el carrito está vacío.
* Se actualiza automáticamente cuando cambia `#cartItems`.
* No debe almacenarse como una Signal independiente.
* No debe actualizarse manualmente.

---

## 6. totalPrice

Debe declararse mediante `computed`:

```typescript
readonly totalPrice = computed(() =>
  this.#cartItems().reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  )
);
```

### Contrato

* Retorna un `number`.
* Calcula `price × quantity` por cada elemento.
* Suma todos los subtotales.
* Retorna cero cuando el carrito está vacío.
* Se actualiza automáticamente.
* No debe almacenarse ni sincronizarse manualmente.

---

## 7. addItem

Firma obligatoria:

```typescript
addItem(product: Product): void
```

### Precondiciones

El producto es válido cuando:

```typescript
Number.isInteger(product.id)
product.id > 0
product.name.trim().length > 0
Number.isFinite(product.price)
product.price >= 0
Number.isInteger(product.stock)
product.stock >= 0
```

### Comportamiento

#### Producto sin stock

Cuando:

```typescript
product.stock <= 0
```

Resultado:

* No modificar el carrito.
* No lanzar excepción.
* No escribir un estado inválido.

#### Producto inexistente

Cuando el producto no está en el carrito:

```typescript
item.product.id !== product.id
```

Debe agregarse:

```typescript
{
  product,
  quantity: 1
}
```

#### Producto existente

Cuando el producto ya está agregado:

```typescript
item.product.id === product.id
```

Debe calcularse:

```typescript
nextQuantity = item.quantity + 1
```

La actualización solo es válida cuando:

```typescript
nextQuantity <= item.product.stock
```

#### Stock máximo alcanzado

Cuando:

```typescript
item.quantity >= item.product.stock
```

Resultado:

* No modificar el estado.
* No lanzar excepción.

### Inmutabilidad

Debe utilizar una actualización equivalente a:

```typescript
this.#cartItems.update(items => {
  const existingItem = items.find(
    item => item.product.id === product.id
  );

  if (!existingItem) {
    return [...items, { product, quantity: 1 }];
  }

  if (existingItem.quantity >= existingItem.product.stock) {
    return items;
  }

  return items.map(item =>
    item.product.id === product.id
      ? { ...item, quantity: item.quantity + 1 }
      : item
  );
});
```

No debe utilizar:

```typescript
push()
splice()
item.quantity++
```

---

## 8. removeItem

Firma obligatoria:

```typescript
removeItem(productId: number): void
```

### Precondición

El identificador debe ser un número entero positivo.

### Comportamiento

Debe eliminar todos los elementos cuyo producto tenga el identificador recibido:

```typescript
item.product.id !== productId
```

Implementación esperada:

```typescript
this.#cartItems.update(items =>
  items.filter(item => item.product.id !== productId)
);
```

### Producto inexistente

Si el identificador no existe:

* No lanzar excepción.
* El contenido lógico del carrito permanece igual.
* No crear elementos nuevos.

---

## 9. updateQuantity

Firma obligatoria:

```typescript
updateQuantity(
  productId: number,
  quantity: number
): void
```

### Validaciones

La cantidad debe cumplir:

```typescript
Number.isInteger(quantity)
quantity >= 0
```

Si no cumple:

* No modificar el carrito.
* No lanzar excepción.

### Producto inexistente

Si el producto no está en el carrito:

* No modificar el estado.
* No lanzar excepción.

### Cantidad igual a cero

Cuando:

```typescript
quantity === 0
```

Debe ejecutarse la eliminación lógica del elemento.

Resultado equivalente a:

```typescript
removeItem(productId)
```

### Cantidad superior al stock

Cuando:

```typescript
quantity > item.product.stock
```

Resultado:

* No modificar el carrito.
* No ajustar automáticamente al máximo.
* No lanzar excepción.

### Cantidad válida

Cuando:

```typescript
quantity >= 1 &&
quantity <= item.product.stock
```

Debe actualizar únicamente el elemento correspondiente:

```typescript
this.#cartItems.update(items =>
  items.map(item =>
    item.product.id === productId
      ? { ...item, quantity }
      : item
  )
);
```

---

## 10. Consulta de cantidad

El servicio puede exponer un método auxiliar:

```typescript
getQuantity(productId: number): number
```

### Contrato

* Retorna la cantidad del producto en el carrito.
* Retorna cero si el producto no existe.
* No modifica el estado.

Implementación esperada:

```typescript
getQuantity(productId: number): number {
  return (
    this.#cartItems().find(
      item => item.product.id === productId
    )?.quantity ?? 0
  );
}
```

---

## 11. Stock disponible

El servicio puede exponer:

```typescript
getAvailableStock(product: Product): number
```

Debe calcular:

```typescript
product.stock - getQuantity(product.id)
```

Resultado mínimo:

```typescript
0
```

Implementación esperada:

```typescript
getAvailableStock(product: Product): number {
  return Math.max(
    product.stock - this.getQuantity(product.id),
    0
  );
}
```

---

## 12. Persistencia

La clave debe declararse como constante privada:

```typescript
readonly #storageKey = 'shopping-cart-items';
```

### Orden de inicialización

El constructor debe:

1. Leer el estado almacenado.
2. Validarlo.
3. Asignarlo a `#cartItems`.
4. Registrar el `effect`.

Orden esperado:

```typescript
constructor() {
  this.loadCart();

  effect(() => {
    this.persistCart(this.#cartItems());
  });
}
```

El `effect` no debe registrarse antes de la carga inicial.

---

## 13. Carga desde localStorage

Método privado esperado:

```typescript
private loadCart(): void
```

### Comportamiento

1. Consultar la clave `shopping-cart-items`.
2. Si no existe, mantener el carrito vacío.
3. Ejecutar `JSON.parse`.
4. Validar que el resultado sea un arreglo.
5. Validar cada `CartItem`.
6. Si todo es válido, establecer el estado.
7. Si ocurre cualquier error, establecer un arreglo vacío.

Debe utilizar manejo seguro:

```typescript
try {
  // lectura y validación
} catch {
  this.#cartItems.set([]);
}
```

---

## 14. Validación de datos persistidos

Debe existir una validación equivalente a:

```typescript
private isValidCartItem(value: unknown): value is CartItem
```

Debe comprobar:

* El valor es un objeto.
* Existe `product`.
* `product.id` es entero positivo.
* `product.name` es texto no vacío.
* `product.price` es finito y no negativo.
* `product.stock` es entero y no negativo.
* `quantity` es entero positivo.
* `quantity <= product.stock`.

No debe utilizarse `any`.

Puede utilizarse:

```typescript
Record<string, unknown>
```

para inspeccionar estructuras desconocidas.

---

## 15. Guardado en localStorage

Método privado esperado:

```typescript
private persistCart(items: CartItem[]): void
```

Debe:

1. Serializar el arreglo mediante `JSON.stringify`.
2. Guardarlo en la clave definida.
3. Capturar errores de escritura.
4. No lanzar excepciones hacia los consumidores.

Ejemplo:

```typescript
private persistCart(items: CartItem[]): void {
  try {
    localStorage.setItem(
      this.#storageKey,
      JSON.stringify(items)
    );
  } catch {
    // La aplicación continúa funcionando.
  }
}
```

---

## 16. Efecto

El `effect` debe utilizarse exclusivamente para persistencia:

```typescript
effect(() => {
  this.persistCart(this.#cartItems());
});
```

No debe utilizarse para:

* Calcular totales.
* Actualizar cantidades.
* Validar stock.
* Crear estado duplicado.
* Ejecutar lógica visual.

---

## 17. Manejo de errores

Los métodos públicos no deben lanzar excepciones por:

* Stock cero.
* Stock máximo alcanzado.
* Cantidad negativa.
* Cantidad decimal.
* Producto inexistente.
* Identificador inexistente.
* JSON inválido.
* Error de lectura en `localStorage`.
* Error de escritura en `localStorage`.

La operación inválida debe conservar el último estado válido.

---

## 18. Pruebas obligatorias

El servicio debe tener pruebas para:

1. Iniciar vacío sin información almacenada.
2. Cargar un carrito válido.
3. Ignorar JSON inválido.
4. Ignorar una estructura inválida.
5. Agregar un producto nuevo.
6. Incrementar un producto existente.
7. No agregar un producto con stock cero.
8. No superar el stock.
9. Eliminar un producto.
10. No fallar al eliminar un identificador inexistente.
11. Actualizar una cantidad válida.
12. Eliminar cuando la cantidad es cero.
13. Rechazar cantidades negativas.
14. Rechazar cantidades decimales.
15. Rechazar cantidades superiores al stock.
16. Mantener un nuevo arreglo después de una modificación.
17. Crear un nuevo `CartItem` al cambiar una cantidad.
18. Calcular correctamente `totalItems`.
19. Calcular correctamente `totalPrice`.
20. Persistir cambios en `localStorage`.
