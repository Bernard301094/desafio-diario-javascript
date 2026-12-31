## Recordar al recargar
En la web, las variables desaparecen cuando recargas la página. Por eso usamos `localStorage` para guardar textos que siguen ahí cuando vuelvas. Guardas con `setItem`, lees con `getItem` y eliminas con `removeItem`. Si la clave no existe, `getItem` devuelve `null` y eso evita errores. En el ejemplo se muestra cómo usar una clave práctica que se limpia cada vez que ejecutas el código.

En el código se crea un párrafo con un elemento `<b id="nombre"></b>` y se muestra cómo asignar y leer su valor desde `localStorage`. Al recargar la página, el valor persiste gracias a `localStorage`.

Recuerda limpiar las claves de prueba antes de usar el código en producción, de lo contrario podrías sobreescribir datos importantes.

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
Cuando guardes un objeto, no lo hagas tal cual porque se convierte en "[object Object]". Convierte el objeto a JSON con `JSON.stringify` antes de guardarlo y luego usa `JSON.parse` al leerlo. En el ejemplo se crean dos funciones, `leer` y `guardar`, que encapsulan el acceso a `localStorage` y simplifican el manejo de datos.

El código muestra cómo crear una función `guardar` que recibe una clave y un objeto, lo convierte a JSON y lo almacena con `setItem`. La función `leer` recupera el string con `getItem` y lo parsea de nuevo a objeto. Así puedes trabajar con objetos sin perder datos.

Evita usar `JSON.stringify` en valores primitivos como números o booleanos si no los necesitas en formato JSON; eso simplifica la lectura y evita conversiones innecesarias.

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
Los datos guardados pueden ser antiguos o corruptos, lo que rompería tu aplicación. Por eso se recomienda leer dentro de un `try` y usar valores por defecto si algo falla. En el ejemplo se muestra cómo envolver la lectura en un bloque `try/catch` y devolver un objeto vacío si ocurre un error.

El código muestra un `try` que intenta leer y parsear el dato. Si la operación falla, el `catch` devuelve un objeto con valores por defecto, garantizando que la aplicación siga funcionando. Esta práctica evita que un dato dañado detenga la página.

No confíes en que el dato siempre esté presente; siempre valida su existencia antes de usarlo. También verifica la estructura del objeto para evitar errores de propiedad inexistente.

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
`localStorage` y `sessionStorage` tienen un límite de alrededor de 5 MB por dominio y son accesibles a cualquier script de la página. No guardes contraseñas, tarjetas o información sensible. `sessionStorage` se borra al cerrar la pestaña, mientras que `localStorage` permanece hasta que alguien lo elimine.

El código explica la diferencia de duración entre ambos tipos de almacenamiento y su capacidad. Se enfatiza que ambos son vulnerables a cualquier script del mismo origen, por lo que la seguridad depende de la aplicación.

Asegúrate de que los datos que guardas no contengan información personal sensible. Si necesitas almacenar credenciales, utiliza mecanismos seguros del servidor.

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
Al guardar un booleano, se convierte a la cadena "false" o "true". Un `if` que evalúe la cadena no es igual a `false` porque la cadena no está vacía, por lo que se considera verdadera. En el ejemplo se muestra cómo comparar con la cadena exacta o usar JSON para booleanos.

El código muestra un caso donde se guarda `false`, se recupera como "false" y un `if` lo interpreta como verdadero. Se propone comparar con la cadena "false" o usar `JSON.parse` para convertirlo de nuevo a booleano.

Evita usar `if (valor)` directamente cuando el valor proviene de `localStorage`; siempre verifica su tipo o usa `JSON.parse` para obtener el tipo correcto.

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
