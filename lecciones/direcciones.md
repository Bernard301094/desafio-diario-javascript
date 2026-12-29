## Las partes de una dirección
`new URL` separa una dirección en sus partes. Es más seguro que cortar el texto a mano: entiende los símbolos raros y avisa si está mal escrita.

```js
const u = new URL(
  "https://tienda.com/ropa?talla=M&pag=2#fotos"
);

console.log(u.hostname);
console.log(u.pathname);
console.log(u.search);
console.log(u.hash);
```
> tienda.com
> /ropa
> ?talla=M&pag=2
> #fotos

? ¿Qué parte de la dirección no le llega nunca al servidor?
+ Lo que va después de `#`
- Lo que va después de `?` | Eso sí viaja: el servidor lo usa para filtrar.
- El nombre del sitio | Es lo primero que se necesita para encontrarlo.
= El fragmento es para el navegador: dice a qué parte de la página ir.

## Leer los parámetros
`URLSearchParams` lee lo que va después de `?`. `get` da el primero o `null`, `getAll` da todos los que se llaman igual y `has` dice si está.

Todo llega como texto, aunque parezca un número.

```js
const p = new URLSearchParams(
  "?pag=2&color=azul&color=rojo&oferta"
);

console.log(p.get("pag"), typeof p.get("pag"));
console.log(p.getAll("color"));
console.log(p.has("oferta"), p.get("oferta") === "");
console.log(p.get("talla"));
```
> 2 string
> ["azul", "rojo"]
> true true
> null

? ¿Qué imprime?
```js
const p = new URLSearchParams("?pag=2");
console.log(p.get("pag") + 1);
```
+ `21`
- `3` | `get` devuelve el texto "2", y + con un texto junta.
- `NaN` | Con + no hay cuenta que falle: se pegan.
= Usa `Number(p.get("pag") ?? 1)`: convierte y, además, pone la página 1 si no viene.

## Armar una dirección
Si escribes la dirección pegando textos, un espacio o un `&` dentro de un dato la rompe. `URLSearchParams` convierte los símbolos por ti.

```js
const buscar = "pan & queso";

console.log("/buscar?q=" + buscar + "&pag=1");

const p = new URLSearchParams({
  q: buscar, pag: 1
});
console.log("/buscar?" + p);
```
> /buscar?q=pan & queso&pag=1
> /buscar?q=pan+%26+queso&pag=1

?? Con la primera dirección, ¿qué busca el servidor?
+ Solo «pan»: el `&` cortó el dato
- «pan & queso» | Para el servidor, `&` separa parámetros: ahí empieza otro.
- Nada, da un error | No avisa: simplemente entiende otra cosa.
= Para un solo dato suelto también está `encodeURIComponent`.

## Cambiar la dirección sin recargar
`history.pushState` pone otra dirección en la barra y la agrega al historial, sin pedirle nada al servidor. Así una app de una sola página tiene enlaces que se pueden compartir.

`replaceState` hace lo mismo, pero sin crear un paso nuevo para el botón Atrás.

```html
<p id="donde"></p>
```
```js
const donde = document.querySelector("#donde");

history.pushState(null, "", "/productos?pag=2");
donde.textContent = location.pathname;

console.log(location.pathname, location.search);
console.log(history.length);
```
> /productos ?pag=2
> 2

? Un buscador cambia la dirección con cada letra. ¿Qué usas?
+ `replaceState`, para no llenar el historial
- `pushState` | Habría que tocar Atrás una vez por letra para salir.
- `location.href = …` | Recargaría la página con cada letra.
= `pushState` es para un lugar nuevo; `replaceState`, para un detalle del mismo lugar.

## El botón Atrás
Al tocar Atrás en una app de una página, el navegador cambia la dirección y avisa con `popstate`. Dibujar es tu trabajo.

Lo más simple: una función `dibujar` que mira `location` y muestra lo que corresponde. La usas al empezar, al navegar y en `popstate`.

```html
<nav>
  <a href="/">Inicio</a> <a href="/ayuda">Ayuda</a>
</nav>
<h1></h1>
```
```js
const PAGINAS = { "/": "Inicio", "/ayuda": "Ayuda" };
const titulo = document.querySelector("h1");
const nav = document.querySelector("nav");

function dibujar() {
  titulo.textContent =
    PAGINAS[location.pathname] ?? "No existe";
}

nav.addEventListener("click", e => {
  const enlace = e.target.closest("a");
  if (!enlace) return;
  e.preventDefault();
  const destino = enlace.getAttribute("href");
  history.pushState(null, "", destino);
  dibujar();
});
window.addEventListener("popstate", dibujar);
dibujar();
console.log(titulo.textContent);
```
> Inicio

?? ¿`pushState` dispara `popstate`?
+ No: por eso se llama a `dibujar` después
- Sí, y `dibujar` corre dos veces | Solo avisa cuando la persona va atrás o adelante.
- Solo la primera vez | No avisa nunca.
= Es la base de React Router y de los demás enrutadores.

## Error típico: confiar en la dirección
Cualquiera puede escribir lo que quiera en la barra. Un filtro que llega de ahí puede no existir, ser negativo o traer código.

Compruébalo contra lo que aceptas y muéstralo con `textContent`.

```js
const ORDENES = ["precio", "nombre"];

function leer(busqueda) {
  const p = new URLSearchParams(busqueda);
  const pag = Number(p.get("pag"));
  const orden = p.get("orden");
  return {
    pag: Number.isInteger(pag) && pag > 0 ? pag : 1,
    orden: ORDENES.includes(orden)
      ? orden : ORDENES[0]
  };
}

console.log(leer("?pag=-3&orden=robar"));
console.log(leer("?pag=4&orden=nombre"));
```
> { pag: 1, orden: "precio" }
> { pag: 4, orden: "nombre" }

? ¿Qué no deberías poner nunca en una dirección?
+ Una contraseña o un dato privado
- El número de página | Es para lo que sirve: así se puede compartir.
- El texto que se buscó | Es normal, siempre que no sea algo privado.
= Las direcciones quedan en el historial, en los registros del servidor y en las capturas de pantalla.
