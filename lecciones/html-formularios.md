## Un campo y su etiqueta
Cada campo necesita un `label` que diga qué es. Si el `for` del `label` coincide con el `id` del campo, tocar el texto lleva al campo: más fácil en el celular, e imprescindible con un lector de pantalla.

También puedes poner el campo dentro del `label`.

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
`type` cambia el teclado del celular y la validación: `email` muestra la arroba, `number` los números y `date` abre un calendario.

`autocomplete` permite que el teléfono rellene lo que ya sabe.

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
Para pocas opciones, usa `radio`: se ven todas. Los que comparten el mismo `name` forman un grupo y solo se elige uno. `fieldset` y `legend` le ponen título al grupo.

Para muchas, un `select`. Lo que se envía es el `value`, no el texto que se ve.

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
Un `button` dentro de un formulario lo envía, aunque no lo digas. Si es para otra cosa, escribe `type="button"`.

Aprovecha la validación del navegador: `required`, `minlength` o `type="email"` ya muestran su mensaje. Pero no sustituye a la del servidor, porque cualquiera puede saltársela.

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
