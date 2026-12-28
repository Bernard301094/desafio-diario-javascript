## Escribir y leer
`node:fs/promises` trabaja con archivos. `writeFile` crea el archivo o reemplaza todo su contenido; `readFile` lo lee.

Todo tarda, así que todo lleva `await`. En un archivo `.mjs` puedes usarlo sin una función `async`.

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
Leer un archivo que no existe lanza un error. Su `code` dice qué pasó: `ENOENT` es «no existe esa ruta».

Atrapa solo el caso que sabes resolver y vuelve a lanzar los demás.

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
`appendFile` escribe al final, y crea el archivo si no existe. Es lo que se usa para un registro.

Un formato cómodo es un JSON por línea: agregas sin leer lo anterior, y si una línea se daña, las demás se salvan.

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
Un archivo no se cambia por partes. Son tres pasos: leerlo entero, cambiar el objeto y escribirlo entero.

El tercer parámetro de `JSON.stringify` lo deja con sangría, cómodo para leer.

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
Sin `"utf8"` recibes los bytes, no un texto. Compararlos con un texto da siempre falso.

Y sin `await` recibes una promesa: el archivo todavía no se leyó.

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
