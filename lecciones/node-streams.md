## No todo entra en la memoria
En Node.js, `readFile` lee todo el archivo de una sola vez, lo que puede agotar la memoria con archivos grandes. Los streams entregan datos en trozos, permitiendo procesar cada fragmento y liberar memoria inmediatamente. En el ejemplo, `createReadStream` abre "letras.txt" con un `highWaterMark` de 4 KB; el bucle `for await` imprime cada parte, mostrando cómo se reciben fragmentos de 4 B.

El bucle `for await` itera sobre cada fragmento del flujo. Cada `parte` es una cadena de 4 B (por el `highWaterMark`). Al imprimirlas, ves cómo el contenido se divide en bloques pequeños, lo que evita cargar los 10 B completos en memoria.

Evita usar `readFile` para archivos muy grandes; prefiera streams. También recuerda que el `highWaterMark` controla el tamaño de cada bloque; un valor demasiado bajo genera muchas iteraciones, mientras que uno alto puede consumir más memoria de la necesaria.

```node
import { createReadStream } from "node:fs";
import { writeFile } from "node:fs/promises";

await writeFile("letras.txt", "abcdefghij");

const flujo = createReadStream("letras.txt", {
  encoding: "utf8", highWaterMark: 4
});
for await (const parte of flujo) {
  console.log(parte);
}
```
> abcd
> efgh
> ij

? Un archivo pesa 3 GB y tu programa lo lee con un stream. ¿Cuánta memoria usa?
+ Poca: solo la parte que está procesando
- 3 GB, pero más despacio | Eso pasa si guardas todas las partes en un array.
- La mitad del archivo | No depende del tamaño del archivo.
= Si vas juntando las partes en una variable, pierdes toda la ventaja.

## Los cortes caen en cualquier lado
Cuando un fragmento termina en medio de una línea, contar líneas por partes da resultados erróneos. `readline` reune los fragmentos incompletos y entrega líneas completas. En el ejemplo, se escribe "ok\nerror: red\nok\n" en "log.txt" y `createInterface` lee línea por línea, mostrando solo las que empiezan con "error".

El bucle `for await` recorre cada línea completa que `readline` entrega. Al usar `linea.startsWith("error")`, se filtran solo las líneas de error y se imprime su número. Al final, se muestra el total de líneas leídas, demostrando que el conteo es correcto.

Un error común es asumir que cada fragmento contiene una línea completa; `readline` soluciona eso. Si necesitas procesar líneas, usa siempre `createInterface` en lugar de iterar directamente sobre el flujo de bytes.

```node
import { createReadStream } from "node:fs";
import { writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";

await writeFile("log.txt", "ok\nerror: red\nok\n");

const lineas = createInterface({
  input: createReadStream("log.txt"),
  crlfDelay: Infinity
});
let n = 0;
for await (const linea of lineas) {
  n++;
  if (linea.startsWith("error")) {
    console.log(n, linea);
  }
}
console.log("total", n);
```
> 2 error: red
> total 3

?? El archivo termina con un salto de línea. ¿Por qué no hay una cuarta línea vacía?
+ `readline` entiende que ese salto cierra la última línea
- Porque las vacías se descartan | Una vacía en el medio sí aparece.
- Porque el archivo tiene tres saltos y cuenta saltos | Sin el salto del final también daría tres.
= Con `split("\n")` sí aparecería ese texto vacío al final.

## Escribir por partes
`createWriteStream` abre un archivo para escribir en partes. Cada llamada a `write` añade datos al flujo; `end()` indica que ya no habrá más datos y dispara el evento `finish` cuando todo se ha escrito en disco. En el ejemplo, se escribe la tabla de multiplicar de 7 y luego se lee el archivo para mostrar su contenido.

El bucle `for` escribe tres líneas en el flujo. Cuando se llama a `salida.end()`, se marca el final. La función `once` espera el evento `finish` antes de leer el archivo con `readFile`, garantizando que la escritura haya concluido.

Evita cerrar el flujo antes de que termine de escribir; usar `end()` es la forma correcta de indicar fin. También recuerda que `write` devuelve un booleano indicando si el buffer interno está lleno; si es `false`, debes esperar el evento `drain` antes de seguir escribiendo.

```node
import { createWriteStream } from "node:fs";
import { readFile } from "node:fs/promises";
import { once } from "node:events";

const salida = createWriteStream("tabla.txt");
for (let i = 1; i <= 3; i++) {
  salida.write(`7 x ${i} = ${7 * i}\n`);
}
salida.end();
await once(salida, "finish");

console.log((await readFile("tabla.txt", "utf8"))
  .trim());
```
> 7 x 1 = 7
> 7 x 2 = 14
> 7 x 3 = 21

? Lees el archivo justo después de `salida.end()`, sin esperar. ¿Qué puede pasar?
+ Que falte una parte, o que todavía no exista
- Nada: `end` espera a terminar | Solo avisa que no hay más; el disco sigue trabajando.
- Que se borre lo escrito | No se borra nada, solo no llegó todavía.
= Es el mismo cuidado que con cualquier promesa: esperar antes de usar el resultado.

