## JavaScript con red de seguridad
TypeScript es JavaScript más tipos. Los tipos se comprueban mientras escribes y desaparecen al ejecutar: el navegador solo ve JavaScript.

Este ejemplo tiene un error a propósito. Ejecútalo, lee el mensaje y corrígelo.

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
Casi nunca hace falta escribir el tipo de una variable: TypeScript lo deduce del valor. A eso se le llama inferencia.

Una vez deducido, lo respeta. Si algo empezó como número, no puedes guardar un texto.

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
En una función, TypeScript no puede adivinar qué le van a pasar. El tipo de cada parámetro lo pones tú.

El tipo de lo que devuelve se deduce, pero escribirlo ayuda: si te equivocas dentro, el error aparece ahí y no en quien la usa.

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
`any` significa «no compruebes nada». El error desaparece de la pantalla, pero no del programa: reaparece al ejecutar, delante de la persona que usa tu app.

Ejecuta el ejemplo: no hay ni un aviso de tipos, y aun así falla.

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
