# Validacion de formularios con Bootstrap (explicado paso a paso)

Este documento explica como se muestran los errores de los formularios en este proyecto. La idea principal es:

1. El navegador o JavaScript comprueba si los datos cumplen las reglas.
2. Bootstrap muestra visualmente los campos incorrectos y sus mensajes.
3. AJAX puede preguntar al servidor por reglas que necesitan consultar datos guardados, como comprobar nombres duplicados.

Bootstrap se encarga sobre todo de la presentacion de los errores. No conoce por si mismo las reglas especiales del proyecto ni consulta la base de datos.

## Las clases y atributos mas importantes

### `form-control` y `form-select`

Son clases de Bootstrap para dar el aspecto habitual a los controles:

```html
<input class="form-control" type="text">
<select class="form-select">...</select>
```

No validan nada. Solo dan estilo normal al campo.

### `required`, `min`, `max`, `step`, `minlength` y `maxlength`

Son atributos HTML, no clases de Bootstrap. El navegador los usa para decidir si un dato cumple reglas sencillas:

```html
<input type="number" min="0" max="5" step="0.1" required>
```

En este ejemplo el valor es obligatorio, tiene que estar entre 0 y 5, y avanzar en pasos de 0.1.

### `novalidate`

Se pone en la etiqueta `<form>`:

```html
<form novalidate>
```

Evita que el navegador muestre sus propios globos y mensajes de validacion al enviar. No quita los atributos `required`, `min` o `step`, y tampoco impide que JavaScript compruebe las reglas con `checkValidity()`.

### `was-validated`

Es una clase que se añade al formulario cuando se intenta enviar:

```js
form.classList.add("was-validated");
```

No se añade a cada campo. Bootstrap la utiliza como senal para mostrar los estados de los controles incluidos en ese formulario, segun las reglas HTML. Por ejemplo, un `required` vacio se vera invalido. Los campos validos tambien pueden verse en verde, con un tick, dependiendo del CSS de Bootstrap.

### `checkValidity()`

Es un metodo del navegador, no de Bootstrap:

```js
if (!form.checkValidity()) {
    return;
}
```

Comprueba las reglas HTML de los campos del formulario y devuelve `true` si todas pasan o `false` si alguna falla. No comprueba reglas especiales como "la primera letra debe ser mayuscula" ni puede saber si un nombre ya existe en la base de datos.

`novalidate` no desactiva este metodo. Solo evita que el navegador interrumpa el envio para mostrar su propio mensaje.

### `invalid-feedback`

Es la clase Bootstrap del texto de error que aparece debajo del campo:

```html
<div class="mb-3">
    <input class="form-control" type="text" required>
    <div class="invalid-feedback">Escribe un valor.</div>
</div>
```

Bootstrap normalmente oculta ese mensaje. Lo muestra cuando el control anterior esta invalido o cuando el propio control tiene `is-invalid`.

El control y su mensaje deben estar juntos dentro de un contenedor. Asi el mensaje queda asociado a ese control y no se muestran por accidente mensajes de otros campos. La clase `mb-3` del contenedor solo agrega espacio debajo; no valida ni conecta el mensaje.

### `is-invalid`

Marca manualmente un campo como incorrecto:

```js
field.classList.add("is-invalid");
```

Bootstrap pone el borde rojo y muestra el `invalid-feedback` asociado. Se utiliza especialmente para errores personalizados o respuestas de AJAX que HTML no puede detectar por si solo.

Se puede retirar cuando se vuelve a validar el campo:

```js
field.classList.remove("is-invalid");
```

### `setCustomValidity()`

Es un metodo del navegador para decirle que un campo tiene un error personalizado:

```js
nameInput.setCustomValidity("Ese nombre ya esta usado.");
```

Desde ese momento, `checkValidity()` devuelve `false` para ese campo, aunque cumpla `required`. Para borrar el error personalizado:

```js
nameInput.setCustomValidity("");
```

En este proyecto se usa con errores que vienen del servidor, por ejemplo un nombre de plato o ingrediente duplicado. Junto con `is-invalid`, evita que un campo rechazado por AJAX conserve el tick verde de valido.

