## JavaScript sin navegador
En la terminal no hay un documento HTML, por eso `document` no existe; en su lugar Node expone `process`, que representa al propio proceso del sistema. Así puedes consultar información del entorno y ejecutar acciones como leer archivos o hacer peticiones de red. El ejemplo muestra `typeof document` (que devuelve *undefined*) y `typeof process` (que devuelve *object*), y luego usa `Math.max` con el operador spread para obtener la nota más alta del arreglo.

El código imprime primero el tipo de `document`, luego el de `process`, y después calcula el máximo de `notas` con `Math.max(...notas)`. Cada `console.log` escribe una línea en la salida estándar, permitiéndote ver cómo Node interpreta esas expresiones.

Consejo: no intentes usar APIs del navegador como `alert` o `document.getElementById`; si lo haces obtendrás *ReferenceError*. En su lugar, usa módulos de Node como `fs` para leer archivos o `http` para crear servidores.

```node
console.log(typeof document);
console.log(typeof process);

const notas = [7, 9, 8];
console.log(Math.max(...notas));
```
> undefined
> object
> 9

? ¿Cuál de estos existe también en Node?
+ `fetch`
- `document` | Es la página, y en Node no hay ninguna.
- `alert` | Abre una ventana del navegador. En Node, para avisar está `console.log`.
= Los dos traen `fetch`, los temporizadores, `URL` y todo lo que es del lenguaje.

## Datos al ejecutar
Los argumentos que pasas al ejecutar un archivo se guardan en `process.argv` como una lista de textos. Los dos primeros elementos son siempre la ruta al ejecutable de Node y la ruta al script; los valores que tú añades empiezan en la posición 2. Esto permite que tu programa reciba datos sin leer de la entrada estándar.

En el ejemplo `saludo.mjs` se extraen `nombre` y `veces` con destructuring de `process.argv.slice(2)`. Si no se pasan, se usan valores por defecto (`"mundo"` y `1`). Luego un bucle `for` imprime `"Hola, " + nombre` la cantidad indicada. En la terminal se ejecuta con `node saludo.mjs Ana 2` y se mostrará "Hola, Ana" dos veces.

Error frecuente: olvidar convertir `veces` a número. Si lo usas directamente en la condición del `for`, el bucle puede ejecutarse cero veces o infinitas. Usa siempre `Number(veces)` o `parseInt` para asegurarte de que sea un entero.

```js fijo
// saludo.mjs
const [nombre = "mundo", veces = 1]
  = process.argv.slice(2);

for (let i = 0; i < Number(veces); i++) {
  console.log("Hola, " + nombre);
}

// En la terminal:
// node saludo.mjs Ana 2
```
> Hola, Ana
> Hola, Ana

?? ¿Qué imprime `node saludo.mjs`, sin nada más?
+ `Hola, mundo`, una vez
- Nada | Los valores por defecto del destructuring cubren lo que falta.
- `Hola, undefined` | Eso pasaría sin el `= "mundo"`.
= `slice(2)` da una lista vacía, y los valores por defecto hacen el resto.

## Configurar desde afuera
Las variables de entorno son pares clave‑valor que el sistema entrega a tu proceso; siempre son cadenas de texto. Son útiles para datos que cambian entre entornos (puerto, claves secretas) y que no quieres hardcodear en el código.

El ejemplo asigna manualmente `process.env.PUERTO = "8080"` como si viniera del exterior, luego lee `process.env.PUERTO` con el operador de coalescencia `??` para usar 3000 como fallback. Después muestra `puerto + 1` y el modo. En la práctica lanzarías `PUERTO=8080 node app.mjs` o usarías `node --env-file=.env app.mjs`.

Tip: nunca confíes en que una variable de entorno exista; siempre provee un valor por defecto o verifica su presencia antes de usarla, evitando que tu programa falle con `undefined`.

```node
process.env.PUERTO = "8080"; // como si viniera de afuera

const puerto = Number(process.env.PUERTO ?? 3000);
const modo = process.env.MODO ?? "desarrollo";

console.log(puerto + 1);
console.log(modo);
```
> 8081
> desarrollo

? ¿Dónde pones la clave de una API?
+ En un archivo `.env` que no subes al repositorio
- En una constante al principio del archivo | Queda en el historial de Git para siempre, aunque la borres después.
- En un comentario | Es el mismo problema: viaja con el código.
= El código se comparte; las claves, no. Agrega `.env` a `.gitignore` antes del primer commit.

## Terminar bien o mal
Cuando un proceso termina, devuelve un código numérico: 0 indica éxito y cualquier otro número indica error. La terminal y herramientas como CI usan ese código para decidir si continúan o no.

En `revisar.mjs` se verifica si el arreglo `faltan` tiene elementos. Si los hay, se escribe un mensaje de error con `console.error` y se asigna `process.exitCode = 1`. Así el proceso finaliza con código 1. Luego, en la línea de comandos, `node revisar.mjs && node publicar.mjs` solo ejecutará `publicar.mjs` si `revisar.mjs` terminó con 0.

Error típico: usar `process.exit(1)` dentro de un `try/catch` sin limpiar recursos. Es preferible asignar `process.exitCode` y dejar que Node termine de forma ordenada, permitiendo que se ejecuten callbacks pendientes.

```js fijo
// revisar.mjs
const faltan = ["título"];

if (faltan.length) {
  console.error("Falta: " + faltan.join(", "));
  process.exitCode = 1;
}

// En la terminal, publicar.mjs solo corre
// si revisar.mjs terminó en 0:
// node revisar.mjs && node publicar.mjs
```
> Falta: título

? ¿Por qué `process.exitCode = 1` y no `process.exit(1)`?
+ `exit` corta en seco lo que todavía se estaba escribiendo
- `exit` no acepta números | Sí los acepta: el problema es que no espera a nadie.
- Son lo mismo | `exitCode` solo anota el número; el programa termina cuando no queda nada por hacer.
= Con `exitCode`, un archivo a medio guardar se termina de guardar.

## Error típico: mezclar import y require
Node tiene dos sistemas de módulos: el antiguo CommonJS (`require`) y el moderno ES Modules (`import`). No pueden mezclarse en el mismo archivo porque usan diferentes resolvers y sintaxis.

El ejemplo muestra un `import { join } from "node:path";` que funciona solo en archivos `.mjs` o cuando `package.json` tiene `"type": "module"`. Luego intenta cargar `fs` con `require`, lo cual lanza un error capturado y se imprime su nombre. Esto ilustra la incompatibilidad entre ambos sistemas.

Consejo: elige un estilo y manténlo en todo el proyecto. Si usas `import`, renombra tus archivos a `.mjs` o configura `type: "module"`; si prefieres `require`, usa la extensión `.cjs` o omite la configuración. Mezclar ambos genera errores difíciles de depurar.

```node
import { join } from "node:path";
console.log(join("fotos", "playa.jpg"));

try {
  const fs = require("node:fs");
} catch (error) {
  console.log(error.name);
}
```
> fotos/playa.jpg
> ReferenceError

? Ves «Cannot use import statement outside a module». ¿Qué haces?
+ Cambio la extensión a `.mjs`
- Instalo el paquete `import` | `import` es parte del lenguaje, no se instala.
- Borro los `import` | Perderías lo que necesitas. El problema es cómo Node lee el archivo.
= Node necesita saber qué sistema usas, y la extensión se lo dice.
