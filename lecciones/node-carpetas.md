## Armar rutas
Para construir rutas no concatenes cadenas con `+`; las barras pueden faltar o duplicarse. `join` las une correctamente y evita problemas de plataforma.

En el ejemplo se importa `join`, `basename`, `extname` y `dirname`. Se crea la ruta `fotos/2027/playa.jpg` y se muestran su nombre, extensión y directorio.

Evita usar `+` para concatenar rutas, especialmente cuando trabajas con rutas relativas o de diferentes sistemas operativos.

```node
import {
  join, basename, extname, dirname
} from "node:path";

const ruta = join("fotos/", "2027", "playa.jpg");
console.log(ruta);
console.log(basename(ruta));
console.log(extname(ruta));
console.log(dirname(ruta));
```
> fotos/2027/playa.jpg
> playa.jpg
> .jpg
> fotos/2027

? ¿Qué imprime?
```node
import { join } from "node:path";
console.log(join("app", "datos", "..", "log.txt"));
```
+ `app/log.txt`
- `app/datos/../log.txt` | `join` también resuelve los `..`.
- `log.txt` | Los dos puntos suben una carpeta, no todas.
= `..` sube un nivel: sale de `datos` y queda en `app`.

## Crear y listar
`mkdir` crea una carpeta; con `{ recursive: true }` también crea los directorios intermedios y no lanza error si ya existen.

El código crea `datos/2027`, escribe dos archivos y luego `readdir` devuelve solo los nombres dentro de `datos`.

Recuerda que `readdir` devuelve nombres, no rutas completas; si necesitas la ruta completa, combina con `join`.

```node
import {
  mkdir, readdir, writeFile
} from "node:fs/promises";

await mkdir("datos/2027", { recursive: true });
await writeFile("datos/a.txt", "");
await writeFile("datos/b.txt", "");

const nombres = await readdir("datos");
console.log(nombres.sort().join(", "));
```
> 2027, a.txt, b.txt

? Escribes en `informes/enero.txt` y la carpeta `informes` no existe. ¿Qué pasa?
+ Un error `ENOENT`
- `writeFile` crea la carpeta | Crea el archivo, nunca la carpeta.
- Se guarda como `informes-enero.txt` | Node no cambia los nombres por su cuenta.
= Primero `mkdir("informes", { recursive: true })`; después, el archivo.

## ¿Archivo o carpeta?
`readdir` devuelve una mezcla de archivos y carpetas. Con `{ withFileTypes: true }` cada elemento indica su tipo con `isFile()` o `isDirectory()`.

El ejemplo crea una carpeta `proyecto/src`, escribe un archivo `leeme.md`, lee `proyecto` con `withFileTypes`, filtra las carpetas y muestra su nombre, y luego muestra el tamaño del archivo con `stat`.

No confundir `stat` con `readdir`: `stat` solo actúa sobre una ruta específica, mientras que `readdir` lista contenidos.

```node
import {
  mkdir, readdir, stat, writeFile
} from "node:fs/promises";

await mkdir("proyecto/src", { recursive: true });
await writeFile("proyecto/leeme.md", "Hola");

const todo = await readdir("proyecto", {
  withFileTypes: true
});
const carpetas = todo
  .filter(e => e.isDirectory())
  .map(e => e.name);

console.log(carpetas.join());
console.log((await stat("proyecto/leeme.md")).size);
```
> src
> 4

?? ¿Por qué no alcanza con mirar si el nombre tiene un punto?
+ Hay carpetas con punto y archivos sin él
- Porque `readdir` quita la extensión | Da los nombres completos.
- Porque los puntos están prohibidos en Linux | Están permitidos, y son comunes: `.git` es una carpeta.
= `LICENSE` es un archivo y `.git`, una carpeta. Pregunta, no adivines.

## Recorrer todo
Para recorrer todas las carpetas y archivos se necesita recursión. La función `archivos` llama a sí misma cuando encuentra una carpeta.

El código crea una estructura `web` con un archivo y una subcarpeta, luego la función recorre todo, construyendo rutas completas con `join` y acumulando archivos en un array.

Evita usar bucles infinitos: asegúrate de que la condición de recursión termine cuando no haya más carpetas.

```node
import {
  mkdir, readdir, writeFile
} from "node:fs/promises";
import { join } from "node:path";

await mkdir("web/img", { recursive: true });
await writeFile("web/index.html", "");
await writeFile("web/img/logo.svg", "");

async function archivos(carpeta) {
  const lista = [];
  const todo = await readdir(carpeta, {
    withFileTypes: true
  });
  for (const e of todo) {
    const ruta = join(carpeta, e.name);
    if (e.isFile()) lista.push(ruta);
    else lista.push(...await archivos(ruta));
  }
  return lista;
}

console.log((await archivos("web")).sort().join("\n"));
```
> web/img/logo.svg
> web/index.html

?? ¿Qué carpeta conviene saltarse en un proyecto?
+ `node_modules`
- `src` | Es donde está tu código: casi siempre es lo que buscas.
- Ninguna | Tardaría mucho y encontrarías miles de archivos ajenos.
= Puede tener decenas de miles de archivos que no escribiste.

## Error típico: el nombre no es la ruta
Un error típico es usar el nombre devuelto por `readdir` como ruta absoluta. Node buscará en el directorio de trabajo actual, no en la carpeta leída.

El ejemplo crea `notas/uno.txt`, lee el nombre con `readdir`, intenta leerlo sin ruta y falla, mostrando `ENOENT`. Luego lo lee correctamente con `join("notas", nombre`).

Siempre combina el nombre con la ruta base antes de operar sobre el archivo.

```node
import {
  mkdir, readdir, readFile, writeFile
} from "node:fs/promises";
import { join } from "node:path";

await mkdir("notas", { recursive: true });
await writeFile("notas/uno.txt", "primera");
const [nombre] = await readdir("notas");

try {
  await readFile(nombre, "utf8");
} catch (error) {
  console.log(error.code);
}
console.log(await readFile(join("notas", nombre), "utf8"));
```
> ENOENT
> primera

? Tu programa lee `"datos.json"` y funciona, pero falla si lo ejecutas desde otra carpeta. ¿Por qué?
+ Las rutas parten de donde estás en la terminal, no de donde está el archivo
- Porque Node guarda la ruta la primera vez | No recuerda nada de una ejecución a otra.
- Porque falta `./` delante | `"./datos.json"` es exactamente la misma ruta.
= Para partir del archivo del programa: `join(import.meta.dirname, "datos.json")`.
