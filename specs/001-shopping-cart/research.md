# Investigación técnica: carrito de compras

## 1. Objetivo

Documentar las decisiones técnicas necesarias para implementar la solución en Angular 21 sin ambigüedades.

---

## 2. Manejo de estado

### Decisión

Utilizar Angular Signals.

### Implementación

* `signal` para el estado interno del carrito.
* `computed` para `totalItems`.
* `computed` para `totalPrice`.
* `effect` únicamente para persistir en `localStorage`.

### Justificación

Los totales dependen directamente del carrito y deben recalcularse automáticamente cuando cambie el estado.

No se requiere una librería externa de estado.

### Alternativas descartadas

* NgRx: innecesario para el alcance.
* `BehaviorSubject`: no cumple el requerimiento obligatorio de Signals.
* Variables normales: no ofrecen reactividad automática.

---

## 3. Signal privada

### Decisión

Usar una propiedad privada ECMAScript:

```typescript
#cartItems = signal<CartItem[]>([]);
```

### Justificación

Garantiza que ningún componente externo pueda modificar directamente el estado interno.

La lectura pública se realizará mediante:

```typescript
readonly cartItems = this.#cartItems.asReadonly();
```

---

## 4. Estado derivado

### Decisión

No almacenar `totalItems` ni `totalPrice` como estado independiente.

### Implementación

```typescript
readonly totalItems = computed(() => {
  return this.#cartItems().reduce(
    (total, item) => total + item.quantity,
    0
  );
});
```

```typescript
readonly totalPrice = computed(() => {
  return this.#cartItems().reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );
});
```

### Justificación

Los totales son valores derivados.

Almacenar copias independientes podría provocar inconsistencias.

---

## 5. Inmutabilidad

### Decisión

Todas las operaciones del carrito deben retornar nuevos arreglos.

### Operaciones permitidas

* `map`
* `filter`
* Spread operator
* Nuevos objetos mediante `{ ...item }`

### Operaciones descartadas

* `push`
* `splice`
* `pop`
* `shift`
* `unshift`
* Modificación directa de `quantity`

### Justificación

La inmutabilidad facilita la detección de cambios, las pruebas y el comportamiento predecible.

---

## 6. Persistencia

### Decisión

Usar `localStorage`.

### Clave

```text
shopping-cart-items
```

### Orden de ejecución

1. Crear el estado vacío.
2. Leer `localStorage`.
3. Validar los datos.
4. Cargar el estado válido.
5. Registrar el `effect`.
6. Persistir cambios posteriores.

### Justificación

Registrar el `effect` antes de cargar podría sobrescribir los datos existentes con un arreglo vacío.

---

## 7. Validación de localStorage

### Decisión

Tratar los datos recuperados como `unknown`.

### Justificación

`JSON.parse` puede producir cualquier estructura.

No debe confiarse automáticamente en los datos almacenados.

### Validaciones necesarias

Para `Product`:

* `id` entero positivo.
* `name` texto no vacío.
* `price` número finito no negativo.
* `stock` entero no negativo.

Para `CartItem`:

* `product` válido.
* `quantity` entero positivo.
* `quantity <= product.stock`.

### Comportamiento ante errores

Si cualquier elemento es inválido, se utilizará un carrito vacío.

---

## 8. Control de stock

### Decisión

La validación final debe estar en `CartService`.

### Justificación

El componente puede deshabilitar controles, pero la lógica de negocio no debe depender exclusivamente de la interfaz.

El servicio debe rechazar:

* Productos con stock cero.
* Incrementos superiores al stock.
* Cantidades negativas.
* Cantidades decimales.
* Cantidades superiores al stock.

---

## 9. Identidad de productos

### Decisión

Comparar productos por:

```typescript
product.id
```

### Justificación

Dos objetos distintos pueden representar el mismo producto.

La comparación por referencia no es suficiente.

---

## 10. Directiva estructural

### Decisión

Implementar `appIfStock` con:

* `TemplateRef`.
* `ViewContainerRef`.
* Estado interno `hasView`.

### Justificación

Una directiva estructural administra la creación y eliminación de vistas embebidas.

### Comportamiento

```text
stock > 0  → crear vista
stock <= 0 → eliminar vista
```

### Prevención de duplicados

Debe comprobarse `hasView` antes de crear una nueva vista.

---

## 11. Tipo de entrada de appIfStock

### Decisión

