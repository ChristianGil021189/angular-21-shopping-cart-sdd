# Quickstart: carrito de compras

## 1. Requisitos

Verificar:

```bash
node --version
npm --version
npx ng version
```

El proyecto debe utilizar Angular 21.

---

## 2. Ubicación

Trabajar desde:

```bash
cd /c/TecnhicalTest
```

Verificar la ruta:

```bash
pwd
```

---

## 3. Instalar dependencias

```bash
npm install
```

---

## 4. Ejecutar la aplicación

```bash
npm start
```

Alternativa:

```bash
npx ng serve
```

Abrir:

```text
http://localhost:4200
```

---

## 5. Ejecutar pruebas

Ejecutar las pruebas sin modo interactivo:

```bash
npm test -- --watch=false
```

Si el runner configurado en Angular 21 no acepta ese argumento, usar el comando equivalente definido en `package.json`.

Todas las pruebas deben finalizar correctamente.

---

## 6. Ejecutar compilación

```bash
npm run build
```

La compilación debe finalizar sin errores.

---

## 7. Estructura esperada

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

## 8. Validación manual

### Catálogo

Verificar que:

* Se muestran cuatro productos.
* Existe un producto con stock cero.
* Se muestra nombre, precio y stock.
* Los productos sin stock muestran texto visible.

### Carrito

Verificar que:

* Agregar un producto crea una cantidad igual a uno.
* Agregarlo nuevamente incrementa la cantidad.
* La cantidad nunca supera el stock.
* Disminuir desde cantidad uno elimina el producto.
* El botón eliminar retira completamente el producto.
* `totalItems` se actualiza.
* `totalPrice` se actualiza.

### Persistencia

1. Agregar productos.
2. Recargar el navegador.
3. Confirmar que el carrito conserva su estado.

Para limpiar manualmente el carrito almacenado:

```javascript
localStorage.removeItem('shopping-cart-items');
```

### Directiva

Verificar que:

* El contenido aparece con stock positivo.
* El contenido desaparece con stock cero.
* No se generan elementos duplicados.

### Accesibilidad

Verificar que:

* Tab recorre todos los botones disponibles.
* Enter activa el botón enfocado.
* Espacio activa el botón enfocado.
* El foco es visible.
* Los botones contienen `aria-label`.
* Los botones no disponibles contienen `disabled`.
* Los botones no disponibles contienen `aria-disabled="true"`.
* El resumen contiene `aria-live="polite"`.
* El resumen contiene `role="status"`.

---

## 9. Validaciones de código

Confirmar que existe la Signal privada:

```bash
grep -R "#cartItems" src/app
```

Confirmar el uso de `computed`:

```bash
grep -R "computed" src/app
```

Confirmar el uso de `effect`:

```bash
grep -R "effect" src/app
```

Confirmar el uso de `TemplateRef` y `ViewContainerRef`:

```bash
grep -R "TemplateRef\|ViewContainerRef" src/app
```

Confirmar que no existe `any`:

```bash
grep -R -n -E "\bany\b" src/app
```

Confirmar que no existe `BehaviorSubject`:

```bash
grep -R -n "BehaviorSubject" src/app
```

Confirmar que no existe `setTimeout`:

```bash
grep -R -n "setTimeout" src/app
```

---

## 10. Ejecución de Copilot

Copilot debe leer antes de implementar:

```text
specs/001-shopping-cart/spec.md
specs/001-shopping-cart/plan.md
specs/001-shopping-cart/research.md
specs/001-shopping-cart/data-model.md
specs/001-shopping-cart/contracts/
specs/001-shopping-cart/tasks.md
```

Instrucción de implementación:

```text
Lee toda la documentación existente en specs/001-shopping-cart.

No generes ni modifiques documentos SDD.

Implementa todas las tareas pendientes definidas en tasks.md, en el orden establecido.

Crea y modifica físicamente los archivos dentro de src/app.

Respeta exactamente spec.md, plan.md, data-model.md y los contratos.

Marca una tarea como completada únicamente después de verificarla.

Ejecuta todas las pruebas y el build.

Corrige cualquier error antes de finalizar.

No finalices mientras npm test y npm run build presenten errores.
```

---

## 11. Criterio de finalización

La implementación se considera terminada cuando:

```bash
npm test -- --watch=false
```

y:

```bash
npm run build
```

finalizan correctamente y todos los criterios de aceptación están implementados.
