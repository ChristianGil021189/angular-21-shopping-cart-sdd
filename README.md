
# Angular 21 Shopping Cart — SDD

Aplicación de carrito de compras desarrollada con Angular 21 mediante Specification-Driven Development.

## Funcionalidades

* Estado administrado con Angular Signals.
* Totales derivados mediante `computed`.
* Persistencia en `localStorage` mediante `effect`.
* Control de stock.
* Directiva estructural `appIfStock`.
* Uso de `TemplateRef` y `ViewContainerRef`.
* Accesibilidad mediante ARIA y navegación por teclado.
* Pruebas unitarias.
* Especificaciones técnicas dentro de `specs/001-shopping-cart`.

## Tecnologías

* Angular 21
* TypeScript
* Signals
* SCSS
* Vitest
* Spec Kit / SDD

## Ejecutar el proyecto

```bash
npm install
npm start
```

Abrir:

```text
http://localhost:4200
```

## Pruebas y compilación

```bash
npm test
npm run build
```

## Prompt para crear el proyecto

```text
Crea un proyecto nuevo y vacío en Angular 21 directamente en la carpeta actual:

C:\TecnhicalTest

Requisitos:

Usa Angular CLI versión 21.
Crea el proyecto directamente en la carpeta actual.
No crees una carpeta adicional.
Usa la estructura estándar generada por Angular CLI.
Usa componentes standalone.
Usa SCSS.
Activa TypeScript strict.
No habilites routing.
No habilites SSR.
No inicialices Git.
No instales librerías adicionales.
No crees carpetas personalizadas.
No crees modelos.
No crees servicios.
No crees directivas.
No crees componentes adicionales.
No crees archivos SDD.
No crees la carpeta specs.
No implementes todavía el carrito de compras.
Ejecuta un comando equivalente a:

npx -y @angular/cli@21 new technical-test --directory . --standalone --routing=false --style=scss --strict --skip-git --ssr=false --package-manager=npm

Al finalizar:

Ejecuta npm run build.
Corrige únicamente errores relacionados con la creación inicial.
Detente cuando el proyecto Angular vacío compile correctamente.
No hagas ninguna implementación adicional.
```

## Prompt para ejecutar los Spec Kit

```text
Ejecuta completamente la especificación ubicada en:

specs/001-shopping-cart/

Lee y respeta todos los archivos existentes, especialmente:

* spec.md
* plan.md
* research.md
* data-model.md
* contracts/
* tasks.md

Implementa todas las tareas pendientes de tasks.md en el orden definido.

No crees ni modifiques documentación SDD.

Crea y modifica únicamente el código necesario dentro del proyecto Angular existente.

Marca cada tarea como completada solo después de implementarla y verificarla.

Ejecuta las pruebas y el build definidos en la especificación.

Corrige todos los errores hasta que ambas validaciones finalicen correctamente.

No te detengas hasta completar toda la implementación.
```

