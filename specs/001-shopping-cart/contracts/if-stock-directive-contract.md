# Contrato técnico: IfStockDirective

## 1. Propósito

`IfStockDirective` es una directiva estructural que controla la creación o eliminación de una vista según la disponibilidad de stock.

Debe mostrar el contenido únicamente cuando el stock evaluado sea mayor que cero.

---

## 2. Definición

La directiva debe ser standalone:

```typescript
@Directive({
  selector: '[appIfStock]',
  standalone: true
})
export class IfStockDirective {
}
```

El selector obligatorio es:

```text
[appIfStock]
```

---

## 3. Entrada

La directiva debe aceptar:

```typescript
Product | number
```

Firma esperada:

```typescript
@Input()
set appIfStock(value: Product | number) {
  this.updateView(value);
}
```

También puede utilizarse la API moderna `input`, siempre que mantenga el mismo comportamiento contractual.

---

## 4. Formas de uso

Con un producto:

```html
<button *appIfStock="product">
  Agregar al carrito
</button>
```

Con un número:

```html
<span *appIfStock="product.stock">
  Disponible
</span>
```

---

## 5. Evaluación del stock

Cuando la entrada sea un número:

```typescript
stock = value
```

Cuando la entrada sea un producto:

```typescript
stock = value.stock
```

La discriminación debe realizarse mediante:

```typescript
typeof value === 'number'
```

No debe utilizarse `any`.

---

## 6. Regla de visualización

La vista debe mostrarse únicamente cuando:

```typescript
stock > 0
```

La vista debe ocultarse cuando:

```typescript
stock <= 0
```

### Tabla de comportamiento

| Entrada                      | Resultado |
| ---------------------------- | --------- |
| `Product` con stock positivo | Mostrar   |
| `Product` con stock cero     | Ocultar   |
| `Product` con stock negativo | Ocultar   |
| Número positivo              | Mostrar   |
| Número cero                  | Ocultar   |
| Número negativo              | Ocultar   |

---

## 7. Dependencias obligatorias

La directiva debe inyectar:

```typescript
TemplateRef<unknown>
```

y:

```typescript
ViewContainerRef
```

Ejemplo:

```typescript
constructor(
  private readonly templateRef: TemplateRef<unknown>,
  private readonly viewContainer: ViewContainerRef
) {}
```

---

## 8. Estado interno

La directiva debe mantener un indicador interno:

```typescript
private hasView = false;
```

Este valor determina si la vista ya fue creada.

Su propósito es evitar:

* Crear vistas duplicadas.
* Ejecutar `createEmbeddedView` repetidamente.
* Limpiar un contenedor que ya está vacío.

---

## 9. Creación de la vista

Cuando el stock sea positivo y la vista no exista:

```typescript
if (stock > 0 && !this.hasView) {
  this.viewContainer.createEmbeddedView(this.templateRef);
  this.hasView = true;
}
```

Condiciones:

* Crear exactamente una vista.
* Utilizar el `TemplateRef` recibido.
* Registrar que la vista existe.
* No volver a crearla mientras permanezca visible.

---

## 10. Eliminación de la vista

Cuando el stock sea cero o negativo y la vista exista:

```typescript
if (stock <= 0 && this.hasView) {
  this.viewContainer.clear();
  this.hasView = false;
}
```

Condiciones:

* Limpiar el contenido del contenedor.
* Actualizar el indicador interno.
* No generar errores si el contenedor ya está vacío.

---

## 11. Actualización de la vista

Debe existir un método privado equivalente a:

```typescript
private updateView(value: Product | number): void {
  const stock =
    typeof value === 'number'
      ? value
      : value.stock;

  if (stock > 0 && !this.hasView) {
    this.viewContainer.createEmbeddedView(this.templateRef);
    this.hasView = true;
    return;
  }

  if (stock <= 0 && this.hasView) {
    this.viewContainer.clear();
    this.hasView = false;
  }
}
```

---

## 12. Reacción ante cambios

La directiva debe reaccionar cada vez que cambie la entrada.

Casos obligatorios:

### Positivo a cero

Entrada inicial:

```text
3
```

Nueva entrada:

```text
0
```

Resultado:

* La vista debe eliminarse.

### Cero a positivo

Entrada inicial:

```text
0
```

Nueva entrada:

```text
2
```

Resultado:

* La vista debe crearse.

### Positivo a positivo

Entrada inicial:

```text
2
```

Nueva entrada:

```text
4
```

Resultado:

* La vista continúa visible.
* No se crea una segunda vista.

### Cero a negativo

Entrada inicial:

```text
0
```

Nueva entrada:

```text
-1
```

Resultado:

* La vista continúa oculta.
* No se ejecuta una creación.

---

## 13. Valores no válidos

El contrato público admite únicamente:

```typescript
Product | number
```

No deben aceptarse explícitamente:

* `string`
* `boolean`
* `null`
* `undefined`
* Objetos sin propiedad `stock`

TypeScript debe impedir estas entradas durante compilación.

---

## 14. Responsabilidades excluidas

La directiva no debe:

* Modificar el stock.
* Modificar el producto.
* Consultar `CartService`.
* Calcular cantidades del carrito.
* Manipular directamente el DOM.
* Usar `ElementRef`.
* Usar `Renderer2`.
* Usar `document`.
* Aplicar estilos.
* Mostrar mensajes alternativos.
* Persistir información.
* Utilizar `setTimeout`.

Su única responsabilidad es crear o eliminar la vista según el stock recibido.

---

## 15. Inmutabilidad

La directiva debe tratar el objeto `Product` como solo lectura.

No debe ejecutar operaciones como:

```typescript
value.stock--
```

o:

```typescript
value.stock = 0
```

---

## 16. Pruebas obligatorias

La directiva debe tener pruebas para:

1. Crear la vista con un `Product` de stock positivo.
2. Ocultar la vista con un `Product` de stock cero.
3. Ocultar la vista con un `Product` de stock negativo.
4. Crear la vista con un número positivo.
5. Ocultar la vista con número cero.
6. Ocultar la vista con número negativo.
7. Eliminar la vista al cambiar de positivo a cero.
8. Crear la vista al cambiar de cero a positivo.
9. Mantener una sola vista al cambiar de positivo a positivo.
10. No duplicar vistas después de múltiples actualizaciones.
11. Utilizar `TemplateRef`.
12. Utilizar `ViewContainerRef`.

---

## 17. Criterios de cumplimiento

La implementación se considera correcta cuando:

* La directiva es standalone.
* El selector es `[appIfStock]`.
* Acepta `Product | number`.
* Evalúa correctamente ambas entradas.
* Solo muestra contenido con stock positivo.
* Reacciona ante cambios.
* No crea vistas duplicadas.
* Usa `TemplateRef`.
* Usa `ViewContainerRef`.
* No contiene responsabilidades ajenas al control de vista.
