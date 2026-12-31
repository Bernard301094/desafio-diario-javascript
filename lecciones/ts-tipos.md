## JavaScript con red de seguridad
TypeScript actúa como una red de seguridad que envuelve a JavaScript: sigue siendo el mismo código que el navegador ejecuta, pero mientras lo escribes el compilador verifica que los valores coincidan con los tipos que declaras. En el ejemplo se declara `precio` como `number` y `cantidad` también, pero se le asigna una cadena, provocando un error de tipo que se muestra antes de correrlo.

El fragmento muestra `const precio: number = 10;` y `const cantidad: number = "3";`. Al intentar multiplicar `precio * cantidad` TypeScript avisa que `cantidad` no es un número. Corrige la asignación a `const cantidad: number = 3;` y el error desaparece.

Tip: nunca ignores el mensaje de TypeScript; si lo haces, el programa seguirá fallando en tiempo de ejecución.

```ts
const precio: number = 10;
const cantidad: number = "3";

console.log(precio * cantidad);
```
! 2 2322

? ¿Cuándo te avisa TypeScript de un error de tipos?
+ Antes de ejecutar, mientras escribes o compilas
- Cuando el código llega a esa línea | Eso hace JavaScript. TypeScript lo ve sin ejecutar nada.
- Solo si usas `try/catch` | `try/catch` atrapa fallos al ejecutar, no errores de tipos.
= Por eso encuentra errores en caminos que casi nunca se ejecutan, que son los más difíciles de descubrir.

## Deja que deduzca
En TypeScript la mayoría de las variables pueden inferir su tipo a partir del valor inicial, lo que simplifica la escritura. Esta capacidad se llama inferencia y funciona como cuando una persona deduce tu edad al verte; no necesitas que te lo digan explícitamente.

El código `let edad = 30;` hace que `edad` sea inferida como `number`. Luego `edad = 31;` es válido, pero intentar asignar un texto generará un error. En el array `nombres`, `push("Eva")` es aceptado porque el tipo inferido es `string[]`.

Tip: si cambias el tipo de una variable inferida, recuerda que el compilador seguirá considerando el tipo original; no puedes asignar un valor de otro tipo sin declarar explícitamente.

```ts
let edad = 30;
edad = 31;

const nombres = ["Ana", "Leo"];
nombres.push("Eva");

console.log(edad, nombres);
```
> 31 ["Ana", "Leo", "Eva"]

? ¿Qué tipo tiene `notas`?
```ts
const notas = [7, 9.5, 10];
```
+ `number[]`
- `number` | Eso sería una sola nota. Los corchetes indican que es una lista.
- `any[]` | TypeScript mira los valores: todos son números.
= Lo dedujo sin que escribieras nada. Pon el tipo a mano solo cuando no haya valor del que deducirlo.

## Los parámetros sí se escriben
En una función, TypeScript no puede adivinar qué le van a pasar. El tipo de cada parámetro lo pones tú, y el tipo de retorno se deduce, aunque también puedes declararlo. Esto evita que la función sea llamada con argumentos inesperados.

El ejemplo muestra `function etiqueta(nombre: string, precio: number): string { return `${nombre}: $${precio.toFixed(2)}`; }`. Si intentas pasar un número como `nombre`, el compilador marcará un error antes de ejecutar.

Tip: escribe siempre los tipos de los parámetros cuando la función sea pública; así cualquier quien la use verá los requisitos y evitará errores de tipo.

```ts
function etiqueta(nombre: string, precio: number): string {
  return `${nombre}: $${precio.toFixed(2)}`;
}

console.log(etiqueta("Café", 4.5));
```
> Café: $4.50

? ¿Qué pasa al llamarla así?
```ts
function doble(n: number): number {
  return n * 2;
}
doble("5");
```
! 4 2345
+ Error: esperaba un número y recibió un texto
- Funciona y devuelve 10 | JavaScript sí lo haría, por casualidad. TypeScript no te deja depender de eso.
- Devuelve `"55"` | Multiplicar no repite textos; de todos modos, aquí no llega a ejecutarse.
= El error está en la llamada, no en la función. TypeScript te lleva justo al lugar que hay que corregir.

## Error típico: escapar con any
`any` desactiva la comprobación de tipos, lo que puede parecer una solución rápida, pero hace que los errores aparezcan solo al ejecutar. En el ejemplo, `usuario` se declara como `any`, por lo que el compilador no avisa sobre la falta de la propiedad `correo`.

El código intenta acceder a `usuario.correo.toUpperCase()`, lo que lanza una excepción en tiempo de ejecución. Al envolverlo en `try/catch`, el error se captura y se muestra un mensaje de fallo.

Tip: evita `any` a menos que sea absolutamente necesario; en su lugar, define una interfaz o tipo que describa la estructura esperada del objeto.

```ts
const usuario: any = { nombre: "Ana" };

try {
  console.log(usuario.nombre.toUpperCase());
  console.log(usuario.correo.toUpperCase());
} catch (e) {
  console.log("Falló al ejecutar");
}
```
> ANA
> Falló al ejecutar

? ¿Qué va en el hueco para que TypeScript te proteja?
```ts
const usuario: ____ = { nombre: "Ana" };
console.log(usuario.nombre.length);
```
> 3
+ `{ nombre: string }`
- `string` | `usuario` es un objeto, no un texto.
- `{ nombre: number }` | `nombre` es un texto.
= Con el tipo escrito, `usuario.correo` sería un error visible antes de ejecutar.
