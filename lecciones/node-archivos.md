## Escribir y leer
En Node.js, `writeFile` crea o reemplaza un archivo, mientras `readFile` lo lee. El uso de `await` garantiza que la operación termine antes de continuar. En un archivo `.mjs` puedes usar `await` directamente sin envolverlo en una función `async`.

El ejemplo escribe "Comprar pan" y luego reemplaza con "Comprar café". Al leer el archivo con `utf8`, el contenido final es "Comprar café" y se muestra en la consola.

Un error común es olvidar `utf8`; sin él, `readFile` devuelve un buffer, lo que puede confundir al comparar con cadenas.

```node
import { readFile, writeFile } from "node:fs/promises";

await writeFile("nota.txt", "Comprar pan");
await writeFile("nota.txt", "Comprar café");

const texto = await readFile("nota.txt", "utf8");
console.log(texto);
```
> Comprar café

? El archivo ya tenía 100 líneas y haces `writeFile("lista.txt", "una más")`. ¿Qué queda?
+ Solo `una más`
- Las 100 líneas y una más | Para eso está `appendFile`.
- Un error, porque ya existe | Lo reemplaza sin preguntar. Con `{ flag: "wx" }` sí falla.
= `writeFile` siempre empieza de cero. Es el modo más fácil de perder datos.

## Cuando el archivo no está
Cuando intentas leer un archivo inexistente, Node lanza un error con `code` igual a `ENOENT`. Capturarlo permite devolver un valor por defecto y evitar que la aplicación se detenga. El resto de errores se vuelven a lanzar para que el llamador los maneje.

El código muestra una función `leer` que devuelve una cadena vacía si el archivo no existe y re-lanza cualquier otro error. Se prueba con un archivo inexistente y se confirma que la función devuelve una cadena vacía.

Los principiantes suelen capturar todos los errores y devolver `undefined`, perdiendo información importante. Es mejor filtrar solo el caso específico que conoces.

```node
import { readFile } from "node:fs/promises";

async function leer(ruta) {
  try {
    return await readFile(ruta, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw error;
  }
}

console.log(await leer("nada.txt") === "");
```
> true

?? ¿Para qué está `throw error` al final?
+ Para no esconder otros problemas, como no tener permiso
- Para que se vuelva a intentar | Lanzar no repite nada: avisa a quien llamó.
- Es obligatorio en un `catch` | No lo es, y por eso es fácil olvidarlo.
= Si todos los errores dieran un texto vacío, una falla del disco parecería un archivo vacío.

## Agregar sin borrar
`appendFile` escribe al final del archivo y lo crea si no existe. Es ideal para registros donde no quieres borrar el historial. Un formato cómodo es guardar un JSON por línea, así si una línea se daña, las demás se salvan.

El ejemplo define `anotar` para agregar objetos JSON seguidos de un salto de línea. Luego lee el archivo, divide por líneas y parsea cada una para obtener un array de objetos. Se verifica la longitud y el valor de `km` del segundo día.

Evita usar `writeFile` para agregar datos, ya que sobrescribiría todo el contenido anterior. `appendFile` es la herramienta correcta para acumular registros.

```node
import { appendFile, readFile } from "node:fs/promises";

const anotar = dato =>
  appendFile("diario.txt", JSON.stringify(dato) + "\n");

await anotar({ dia: 1, km: 3 });
await anotar({ dia: 2, km: 5 });

const texto = await readFile("diario.txt", "utf8");
const dias = texto.trim().split("\n").map(l => JSON.parse(l));
console.log(dias.length);
console.log(dias[1].km);
```
> 2
> 5

?? ¿Para qué está el `trim()`?
+ El texto termina en un salto, y sin él habría una línea vacía al final
- Para quitar los espacios de cada línea | Solo limpia el principio y el final del texto entero.
- Porque `split` lo necesita | `split` funciona igual, pero daría un elemento vacío de más.
= Con esa línea vacía, `JSON.parse("")` lanzaría un error.

## Cambiar un archivo JSON
Un archivo no se modifica por partes. El proceso estándar es leerlo entero, modificar el objeto en memoria y luego escribirlo completo de nuevo. Esto asegura que el archivo siempre esté en un estado coherente.

El código crea `ajustes.json`, lo lee y lo convierte a objeto con `JSON.parse`. Cambia la propiedad `tema` a "oscuro" y lo guarda con `JSON.stringify` usando sangría de 2 espacios para que sea legible.

No intentes editar el archivo directamente con reemplazos de texto si es JSON. Siempre parsea, modifica y serializa para evitar errores de sintaxis.

```node
import { readFile, writeFile } from "node:fs/promises";

const RUTA = "ajustes.json";
await writeFile(RUTA, '{"tema":"claro"}');

const ajustes = JSON.parse(await readFile(RUTA, "utf8"));
ajustes.tema = "oscuro";
await writeFile(RUTA, JSON.stringify(ajustes, null, 2));

console.log(await readFile(RUTA, "utf8"));
```
> {
>   "tema": "oscuro"
> }

? Dos partes del programa hacen esos tres pasos a la vez. ¿Qué puede pasar?
+ Se pierde uno de los cambios
- Node las pone en fila solo | Mientras una espera el disco, la otra corre.
- El archivo queda con los dos cambios | Cada una escribe entero lo que había leído antes.
= Las dos leen lo mismo, y la última en escribir borra lo de la otra. Hazlo de a una.

## Error típico: olvidar "utf8" o await
Si omites `"utf8"` en `readFile`, recibes un buffer de bytes en lugar de una cadena. Comparar un buffer con un texto siempre dará falso. Además, sin `await` obtienes una promesa, no el contenido real del archivo.

El ejemplo muestra que `bytes` no es igual a "año", pero `texto` sí lo es. También se imprime una promesa sin resolver, lo que demuestra que el contenido no está disponible hasta usar `await`.

Recuerda siempre especificar la codificación `"utf8"` si esperas texto y usar `await` para obtener el resultado final. Olvidar cualquiera de los dos es el error más común al empezar.

```node
import { readFile, writeFile } from "node:fs/promises";
await writeFile("a.txt", "año");

const bytes = await readFile("a.txt");
const texto = await readFile("a.txt", "utf8");
console.log(bytes === "año", texto === "año");
console.log(bytes.length, texto.length);

const promesa = readFile("a.txt", "utf8");
console.log("Dice: " + promesa);
```
> false true
> 4 3
> Dice: [object Promise]

?? ¿Por qué hay 4 bytes y 3 letras?
+ La «ñ» ocupa dos bytes en UTF-8
- Se guarda un salto de línea al final | `writeFile` escribe exactamente lo que le das.
- El primer byte es el tamaño | El tamaño lo sabe el disco, no está en el contenido.
= En UTF-8 las letras sin tilde ocupan un byte; las demás, dos o más.
