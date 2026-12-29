## No todo entra en la memoria
`readFile` carga el archivo entero. Con un registro de 3 GB, el programa se queda sin memoria. Un stream lo entrega por partes: procesas una, la sueltas y sigues.

`for await` recorre esas partes. `highWaterMark` es su tamaño, 64 KB si no lo dices.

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
Una parte puede terminar en medio de una línea, o de una palabra. Si cuentas líneas parte por parte, el resultado sale mal.

`readline` junta lo que haga falta y te da líneas completas.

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
`createWriteStream` abre un archivo y deja que escribas de a poco. `end()` avisa que terminaste, y `finish` llega cuando todo está en el disco.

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
`pipeline` conecta una lectura con una escritura y, si quieres, transformaciones en el medio. Si algo falla, cierra todo y rechaza la promesa.

Una transformación puede ser un generador: recibe las partes y va entregando otras.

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
La respuesta de un servidor también es un stream de escritura. Puedes unir el archivo directamente con ella: el video empieza a verse sin esperar a que se lea entero.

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
`createReadStream` no falla al llamarlo: abre el archivo después. Por eso un `try` alrededor de esa línea no atrapa nada. El error llega al leer.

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
