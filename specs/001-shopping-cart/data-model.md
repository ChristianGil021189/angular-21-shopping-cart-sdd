# Modelo de datos: carrito de compras

## 1. Product

Representa un producto disponible en el catálogo.

```typescript
export interface Product {
  readonly id: number;
  readonly name: string;
  readonly price: number;
  readonly stock: number;
}
```

### Campos

| Campo   | Tipo     | Regla                                        |
| ------- | -------- | -------------------------------------------- |
| `id`    | `number` | Identificador único, entero y mayor que cero |
| `name`  | `string` | Obligatorio y no vacío                       |
| `price` | `number` | Mayor o igual que cero                       |
| `stock` | `number` | Entero mayor o igual que cero                |

### Invariantes

* El identificador no puede cambiar.
* El nombre no puede estar vacío.
* El precio no puede ser negativo.
* El stock no puede ser negativo.
* El objeto debe tratarse como inmutable.

---

## 2. CartItem

Representa un producto agregado al carrito.

```typescript
import { Product } from './product.model';

export interface CartItem {
  readonly product: Product;
  readonly quantity: number;
}
```

### Campos

| Campo      | Tipo      | Regla                                  |
| ---------- | --------- | -------------------------------------- |
| `product`  | `Product` | Producto asociado al elemento          |
| `quantity` | `number`  | Entero entre 1 y el stock del producto |

### Invariantes

* `quantity` debe ser un número entero.
* `quantity` debe ser mayor que cero.
* `quantity` no puede superar `product.stock`.
* Solo puede existir un `CartItem` por producto.
* El producto se identifica mediante `product.id`.
* El objeto debe tratarse como inmutable.

---

## 3. Estado del carrito

El estado del carrito se representa como:

```typescript
CartItem[]
```

Debe mantenerse dentro de una Signal privada:

```typescript
#cartItems = signal<CartItem[]>([]);
```

La exposición pública debe ser de solo lectura:

```typescript
readonly cartItems = this.#cartItems.asReadonly();
```

### Invariantes del estado

* El estado inicial es un arreglo vacío.
* No puede contener valores `null` o `undefined`.
* No puede contener productos duplicados.
* No puede contener cantidades inválidas.
* No puede contener cantidades superiores al stock.
* Cada actualización debe producir un nuevo arreglo.
* Los elementos modificados deben producir nuevos objetos `CartItem`.
* Los productos no deben modificarse directamente.

---

## 4. Identidad del producto

Dos elementos representan el mismo producto cuando:

```typescript
item.product.id === product.id
```

No debe utilizarse la referencia del objeto para determinar identidad.

---

## 5. Reglas de transformación

### Agregar producto inexistente

Entrada:

```typescript
Product
```

Resultado:

```typescript
{
  product,
  quantity: 1
}
```

Solo aplica cuando:

```typescript
product.stock > 0
```

### Agregar producto existente

La nueva cantidad se calcula así:

```typescript
currentQuantity + 1
```

La operación solo es válida cuando:

```typescript
currentQuantity < product.stock
```

### Actualizar cantidad

La nueva cantidad debe cumplir:

```typescript
Number.isInteger(quantity)
```

Y además:

```typescript
quantity >= 0 && quantity <= product.stock
```

Reglas:

* `quantity === 0`: eliminar el elemento.
* `quantity < 0`: rechazar operación.
* `quantity > stock`: rechazar operación.
* Cantidad decimal: rechazar operación.
* Producto inexistente: no modificar el estado.

### Eliminar producto

La eliminación debe producir un nuevo arreglo excluyendo el producto indicado.

---

## 6. Valores calculados

### Total de unidades

```typescript
totalItems = sum(item.quantity)
```

Ejemplo:

```text
Producto A: 2
Producto B: 3
Total: 5
```

Cuando el carrito está vacío:

```text
totalItems = 0
```

### Precio total

```typescript
totalPrice = sum(item.product.price * item.quantity)
```

Ejemplo:

```text
Producto A: 100 × 2 = 200
Producto B: 50 × 3 = 150
Total: 350
```

Cuando el carrito está vacío:

```text
totalPrice = 0
```

---

## 7. Stock disponible

El stock restante de un producto se calcula así:

```typescript
availableStock = product.stock - quantityInCart
```

Reglas:

* Si el producto no está en el carrito, `quantityInCart` es cero.
* `availableStock` nunca debe ser negativo.
* Cuando `availableStock` es cero, no se pueden agregar más unidades.

---

## 8. Persistencia

La clave de almacenamiento será:

```text
shopping-cart-items
```

La estructura persistida será:

```typescript
CartItem[]
```

Ejemplo:

```json
[
  {
    "product": {
      "id": 1,
      "name": "Teclado mecánico",
      "price": 250000,
      "stock": 4
    },
    "quantity": 2
  }
]
```

---

## 9. Validación de datos persistidos

Un elemento recuperado de `localStorage` es válido únicamente cuando:

