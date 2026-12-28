## Recordar al recargar
Las variables se pierden al cerrar la página. `localStorage` guarda textos en el navegador y siguen ahí mañana.

Guardas con `setItem`, lees con `getItem` y borras con `removeItem`. Si la clave no existe, `getItem` da `null`. Aquí usas uno de práctica, que se vacía cada vez que ejecutas.

```html
<p>Hola, <b id="nombre"></b></p>
```
```js
console.log(localStorage.getItem("nombre"));

localStorage.setItem("nombre", "Ana");

const guardado = localStorage.getItem("nombre");
document.querySelector("#nombre")
  .textContent = guardado;
console.log(guardado);
```
> null
> Ana

? ¿Qué imprime?
```html
<p></p>
```
```js
localStorage.setItem("puntos", 5);
const puntos = localStorage.getItem("puntos");
console.log(puntos + 1);
```
+ `51`
- `6` | Guardaste un número, pero solo se guardan textos: vuelve como "5".
- `NaN` | El signo + con un texto junta, no calcula.
= Convierte al leer: `Number(localStorage.getItem("puntos"))`.

## Guardar objetos y listas
Un objeto guardado tal cual se convierte en `"[object Object]"` y lo pierdes. Pásalo a JSON al guardar y recupéralo al leer.

Lo más cómodo son dos funciones, `leer` y `guardar`, y que nadie más toque `localStorage`.

```html
<p></p>
```
```js
const leer = () => JSON.parse(
  localStorage.getItem("tareas") ?? "[]"
);
const guardar = tareas => localStorage.setItem(
  "tareas", JSON.stringify(tareas)
);

guardar([...leer(), "Comprar pan"]);
guardar([...leer(), "Leer"]);
console.log(leer());
```
> ["Comprar pan", "Leer"]

?? ¿Para qué está `?? "[]"`?
+ Para empezar con una lista vacía la primera vez
- Para borrar lo que hubiera | `??` solo actúa cuando no hay nada guardado.
- Porque `JSON.parse` no acepta arrays | Sí los acepta. Lo que falta la primera vez es el texto.
= Sin eso, la primera vez `leer()` daría `null`, y `...null` es un error.

## Leer con desconfianza
Lo guardado puede ser de una versión vieja de tu app, estar incompleto o dañado. Si no lo prevés, la página se rompe en cada visita, porque el dato malo sigue ahí.

Lee dentro de un `try` y completa con los valores por defecto.

```html
<p></p>
```
```js
const BASE = { tema: "claro", letra: 16 };

function leerAjustes() {
  try {
    const t = localStorage.getItem("ajustes");
    return { ...BASE, ...JSON.parse(t) };
  } catch {
    return BASE;
  }
}

console.log(leerAjustes());
localStorage.setItem("ajustes", '{"letra":20}');
console.log(leerAjustes());
localStorage.setItem("ajustes", "{roto");
console.log(leerAjustes());
```
> { tema: "claro", letra: 16 }
> { tema: "claro", letra: 20 }
> { tema: "claro", letra: 16 }

?? La primera vez, `t` es `null`. ¿Por qué no falla?
+ `JSON.parse(null)` da `null`, y `...null` en un objeto no agrega nada
- Porque lo atrapa el `catch` | No llega a haber un error: el resultado ya es correcto.
- Porque `getItem` devuelve `"{}"` | Devuelve `null` si no hay nada.
= En un objeto, `...null` se ignora. En un array, en cambio, es un error.

## Qué guardar y qué no
`localStorage` dura hasta que alguien lo borre. `sessionStorage` funciona igual, pero se vacía al cerrar la pestaña.

Los dos aceptan unos 5 MB de texto, solo en ese navegador, y cualquier código de la página los puede leer. Nunca guardes contraseñas ni datos de tarjetas.

```html
<p></p>
```
```js
localStorage.setItem("tema", "oscuro");
sessionStorage.setItem("paso", "2");

console.log(localStorage.getItem("paso"));
console.log(sessionStorage.getItem("paso"));
```
> null
> 2

? Quieres que tu progreso aparezca también en otro teléfono. ¿Sirve `localStorage`?
+ No: hace falta guardarlo en un servidor
- Sí, si usas la misma cuenta | `localStorage` no sabe nada de cuentas: vive en un solo navegador.
- Sí, con `sessionStorage` | Dura todavía menos, y tampoco sale del navegador.
= Es lo que hace esta app: guarda en el teléfono y, si inicias sesión, copia a la nube.

## Error típico: "false" es verdadero
Guardas `false` y vuelve el texto `"false"`. Como no está vacío, un `if` lo toma por verdadero.

Compara con el texto exacto, o usa JSON también para los booleanos.

```html
<p></p>
```
```js
localStorage.setItem("sonido", false);
const s = localStorage.getItem("sonido");

console.log(typeof s);
console.log(s ? "suena" : "silencio");
console.log(s === "true");
console.log(JSON.parse(s) ? "suena" : "silencio");
```
> string
> suena
> false
> silencio

? Cambias una lista con `lista.push("pan")` y al recargar no está. ¿Qué faltó?
+ Volver a guardarla con `setItem`
- Usar `sessionStorage` | Tendría el mismo problema: lo guardado es una copia.
- Recargar dos veces | Lo que nunca se guardó no va a aparecer.
= Lo guardado es un texto aparte, no tu lista. Guarda después de cada cambio.