## Como se conectan el campo y el mensaje

Para que Bootstrap muestre el mensaje correcto, deja el control y su feedback como elementos hermanos dentro de un contenedor:

```html
<div class="mb-3">
    <input id="rating" class="form-control" type="number"
           min="0" max="5" step="0.1" required>
    <div class="invalid-feedback">
        La valoracion debe estar entre 0 y 5.
    </div>
</div>
```

Si el campo falla una regla HTML y el formulario tiene `was-validated`, o si JavaScript le anade `is-invalid`, Bootstrap muestra el texto. No pongas varios mensajes de error para el mismo campo: es facil que aparezcan repetidos.

## Flujo de los formularios de platos

Los formularios de alta y edicion estan en:

- `views/new_dish.html`
- `views/edit_dish.html`

El controlador esta en `public/js/validationsElementNew_Edit.js`. Al intentar enviar:

1. Evita el envio normal para controlar el proceso con JavaScript.
2. Anade `was-validated` al formulario.
3. Comprueba las reglas HTML con `checkValidity()`. Si fallan, no envia el formulario.
4. Comprueba la regla especial de la imagen: al crear se necesita una imagen; al editar se puede conservar la anterior, salvo que se haya quitado.
5. Envia el nombre a `POST /dish-validations` mediante `fetch` (AJAX).
6. El servidor comprueba que el nombre empiece con mayuscula y que no este duplicado. Al editar, no compara el plato consigo mismo.
7. Si el servidor devuelve un error de nombre, el cliente lo coloca en el `invalid-feedback`, usa `setCustomValidity()` y anade `is-invalid`.
8. Si todo esta bien, el formulario se envia por AJAX a `/new_dish` o `/edit_dish/:id`.

Los errores que necesitan informacion guardada, como los nombres duplicados, requieren una respuesta del servidor. HTML y Bootstrap no pueden consultar la base de datos.

## Flujo de los formularios de ingredientes

El formulario para anadir un ingrediente esta en `views/dish_detail.html`; el de edicion, en `views/edit_ingredients.html`. Su JavaScript esta en `public/js/dish-detail-ingredients.js`.

1. El cliente comprueba el campo obligatorio con `checkValidity()`.
2. Si esta vacio, anade `is-invalid` al nombre y Bootstrap muestra el feedback debajo. No se envia AJAX.
3. Si el campo pasa, el cliente envia la peticion AJAX al servidor.
4. El servidor puede rechazar el nombre, por ejemplo porque ya existe en ese plato. El cliente aplica `setCustomValidity()` e `is-invalid` para marcar el campo, y muestra todos los errores devueltos en un modal Bootstrap.
5. Las opciones dieteticas son opcionales. Estos formularios no usan `was-validated`, para que Bootstrap no pinte las casillas opcionales en verde.

## Validacion del cliente y del servidor

- **HTML/navegador:** reglas sencillas como obligatorio, limites y pasos numericos.
- **JavaScript en el cliente:** reglas especiales que se pueden comprobar con los datos que ya hay en la pagina.
- **AJAX/servidor:** reglas que necesitan consultar informacion del servidor, por ejemplo duplicados.
- **Bootstrap:** presenta el estado y el mensaje de error en la interfaz.

Las validaciones del servidor deben mantenerse aunque ya haya validacion en el cliente. El cliente ayuda a la persona que usa el formulario, pero no es una garantia de que los datos enviados sean correctos.

## Donde mirar en el proyecto

- `public/js/scripts.js`: comportamiento comun de la pagina; no valida formularios.
- `public/js/validationsElementNew_Edit.js`: validaciones y envio AJAX de platos.
- `public/js/dish-detail-ingredients.js`: validaciones y envio AJAX de ingredientes.
- `src/routes/create-dish.router.js`: endpoint `/dish-validations` y creacion de platos.
- `src/routes/edit-dish.router.js`: guardado de cambios en platos.
- `src/routes/ajax/ingredient.router.js`: validacion y persistencia de ingredientes.
- `views/new_dish.html`, `views/edit_dish.html`, `views/dish_detail.html` y `views/edit_ingredients.html`: atributos HTML y mensajes `invalid-feedback`.