* Es un objeto.
* Contiene `product`.
* `product.id` es un número entero positivo.
* `product.name` es un texto no vacío.
* `product.price` es un número mayor o igual que cero.
* `product.stock` es un número entero mayor o igual que cero.
* `quantity` es un número entero mayor que cero.
* `quantity` no supera `product.stock`.

Si la estructura completa no es válida, el carrito debe iniciar vacío.

---

## 10. Productos mock

La aplicación debe utilizar mínimo cuatro productos.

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

La colección debe tratarse como inmutable.
# Modelo de datos: carrito de compras

## 1. Propósito

Definir las estructuras de datos, reglas de validación e invariantes utilizadas por la aplicación.

La solución utiliza dos modelos principales:

* `Product`
* `CartItem`

Los modelos deben tratarse como inmutables.

---

## 2. Modelo Product

Ubicación de implementación:

```text
src/app/core/models/product.model.ts
```

Definición:

```typescript
export interface Product {
  readonly id: number;
  readonly name: string;
  readonly price: number;
  readonly stock: number;
}
```

### Propiedades

| Propiedad | Tipo     | Obligatoria | Regla                                |
| --------- | -------- | ----------: | ------------------------------------ |
| `id`      | `number` |          Sí | Entero mayor que cero y único        |
| `name`    | `string` |          Sí | Texto no vacío                       |
| `price`   | `number` |          Sí | Número finito mayor o igual que cero |
| `stock`   | `number` |          Sí | Entero mayor o igual que cero        |

### Invariantes

Un producto válido debe cumplir:

```typescript
Number.isInteger(product.id)
product.id > 0
product.name.trim().length > 0
Number.isFinite(product.price)
product.price >= 0
Number.isInteger(product.stock)
product.stock >= 0
```

### Reglas

* `id` identifica de manera única al producto.
* Dos productos representan la misma entidad cuando tienen el mismo `id`.
* El producto no debe modificarse después de crearse.
* El servicio no debe disminuir directamente la propiedad `stock`.
* El stock original representa el máximo de unidades permitidas en el carrito.

---

## 3. Modelo CartItem

Ubicación de implementación:

```text
src/app/core/models/cart-item.model.ts
```

Definición:

```typescript
import { Product } from './product.model';

export interface CartItem {
  readonly product: Product;
  readonly quantity: number;
}
```

### Propiedades

| Propiedad  | Tipo      | Obligatoria | Regla                            |
| ---------- | --------- | ----------: | -------------------------------- |
| `product`  | `Product` |          Sí | Debe ser un producto válido      |
| `quantity` | `number`  |          Sí | Entero entre 1 y `product.stock` |

### Invariantes

Un elemento válido debe cumplir:

```typescript
Number.isInteger(item.quantity)
item.quantity > 0
item.quantity <= item.product.stock
```

### Reglas

* Solo puede existir un `CartItem` por cada `product.id`.
* La cantidad mínima almacenada es uno.
* Una cantidad cero no se almacena: elimina el elemento.
* Una cantidad negativa es inválida.
* Una cantidad decimal es inválida.
* Una cantidad superior al stock es inválida.
* Al cambiar la cantidad debe crearse un nuevo objeto `CartItem`.

---

## 4. Estado del carrito

El estado completo se representa mediante:

```typescript
CartItem[]
```

Debe almacenarse en una Signal privada:

```typescript
#cartItems = signal<CartItem[]>([]);
```

Debe exponerse como Signal de solo lectura:

```typescript
readonly cartItems = this.#cartItems.asReadonly();
```

### Estado inicial

Cuando no existe información válida:

```typescript
[]
```

### Invariantes del carrito

El arreglo debe cumplir:

* No contiene valores `null`.
* No contiene valores `undefined`.
* No contiene elementos inválidos.
* No contiene productos duplicados.
* No contiene cantidades menores o iguales a cero.
* No contiene cantidades superiores al stock.
* Cada cambio crea un nuevo arreglo.
* Los elementos modificados se reemplazan por nuevos objetos.

---

## 5. Identidad de los productos

La identidad se determina exclusivamente por:

```typescript
item.product.id === product.id
```

No debe utilizarse comparación por referencia:

```typescript
item.product === product
```

Dos objetos diferentes con el mismo identificador representan el mismo producto.

---

## 6. Operaciones del modelo

### Agregar un producto nuevo

Entrada:

```typescript
Product
```

Condición:

```typescript
product.stock > 0
```

Resultado:

```typescript
{
  product,
  quantity: 1
}
```

El nuevo elemento se agrega mediante un nuevo arreglo:

```typescript
[...items, newItem]
```

---

### Agregar un producto existente

La nueva cantidad se calcula así:

```typescript
item.quantity + 1
```

La operación es válida únicamente cuando:

```typescript
item.quantity + 1 <= item.product.stock
```

Resultado:

```typescript
{
  ...item,
  quantity: item.quantity + 1
}
```

---

### Actualizar una cantidad

Entrada:

```typescript
productId: number
quantity: number
```

La cantidad es válida cuando:

