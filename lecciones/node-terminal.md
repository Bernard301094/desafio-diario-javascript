## JavaScript sin navegador
Node ejecuta JavaScript en tu terminal, en un servidor o en Termux. El lenguaje es el mismo; cambia lo que lo rodea. No hay página, así que no existen `document` ni `alert`. A cambio puedes leer archivos, atender pedidos por la red y usar `process`.

Aquí practicas con un Node simulado. Con «Copiar para Termux» llevas el ejemplo a tu terminal y lo ejecutas de verdad.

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
Lo que escribes después del nombre del archivo llega en `process.argv`, siempre como textos. Los dos primeros son la ruta de Node y la de tu archivo: lo tuyo empieza en el 2.

Este ejemplo se lee: hace falta una terminal para pasarle datos.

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
Las variables de entorno son textos que el sistema le pasa a tu programa. Sirven para lo que cambia de una máquina a otra, como el puerto, y para lo que no debe estar en el código, como una clave.

En la terminal van delante: `PUERTO=8080 node app.mjs`. Con `node --env-file=.env app.mjs` se leen de un archivo.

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
Un programa termina con un número: 0 si todo salió bien, otro si algo falló. No lo ves, pero lo usan la terminal y GitHub para decidir si siguen.

Con `process.exitCode = 1` avisas del fallo y dejas que termine lo pendiente. Los mensajes de error van con `console.error`.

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
Vas a encontrar código viejo con `require` y nuevo con `import`. Son dos sistemas distintos y no se mezclan en un archivo.

Para usar `import`, el archivo termina en `.mjs` o el proyecto tiene `"type": "module"` en su `package.json`.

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