Aceptar:

```typescript
Product | number
```

### Resolución del valor

```typescript
const stock =
  typeof value === 'number'
    ? value
    : value.stock;
```

### Justificación

Permite usar la directiva con el producto completo o con un stock calculado.

---

## 12. Stock original y stock disponible

### Decisión

La lista debe diferenciar:

```text
Stock original
```

de:

```text
Stock disponible
```

### Cálculo

```typescript
availableStock =
  product.stock - quantityInCart;
```

### Justificación

Un producto puede tener stock original positivo, pero haber alcanzado el máximo permitido dentro del carrito.

La directiva debe utilizar preferentemente el stock disponible.

---

## 13. Componentes standalone

### Decisión

Usar componentes y directivas standalone.

### Justificación

Es la arquitectura estándar del proyecto Angular 21 generado.

No se requieren NgModules.

---

## 14. ChangeDetectionStrategy.OnPush

### Decisión

Utilizar:

```typescript
ChangeDetectionStrategy.OnPush
```

en `ProductListComponent`.

### Justificación

El componente consume Signals, que notifican los cambios necesarios.

Esto evita ciclos innecesarios de detección.

---

## 15. Accesibilidad

### Decisión

Utilizar botones HTML nativos.

### Justificación

Los botones ya proporcionan:

* Navegación con Tab.
* Activación con Enter.
* Activación con Espacio.
* Semántica accesible.
* Estado disabled nativo.

### Eventos descartados

No agregar:

```html
(keydown.enter)
(keydown.space)
```

cuando solo duplican el comportamiento nativo.

---

## 16. aria-label

### Decisión

Cada botón debe tener una descripción específica.

Ejemplos:

```text
Agregar Teclado mecánico al carrito
Incrementar cantidad de Teclado mecánico
Disminuir cantidad de Teclado mecánico
Eliminar Teclado mecánico del carrito
```

### Justificación

Los símbolos `+` y `-` no son suficientemente descriptivos para tecnologías de asistencia.

---

## 17. aria-disabled

### Decisión

Mantener sincronizados:

```html
disabled
```

y:

```html
aria-disabled
```

### Regla

```text
disabled = true
aria-disabled = true
```

```text
disabled = false
aria-disabled = false
```

---

## 18. aria-live

### Decisión

El resumen del carrito debe usar:

```html
role="status"
aria-live="polite"
aria-atomic="true"
```

### Justificación

Los cambios en los totales deben anunciarse sin interrumpir la interacción actual.

---

## 19. Formato monetario

### Decisión

Utilizar `CurrencyPipe`.

Configuración:

```html
currency:'COP':'symbol-narrow':'1.0-0'
```

### Justificación

Evita formatear manualmente valores monetarios.

---

## 20. Lista mock

### Decisión

Mantener los productos dentro de `ProductListComponent`.

### Justificación

Los requisitos indican una lista mock y no una API externa.

No se requiere repositorio, servicio HTTP ni backend.

---

## 21. Pruebas del servicio

### Decisión

Probar `CartService` de manera aislada.

### Preparación

Antes de cada prueba:

* Limpiar `localStorage`.
* Crear una nueva instancia mediante TestBed.
* Usar productos mock controlados.

### Aspectos críticos

* Inmutabilidad.
* Stock.
* Totales.
* Persistencia.
* Datos inválidos.

---

## 22. Pruebas de la directiva

### Decisión

Crear un componente host de prueba.

### Justificación

Las directivas estructurales deben probarse dentro de una plantilla real.

### Casos críticos

* Entrada `Product`.
* Entrada `number`.
* Cambios dinámicos.
* Ausencia de vistas duplicadas.

---

## 23. Pruebas del componente

### Decisión

Probar la integración entre:

* `ProductListComponent`.
* `CartService`.
* `IfStockDirective`.
* Plantilla.
* Atributos ARIA.

### Casos críticos

* Renderizado.
* Productos sin stock.
* Agregar.
* Incrementar.
* Disminuir.
* Eliminar.
* Totales.
* Estado disabled.
* Accesibilidad.

---

## 24. Fuera de alcance

No implementar:

* Backend.
* API REST.
* Base de datos.
* Autenticación.
* Usuarios.
* Pagos.
* Inventario remoto.
* Routing.
* NgRx.
* Librerías de diseño.
* Formularios complejos.
* Notificaciones externas.
* Sincronización entre pestañas.