```typescript
Number.isInteger(quantity)
quantity >= 0
quantity <= item.product.stock
```

Reglas:

|          Cantidad | Resultado           |
| ----------------: | ------------------- |
|    Menor que cero | No modificar        |
|           Decimal | No modificar        |
|      Igual a cero | Eliminar elemento   |
|   Entre 1 y stock | Actualizar elemento |
| Superior al stock | No modificar        |

---

### Eliminar un producto

El elemento debe eliminarse mediante:

```typescript
items.filter(
  item => item.product.id !== productId
)
```

Si el identificador no existe, el estado lógico permanece igual.

---

## 7. Inmutabilidad

Están permitidas operaciones como:

```typescript
map()
filter()
find()
reduce()
```

También:

```typescript
[...items]
{ ...item }
```

No deben utilizarse para modificar el estado:

```typescript
push()
splice()
pop()
shift()
unshift()
```

Tampoco:

```typescript
item.quantity++
item.quantity = quantity
item.product.stock--
```

---

## 8. Totales derivados

### Total de unidades

Tipo:

```typescript
number
```

Cálculo:

```typescript
items.reduce(
  (total, item) => total + item.quantity,
  0
)
```

Ejemplo:

```text
Producto A: 2 unidades
Producto B: 3 unidades
Total: 5 unidades
```

Carrito vacío:

```text
totalItems = 0
```

---

### Precio total

Tipo:

```typescript
number
```

Subtotal por elemento:

```typescript
item.product.price * item.quantity
```

Cálculo total:

```typescript
items.reduce(
  (total, item) =>
    total + item.product.price * item.quantity,
  0
)
```

Ejemplo:

```text
Producto A: 100000 × 2 = 200000
Producto B: 50000 × 3 = 150000
Total: 350000
```

Carrito vacío:

```text
totalPrice = 0
```

---

## 9. Stock disponible

El stock disponible no se almacena como propiedad adicional.

Debe calcularse mediante:

```typescript
availableStock =
  product.stock - quantityInCart
```

Donde:

```typescript
quantityInCart =
  cartItem?.quantity ?? 0
```

Resultado final:

```typescript
Math.max(
  product.stock - quantityInCart,
  0
)
```

### Reglas

* Si el producto no está en el carrito, el stock disponible es igual al stock original.
* Si la cantidad alcanza el stock, el stock disponible es cero.
* El stock disponible nunca puede ser negativo.
* Cuando el stock disponible es cero, no se permiten más adiciones.

---

## 10. Persistencia

Clave obligatoria:

```text
shopping-cart-items
```

La estructura serializada es:

```typescript
CartItem[]
```

Ejemplo:

```json
[
  {
    "product": {
      "id": 1,
      "name": "Teclado mecánico",
      "price": 250000,
      "stock": 4
    },
    "quantity": 2
  }
]
```

---

## 11. Validación de datos persistidos

El resultado de `JSON.parse` debe tratarse como:

```typescript
unknown
```

La raíz es válida cuando:

```typescript
Array.isArray(value)
```

Cada producto debe validar:

```typescript
id
name
price
stock
```

Cada elemento debe validar:

```typescript
product
quantity
```

Un `CartItem` recuperado es válido cuando:

* Es un objeto.
* Tiene una propiedad `product`.
* Tiene una propiedad `quantity`.
* `product.id` es entero y mayor que cero.
* `product.name` es texto no vacío.
* `product.price` es finito y no negativo.
* `product.stock` es entero y no negativo.
* `quantity` es entero y mayor que cero.
* `quantity` no supera `product.stock`.

Si cualquier elemento es inválido, todo el estado persistido debe rechazarse y el carrito debe iniciar vacío.

---

## 12. Productos mock

Ubicación:

```text
src/app/features/products/product-list/product-list.component.ts
```

Colección definida:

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

### Reglas

* La lista contiene cuatro productos.
* Los identificadores son únicos.
* Existe un producto con stock cero.
* La colección se trata como solo lectura.
* No debe modificarse durante la ejecución.
* No debe obtenerse desde una API externa.

---

## 13. Relaciones

La relación entre los modelos es:

```text
Product 1 ─── 0..1 CartItem
```

Un producto puede:

* No estar agregado al carrito.
* Estar representado por un único `CartItem`.

Un `CartItem` siempre pertenece a un único producto.

---

## 14. Casos límite

| Caso                           | Resultado                       |
| ------------------------------ | ------------------------------- |
| Producto con stock cero        | No se agrega                    |
| Producto con stock negativo    | Se considera inválido           |
| Cantidad negativa              | No modifica el carrito          |
| Cantidad decimal               | No modifica el carrito          |
| Cantidad cero                  | Elimina el elemento             |
| Cantidad superior al stock     | No modifica el carrito          |
| Identificador inexistente      | No genera error                 |
| Carrito vacío                  | Totales iguales a cero          |
| JSON inválido                  | Carrito vacío                   |
| Estructura persistida inválida | Carrito vacío                   |
| Producto duplicado             | Debe existir un solo `CartItem` |
