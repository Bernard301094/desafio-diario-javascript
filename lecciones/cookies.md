## Un papelito que viaja
Una cookie es un texto corto que el navegador guarda y manda solo, con cada pedido, al sitio que la creó. Así un servidor sabe que el segundo pedido es de la misma persona que el primero.

En JavaScript está en `document.cookie`, que se comporta de forma rara: al asignar, agrega; no reemplaza las demás.

Cuando asignas una cookie, recuerda que se añade al final; para cambiarla debes escribirla de nuevo con el mismo nombre.

```html
<p>Preferencias</p>
```
```js
document.cookie = "tema=oscuro";
document.cookie = "idioma=es";
console.log(document.cookie);

document.cookie = "tema=claro";
console.log(document.cookie);
```
> tema=oscuro; idioma=es
> tema=claro; idioma=es

?? ¿Qué diferencia hay con `localStorage`?
+ Las cookies viajan al servidor en cada pedido; lo otro se queda en el navegador
- Las cookies aceptan objetos | También son solo textos.
- `localStorage` lo comparten todos los sitios | Cada sitio tiene el suyo, igual que las cookies.
= Por eso las cookies tienen que ser pocas y cortas: hacen más pesado cada pedido.

## Leer una sola
`document.cookie` da todas juntas, separadas por punto y coma. Para usar una hay que separarlas.

Los valores se guardan con `encodeURIComponent`, porque un punto y coma dentro del dato lo cortaría.

Evita usar caracteres especiales sin codificar, de lo contrario la cookie se fragmentará.

```js
function leerCookies(texto) {
  const pares = texto.split("; ")
    .filter(Boolean)
    .map(par => {
      const i = par.indexOf("=");
      return [
        par.slice(0, i),
        decodeURIComponent(par.slice(i + 1))
      ];
    });
  return Object.fromEntries(pares);
}

console.log(leerCookies("nombre=Ana%20P%C3%A9rez; n=3"));
console.log(leerCookies(""));
```
> { nombre: "Ana Pérez", n: "3" }
> {}

?? ¿Por qué se busca el primer `=` en lugar de usar `split("=")`?
+ El valor también puede llevar un `=`
- Porque es más rápido | La diferencia de tiempo no se nota.
- Porque `split` no acepta ese símbolo | Lo acepta sin problema.
= Con `split`, un valor como `abc==` llegaría cortado.

## Cuánto dura
Sin más datos, una cookie dura hasta cerrar el navegador. `max-age` dice cuántos segundos vive. Para borrarla no hay una función: se vuelve a crear con `max-age=0`.

El atributo `max-age` controla la vida útil; si lo omites, la cookie es de sesión y desaparece al cerrar la ventana.

Para eliminar una cookie, asigna el mismo nombre con `max-age=0` y el mismo dominio/puerto.

```html
<p>Aviso</p>
```
```js
const UN_ANO = 60 * 60 * 24 * 365;

document.cookie = "aviso=visto; max-age=" + UN_ANO;
console.log(document.cookie);

document.cookie = "aviso=; max-age=0";
console.log(document.cookie === "");
```
> aviso=visto
> true

? ¿Cómo guardas una cookie durante una semana?
+ `max-age=604800`
- `max-age=7` | Son segundos: duraría siete segundos.
- `max-age=604800000` | Eso serían milisegundos: duraría casi veinte años.
= 60 × 60 × 24 × 7 = 604 800. Escribir la multiplicación deja claro de dónde sale.

## La sesión
Al entrar con tu clave, el servidor crea un código largo al azar y te lo da en una cookie. En cada pedido lo mira y sabe quién eres. Cerrar la sesión es borrar ese código.

La cookie de sesión la crea el servidor, con tres protecciones.

No expongas la cookie de sesión a JavaScript; utiliza `HttpOnly` para evitar accesos por scripts.

```node fijo
res.setHeader("set-cookie",
  "sesion=" + codigo +
  "; HttpOnly" +     // JavaScript no la ve
  "; Secure" +       // solo por https
  "; SameSite=Lax" + // no viaja desde otro sitio
  "; Max-Age=2592000"
);
```

? Un comentario malicioso logra ejecutar código en tu página. ¿Qué evita que robe la sesión?
+ `HttpOnly`: `document.cookie` no la muestra
- `Secure` | Protege el viaje por la red, no la página.
- Guardarla en `localStorage` | Sería peor: cualquier código de la página lo puede leer.
= El navegador la manda igual en cada pedido; solo la esconde de JavaScript.

## Mucho para guardar: IndexedDB
`localStorage` acepta unos 5 MB de texto y detiene la página mientras escribe. Para miles de registros, archivos o fotos está IndexedDB: una base de datos dentro del navegador, que trabaja en segundo plano.

Su forma de escribirse es larga. Casi todos usan una librería pequeña, como `idb`.

Cuando trabajes con IndexedDB, abre la base de datos con `await openDB` y usa transacciones para leer y escribir.

```js fijo
import { openDB } from "idb";

const base = await openDB("notas", 1, {
  upgrade(base) {
    base.createObjectStore("notas", {
      keyPath: "id", autoIncrement: true
    });
  }
});

await base.add("notas", { texto: "Comprar pan" });
console.log(await base.getAll("notas"));
```

? Una app guarda 3000 fotos para verlas sin conexión. ¿Dónde?
+ En IndexedDB
- En cookies | Entran unos 4 KB, y viajarían en cada pedido.
- En `localStorage` | Solo textos y muy poco espacio.
= Regla rápida: cookie para la sesión, `localStorage` para preferencias, IndexedDB para los datos.

## Error típico: dejar datos a la vista
Una cookie que crea JavaScript la puede leer y cambiar cualquiera desde el navegador. Sirve para el idioma, no para decidir permisos.

La cookie de JavaScript es visible para cualquier script, por lo que no debe contener datos sensibles.

Para proteger la identidad, confía en la cookie de sesión creada por el servidor y valida el código en el lado del servidor.

```js
// Lo que llega en el pedido
const cookie = "rol=admin";

// Mal: le cree a la persona
const mal = cookie.includes("rol=admin");

// Bien: busca el código que creó el servidor
const sesiones = new Map([["k3f9", { rol: "lector" }]]);
const codigo = /sesion=(\w+)/.exec(cookie)?.[1];
const bien = sesiones.get(codigo)?.rol === "admin";

console.log(mal, bien);
```
> true false

?? ¿Qué debe viajar en la cookie?
+ Un código al azar, sin significado; los datos quedan en el servidor
- El rol, pero escrito en otro idioma | Se puede averiguar y cambiar igual.
- El correo y la clave | Nunca: quien vea la cookie tendría la clave.
= Lo que está del lado de la persona se puede cambiar. Lo importante se comprueba en el servidor.
