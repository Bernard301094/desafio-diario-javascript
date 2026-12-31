## Las partes de una dirección
`new URL` actúa como un desarmador de direcciones: separa dominio, ruta, query y ancla sin que tengas que cortar la cadena a mano, evitando errores con caracteres especiales. Es como separar las piezas de un rompecabezas para ver cada una claramente.

En el ejemplo se crea `const u = new URL("https://tienda.com/ropa?talla=M&pag=2#fotos")`. Luego `u.hostname` devuelve `tienda.com`, `u.pathname` devuelve `/ropa`, `u.search` devuelve `?talla=M&pag=2` y `u.hash` devuelve `#fotos`. Cada propiedad muestra una parte de la URL original.

Consejo: nunca uses `split` o `substring` para extraer partes de una URL; si lo haces, puedes olvidar codificar caracteres como `?` o `#`, lo que rompe la dirección.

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
`URLSearchParams` es como una tabla de contenido de la parte después del `?`. Cada clave tiene uno o varios valores y puedes consultarlos fácilmente. `get` devuelve el primer valor o `null`, `getAll` devuelve todos y `has` indica si la clave existe.

En el código se crea `const p = new URLSearchParams("?pag=2&color=azul&color=rojo&oferta")`. `p.get("pag")` muestra `2` y su tipo es `string`. `p.getAll("color")` devuelve `['azul','rojo']`. `p.has("oferta")` es `true` y `p.get("oferta")` es una cadena vacía, mientras que `p.get("talla")` devuelve `null`.

Error frecuente: asumir que los valores son números; siempre conviértelos con `Number` o `parseInt` antes de usarlos en cálculos.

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
Cuando concatenas manualmente una URL, cualquier espacio o `&` dentro de un dato rompe la cadena. `URLSearchParams` escapa esos símbolos automáticamente, como si pusieras comillas alrededor de cada pieza.

Primero se muestra una concatenación insegura: `"/buscar?q=" + buscar + "&pag=1"` donde `buscar` contiene `pan & queso`. Luego se usa `new URLSearchParams({q: buscar, pag: 1})` que genera `q=pan%20%26%20queso&pag=1`. Al imprimir `"/buscar?" + p` obtenemos una URL válida.

Tip: siempre crea la query con `URLSearchParams` en vez de armarla a mano; así evitas errores de codificación y problemas de seguridad.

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
`history.pushState` permite añadir una nueva entrada al historial del navegador sin recargar la página, como si cambiaras de página pero quedaras en la misma aplicación. `replaceState` sustituye la entrada actual, evitando que el botón Atrás cree un paso extra.

El ejemplo solo muestra `<p id="donde"></p>` porque el código real estaría en JavaScript: `history.pushState({id:1}, "", "/nuevo")` cambiaría la barra a `/nuevo` y añadiría un registro en el historial. Con `replaceState` usarías el mismo método pero sin crear nuevo registro.

Cuidado: no abuses de `pushState` en bucles; cada llamada crea una entrada y el usuario tendría que pulsar Atrás muchas veces para volver al inicio.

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
Al pulsar el botón Atrás, el navegador modifica la URL y dispara el evento `popstate`. Tu aplicación debe escuchar ese evento y volver a dibujar la vista correspondiente según `location.pathname` o `location.search`.

En el fragmento HTML se muestra una barra de navegación y un `<h1>` vacío. La lógica típica sería: `window.addEventListener('popstate', dibujar);` y `dibujar()` leería `location` y actualizaría el `<h1>` con el título de la página actual.

Error típico: olvidar llamar a `dibujar` al cargar la página; sin esa llamada inicial la vista no se sincroniza con la URL actual.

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
La barra del navegador es totalmente manipulable por el usuario; no confíes ciegamente en los valores que recibes. Valida siempre los parámetros contra una lista blanca y muestra los resultados como texto, nunca como HTML sin escapar.

En el ejemplo `ORDENES` define los valores permitidos. La función `leer` convierte `pag` a número y verifica que sea entero positivo; si no, usa `1`. Para `orden` comprueba que esté en `ORDENES`, de lo contrario usa el primero. Así se evita que `?orden=robar` cause comportamiento inesperado.

Tip práctico: usa siempre `textContent` para insertar datos del usuario en el DOM; así evitas vulnerabilidades XSS incluso si la validación falla.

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
