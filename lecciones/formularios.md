## Todos los datos de una vez
FormData actúa como una caja que recoge automáticamente cada pieza del formulario usando su `name`, igual que una lista de compras donde cada ítem tiene su etiqueta. Así no necesitas leer campo por campo, lo que simplifica el código y reduce errores. En el ejemplo, los inputs con `name="nombre"` y `name="edad"` se incluyen, mientras que el que carece de `name` queda fuera porque la caja no sabe cómo identificarlo. Recuerda siempre asignar `name` a los campos que quieras procesar.

Un detalle importante: si un campo no tiene `name`, FormData lo ignora totalmente, por lo que nunca llegará a tu objeto. Asegúrate de que cada input que necesites esté etiquetado correctamente para que `Object.fromEntries(new FormData(form))` lo convierta en `{nombre:"Ana", edad:"30"}`.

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
Las casillas (`checkbox`) se comportan como interruptores: su propiedad `checked` indica si están activas (true) o no (false). En FormData solo aparecen cuando están marcadas, con el valor por defecto `"on"`. Los radios comparten el mismo `name`, y solo el seleccionado aporta su `value`. En el código, `envio` aparece porque está checked, mientras que `regalo` no, y el grupo `talla` entrega `L` como valor elegido.

Un error frecuente es olvidar el atributo `name` en los checkboxes o radios; sin él, FormData no los incluirá y perderás información. Además, no confundir `value` de un checkbox sin `checked` (no se envía) con su estado interno.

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
El navegador puede validar campos antes de que el script actúe, usando atributos como `required`, `type="email"` o `min`. Cuando el usuario intenta enviar, el navegador bloquea el envío si alguna regla falla. Desde JavaScript, `checkValidity()` devuelve `true` o `false` y la propiedad `validity` indica el motivo del fallo. En el ejemplo, el input con `id="correo"` no permitirá el envío si no contiene un email válido.

No dependas solo del mensaje visual del navegador; siempre verifica con `checkValidity()` antes de procesar los datos. Un error típico es asumir que el atributo `required` basta, pero usuarios con scripts o navegadores antiguos pueden omitir la validación.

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
Mostrar el mensaje de error justo al lado del campo ayuda al usuario a identificar rápidamente el problema. Usa `aria-invalid="true"` para que los lectores de pantalla lo anuncien y coloca el foco en el primer campo erróneo con `focus()`. El atributo `novalidate` desactiva la validación automática del navegador, dándote control total para mostrar tus propios mensajes. En el fragmento, el `<p id="error" role="alert"></p>` sirve para anunciar el mensaje de forma accesible.

Un error común es olvidar actualizar `aria-invalid` o no mover el foco, lo que deja al usuario sin saber dónde está el error. Asegúrate de limpiar mensajes anteriores antes de insertar uno nuevo para evitar confusión.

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
`form.reset()` devuelve cada campo a su estado inicial, es decir, a los valores que tenían en el HTML al cargar la página. Si un input tenía `value="1"`, volverá a ese valor, no a vacío. Por eso es útil después de haber guardado los datos con éxito, para dejar el formulario listo para una nueva entrada.

No uses `reset()` antes de leer los datos; hacerlo borraría la información que acabas de capturar. También, si necesitas limpiar todo a vacío, tendrás que asignar `value=""` manualmente a cada campo.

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
Cuando la operación de guardado tarda, el usuario puede pulsar el botón varias veces y generar envíos duplicados. La solución es desactivar el botón al iniciar el proceso (`button.disabled = true`) y volver a habilitarlo en el bloque `finally`, garantizando que se reactive tanto si todo sale bien como si ocurre un error. En el ejemplo, el botón "Pagar" se desactiva mientras se procesa el pago.

Un error típico es olvidar volver a activar el botón en caso de excepción, dejando la interfaz bloqueada. Usa siempre `try...catch...finally` para asegurarte de que el botón recupere su estado.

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
