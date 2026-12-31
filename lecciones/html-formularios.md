## Un campo y su etiqueta
El `label` es el nombre que le das al campo. Cuando su atributo `for` coincide con el `id` del input, tocar el texto lleva directamente al campo, útil en móviles y lectores de pantalla. También puedes colocar el input dentro del `label` para lograr el mismo efecto.

En el ejemplo el `label for="nombre"` enlaza con `input id="nombre"`. Al pulsar “Nombre” el cursor se posiciona en el campo. El segundo `label` sin `for` envuelve al input, logrando la misma interacción.

Evita dejar el `for` sin `id` o con un id que no exista; el enlace no funcionará y la accesibilidad se verá afectada.

```html
<form>
  <label for="nombre">Nombre</label>
  <input id="nombre" name="nombre">

  <label>
    Ciudad
    <input name="ciudad">
  </label>
</form>
```
@ = document.querySelector("label").control.id | nombre

? ¿Por qué no basta con el `placeholder`?
+ Desaparece al escribir, y entonces nadie recuerda qué se pedía
- Porque no se ve en el celular | Se ve igual, hasta que escribes.
- Porque solo funciona en inglés | Puedes escribir lo que quieras.
= El `placeholder` es para un ejemplo. El nombre del campo va en el `label`.

## El tipo adecuado
El atributo `type` cambia el teclado que aparece en el móvil y activa validaciones automáticas. Por ejemplo, `email` muestra la arroba y verifica el formato, `number` solo permite cifras y `date` abre un calendario. `autocomplete` ayuda al dispositivo a rellenar datos previamente guardados.

En el código se usan `input id="correo" type="email" autocomplete="email"` y `input id="dia" type="date"`. El checkbox sin tipo explícito se interpreta como `checkbox`.

No olvides usar `required` cuando un campo es obligatorio; sin él el navegador no impedirá el envío vacío.

```html
<form>
  <label for="correo">Correo</label>
  <input id="correo" type="email" autocomplete="email">

  <label for="dia">Día</label>
  <input id="dia" type="date">

  <label>
    <input type="checkbox"> Acepto las condiciones
  </label>
</form>
```
@ = attr("#correo", "type") | email

? ¿Qué `type` usarías para un número de teléfono?
+ `tel`
- `number` | Un teléfono no se suma: puede empezar por 0 o llevar un +.
- `text` | Funciona, pero abre el teclado de letras.
= `tel` abre el teclado numérico y acepta cualquier símbolo.

## Elegir entre opciones
Para opciones limitadas, `radio` muestra todas las alternativas y el atributo `name` agrupa los botones para que solo uno se seleccione. `fieldset` y `legend` añaden un título al grupo. Cuando hay muchas opciones, `select` muestra un menú desplegable y el valor enviado es el atributo `value` del `option` seleccionado.

El ejemplo crea un `fieldset` con `legend Título` y dos radios nombrados `talla`. Luego un `select` con dos países, cada uno con su propio `value`. Al enviar, se transmiten los valores `s`, `g`, `pe` o `mx`.

Cuidado con dejar el mismo `name` en radios que no deben compartirlo; eso romperá la lógica de selección única.

```html
<form>
  <fieldset>
    <legend>Tamaño</legend>
    <label><input type="radio" name="talla" value="s"> Chico</label>
    <label><input type="radio" name="talla" value="g"> Grande</label>
  </fieldset>
  <label for="pais">País</label>
  <select id="pais" name="pais">
    <option value="pe">Perú</option>
    <option value="mx">México</option>
  </select>
</form>
```
@ = document.querySelectorAll("[name=talla]").length + value("País") | 2pe

? Puedes marcar los dos `radio` a la vez. ¿Qué falta?
+ Que tengan el mismo `name`
- Que tengan el mismo `value` | Con el mismo valor no sabrías cuál eligió.
- Un `fieldset` | Le pone título al grupo, pero no lo forma.
= El `name` es lo que los une.

## Error típico: el botón que recarga
Un `button` dentro de un formulario envía automáticamente los datos, a menos que declares `type="button"`. Si quieres un botón que haga otra cosa, pon ese atributo. Aprovecha la validación nativa usando `required`, `minlength` o tipos específicos, pero recuerda que el servidor también debe validar.

En el ejemplo el primer botón tiene `type="button"` para mostrar la contraseña, mientras que el segundo sin tipo se interpreta como `submit` y envía el formulario. El input de contraseña tiene `required minlength="8"` para asegurar una longitud mínima.

No confíes solo en la validación del navegador; un usuario puede desactivarla o enviar datos maliciosos. Siempre valida también en el servidor.

```html
<form>
  <label for="clave">Contraseña</label>
  <input id="clave" type="password" required minlength="8">
  <button type="button">Mostrar</button>
  <button>Entrar</button>
</form>
```
@ = document.querySelector("form").checkValidity() | false
@ = texts("button[type=button]").join() | Mostrar

? ¿Qué hace `required`?
+ Impide enviar el formulario si el campo está vacío
- Pone un asterisco junto al nombre | No cambia el aspecto. Si quieres marcarlo, escríbelo en el `label`.
- Revisa que el dato sea correcto | Solo que haya algo escrito.
= El navegador muestra el aviso y lleva el foco al campo que falta.