## Unir los tramos
`pipeline` conecta un flujo de entrada, opcionalmente una transformación, y un flujo de salida, manejando errores y cierre automático. En el ejemplo, se lee "a.txt", se transforma cada fragmento a mayúsculas con un generador `mayusculas`, y se escribe en "b.txt". Al terminar, se lee el resultado.

El generador `mayusculas` recibe cada `parte` del flujo de lectura, la convierte a mayúsculas y la `yield` al siguiente paso. `pipeline` pasa los datos a través de esta transformación y los escribe en el flujo de salida. Si algo falla, la promesa se rechaza y todos los flujos se cierran.

Un error típico es no manejar el rechazo de la promesa de `pipeline`. Usa `try/catch` o `.catch` para capturar errores y evitar que el proceso quede colgado.

```node
import {
  createReadStream, createWriteStream
} from "node:fs";
import { readFile, writeFile }
  from "node:fs/promises";
import { pipeline } from "node:stream/promises";

await writeFile("a.txt", "hola mundo");

async function* mayusculas(partes) {
  for await (const parte of partes) {
    yield String(parte).toUpperCase();
  }
}

await pipeline(
  createReadStream("a.txt"),
  mayusculas,
  createWriteStream("b.txt")
);
console.log(await readFile("b.txt", "utf8"));
```
> HOLA MUNDO

?? ¿Qué ventaja tiene sobre leer todo, cambiarlo y escribirlo?
+ Sirve igual para un archivo que no entra en la memoria
- Es menos código para archivos pequeños | Para algo pequeño, `readFile` es más corto.
- El resultado queda ordenado | El contenido sale en el mismo orden en los dos casos.
= Además va al ritmo del más lento: si el disco no llega a escribir, deja de leer un momento.

## Mandar un archivo por la red
La respuesta HTTP es un flujo de escritura; al usar `pipeline` para pasar un `createReadStream` directamente a `res`, el cliente recibe datos mientras se leen, sin esperar a que el archivo esté completamente cargado. En el ejemplo, se crea un servidor que envía "video.txt" y se prueba con `fetch`.

El servidor escribe el encabezado con `res.writeHead` y luego ejecuta `pipeline(createReadStream("video.txt"), res)`. Esto transmite el contenido línea a línea al cliente. La respuesta se muestra con `r.text()`, confirmando que se recibió el texto completo.

Evita escribir datos en `res` antes de que `pipeline` haya terminado; de lo contrario, podrías enviar encabezados duplicados o cerrar la conexión prematuramente. Siempre espera a que `pipeline` se resuelva antes de cerrar el servidor.

```node
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { writeFile } from "node:fs/promises";
import { pipeline } from "node:stream/promises";

await writeFile("video.txt", "escena 1, escena 2");

const servidor = createServer(async (req, res) => {
  res.writeHead(200, { "content-type": "text/plain" });
  await pipeline(createReadStream("video.txt"), res);
});
servidor.listen(0);
await new Promise(ok => servidor.on("listening", ok));

const { port } = servidor.address();
const r = await fetch(`http://localhost:${port}/`);
console.log(r.status, await r.text());
servidor.close();
```
> 200 escena 1, escena 2

?? ¿Hace falta llamar a `res.end()`?
+ No: `pipeline` lo hace al terminar el archivo
- Sí, o el navegador queda esperando | Sería así si escribieras con `res.write`.
- Solo si el archivo es grande | El tamaño no cambia nada.
= Al acabarse la lectura, `pipeline` cierra la escritura.

## Error típico: el archivo que no existe
`createReadStream` no lanza una excepción al crear el flujo; el error ocurre al intentar leer. Por eso un `try` alrededor de la llamada a `createReadStream` no captura nada. En el ejemplo, se crea un flujo para un archivo inexistente y el `for await` lanza el error, que se atrapa en el bloque `catch`.

El flujo se crea y se imprime "creado" antes de que el error se produzca. Al iterar con `for await`, Node intenta abrir el archivo y falla, lanzando un error con `code` "ENOENT" que se captura y se imprime.

Para manejar errores al abrir archivos, coloca la llamada a `createReadStream` dentro del bloque `try`, o usa `fs.promises.access` antes de crear el flujo. Así evitarás que el flujo se cree sin validar la existencia del archivo.

```node
import { createReadStream } from "node:fs";

const flujo = createReadStream("no-existe.txt");
console.log("creado");

try {
  for await (const parte of flujo) {
    console.log(parte);
  }
} catch (e) {
  console.log(e.code);
}
```
> creado
> ENOENT

? Un servidor manda el código 200 y después falla la lectura. ¿Qué debió hacer antes?
+ Comprobar con `stat` que el archivo existe
- Mandar otro código al fallar | Las cabeceras ya salieron: no se pueden cambiar.
- Usar `res.write` en lugar de `pipeline` | El problema sería el mismo.
= Primero se comprueba, después se responde. Una vez que empieza el cuerpo, el código ya viajó.
