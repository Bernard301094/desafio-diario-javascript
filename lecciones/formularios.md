## Todos los datos de una vez
No hace falta leer campo por campo. `FormData` junta todo el formulario usando el `name` de cada campo, y `Object.fromEntries` lo convierte en un objeto.

Un campo sin `name` no aparece.

```html
<form>
  <input name="nombre" value="Ana">
  <input name="edad" type="number" value="30">
  <input value="sin nombre">
  <button>Enviar</button>
</form>
```
```js
const form = document.querySelector("form");

form.addEventListener("submit", e => {
  e.preventDefault();
  const datos = Object.fromEntries(
    new FormData(form)
  );
  console.log(datos);
});

form.requestSubmit(); // como tocar Enviar
```
> { nombre: "Ana", edad: "30" }

?? ¿Por qué `edad` es un texto si el campo es de tipo number?
+ Porque todo lo que sale de un formulario es texto
- Porque `Object.fromEntries` lo convierte | No cambia los valores: así venían en `FormData`.
- Porque falta `required` | Eso obliga a completarlo, pero no cambia su tipo.
= Convierte tú: `Number(datos.edad)`.

## Casillas y opciones
Una casilla se lee con `checked`, que es verdadero o falso. En `FormData` solo aparece si está marcada, con el valor `"on"`.

Las opciones de tipo `radio` comparten `name`. `form.elements` da todos los campos por su nombre, y en un grupo de `radio` su `value` es el elegido.

```html
<form>
  <input type="checkbox" name="envio" checked>
  <input type="checkbox" name="regalo">
  <input type="radio" name="talla" value="M">
  <input type="radio" name="talla" value="L" checked>
</form>
```
```js
const form = document.querySelector("form");
const { envio, regalo, talla } = form.elements;

console.log(envio.checked, regalo.checked);
console.log(talla.value);
console.log(new FormData(form).has("regalo"));
```
> true false
> L
> false

? ¿Cómo guardas en un objeto si la casilla `regalo` está marcada?
+ `regalo: datos.has("regalo")`
- `regalo: datos.get("regalo")` | Da `"on"` o `null`: no es verdadero o falso.
- `regalo: regalo.value` | Es `"on"` siempre, esté marcada o no.
= Con `FormData`, una casilla sin marcar no está. Preguntar con `has` es lo más claro.

## El navegador también valida
Con `required`, `type="email"`, `min` o `pattern` el navegador comprueba por ti y no deja enviar. Desde JavaScript, `checkValidity()` te dice si está bien, y `validity`, qué falla.

```html
<input id="correo" type="email" required>
```
```js
const correo = document.querySelector("#correo");

console.log(correo.checkValidity());
console.log(correo.validity.valueMissing);

correo.value = "ana";
console.log(correo.validity.typeMismatch);

correo.value = "ana@mail.com";
console.log(correo.checkValidity());
```
> false
> true
> true
> true

? Validaste todo en el navegador. ¿Hace falta validar en el servidor?
+ Sí, siempre
- No, ya está validado | Cualquiera puede enviar datos sin pasar por tu página.
- Solo las contraseñas | Vale para todo lo que recibe.
= La validación del navegador es comodidad para la persona. La del servidor es la que protege.

## El error, junto al campo
Un buen formulario dice qué pasa, dónde y cómo se arregla. Escribe el mensaje al lado del campo, márcalo con `aria-invalid` para los lectores de pantalla y lleva el foco al primero que falla.

`novalidate` apaga los avisos del navegador para que pongas los tuyos.

```html
<form novalidate>
  <label>Edad <input name="edad"></label>
  <p id="error" role="alert"></p>
</form>
```
```js
const form = document.querySelector("form");
const { edad } = form.elements;
const error = document.querySelector("#error");

form.addEventListener("submit", e => {
  e.preventDefault();
  const mal = !(Number(edad.value) >= 18);
  edad.setAttribute("aria-invalid", mal);
  error.textContent = mal
    ? "Escribe una edad de 18 o más" : "";
  if (mal) edad.focus();
});

edad.value = "12";
form.requestSubmit();
console.log(error.textContent);
```
> Escribe una edad de 18 o más

? ¿Cuál es el mejor mensaje?
+ «Escribe el correo completo, como ana@mail.com»
- «Error en el formulario» | No dice dónde ni qué hacer.
- «Valor inválido» | Dice que está mal, pero no cómo arreglarlo.
= Un mensaje sirve si la persona sabe qué hacer después de leerlo.

## Vaciar el formulario
`form.reset()` deja cada campo como estaba al cargar la página. Si un campo tenía `value` en el HTML, vuelve a ese valor, no a vacío.

Llámalo después de leer los datos y de saber que se guardaron.

```html
<form>
  <input name="producto">
  <input name="cantidad" value="1">
</form>
```
```js
const form = document.querySelector("form");
form.producto.value = "Té";
form.cantidad.value = "5";

form.reset();
console.log(form.producto.value === "");
console.log(form.cantidad.value);
```
> true
> 1

? El envío falla por falta de conexión. ¿Llamas a `reset`?
+ No: se perdería lo que la persona escribió
- Sí, para que empiece de nuevo | Tendría que escribir todo otra vez.
- Da igual | Para quien llenó diez campos, no.
= Vacía solo cuando ya está guardado.

## Error típico: enviar dos veces
Si guardar tarda, alguien impaciente toca otra vez y el pedido sale repetido.

Desactiva el botón al empezar y vuelve a activarlo en `finally`, para que también vuelva si algo falla.

```html
<form><button>Pagar</button></form>
```
```js
const form = document.querySelector("form");
const boton = document.querySelector("button");
const guardar = () => new Promise(
  r => setTimeout(r, 20)
);

form.addEventListener("submit", async e => {
  e.preventDefault();
  boton.disabled = true;
  try {
    console.log("pago");
    await guardar();
  } finally {
    boton.disabled = false;
  }
});

boton.click();
boton.click();
console.log(boton.disabled);
```
> pago
> true

?? ¿Qué pasaría si `boton.disabled = true` estuviera después del `await`?
+ Saldrían dos pagos
- Saldría uno, un poco más tarde | El segundo toque llega mientras el primero todavía espera.
- El botón no se activaría nunca más | `finally` lo activa igual.
= Durante el `await` la página sigue viva. Bloquea antes de esperar.
