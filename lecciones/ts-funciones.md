## Opcionales y por defecto
Un parámetro con `?` se puede omitir, y dentro vale `undefined`. Con un valor por defecto, en cambio, siempre tienes algo.

Los opcionales van al final: si no, no habría forma de saltarse uno.

```ts
function saludar(nombre: string, titulo?: string) {
  return titulo ? `${titulo} ${nombre}` : nombre;
}
function repetir(texto: string, veces = 2) {
  return texto.repeat(veces);
}

console.log(saludar("Ruiz", "Dra."));
console.log(saludar("Ana"));
console.log(repetir("ja"));
```
> Dra. Ruiz
> Ana
> jaja

?? ¿Qué tipo tiene `veces` dentro de `repetir`?
+ `number`
- `number | undefined` | Eso sería con `veces?: number`. Con un valor por defecto, nunca queda sin definir.
- `2` | Es el valor de repuesto, no el único posible.
= Lo dedujo del `= 2`. El valor por defecto te ahorra la comprobación.

## El tipo de una función
Se escribe como una arrow function: parámetros, flecha y lo que devuelve. Con un nombre, describes qué callback esperas.

Al pasar una función, no hace falta repetir los tipos: TypeScript los conoce por el contexto.

```ts
type Filtro = (n: number) => boolean;

function contar(datos: number[], cumple: Filtro) {
  return datos.filter(cumple).length;
}

console.log(contar([1, 5, 9], n => n > 3));
```
> 2

? ¿Cuál es el error?
```ts
type Filtro = (n: number) => boolean;
const pares: Filtro = n => n % 2;
```
! 2 2322
+ Devuelve un número, no un `boolean`
- Falta el tipo de `n` | Lo toma de `Filtro`: es `number`.
- Una arrow no puede tener un tipo con nombre | Sí puede, y es justo lo que se hace aquí.
= Faltaba comparar: `n => n % 2 === 0`.

## void, o no me importa el resultado
`void` indica que una función se usa por lo que hace, no por lo que devuelve. Es el tipo típico de un evento.

Como callback, `void` acepta funciones que devuelven algo: simplemente se ignora.

```ts
type AlTocar = (id: number) => void;

function crearBoton(id: number, alTocar: AlTocar) {
  return { tocar: () => alTocar(id) };
}

const tocados: number[] = [];
const boton = crearBoton(7, id => tocados.push(id));

boton.tocar();
console.log(tocados);
```
> [7]

? ¿Qué va en el hueco? La función solo imprime.
```ts
function avisar(texto: string): ____ {
  console.log(texto);
}
avisar("Listo");
```
> Listo
+ `void`
- `string` | Prometes devolver un texto y no hay ningún `return`.
- `null` | `null` es un valor: tendrías que devolverlo.
= Sin `return`, lo correcto es `void`. También puedes omitirlo y dejar que lo deduzca.

## Error típico: parámetros sin tipo
Si olvidas el tipo de un parámetro, TypeScript no sabe nada de él. En modo estricto es un error; sin ese modo, lo toma como `any` y deja de proteger todo lo que sigue.

Corrige el ejemplo: `items` es una lista de objetos con `precio`.

```ts
function total(items) {
  let suma = 0;
  for (const item of items) suma += item.precio;
  return suma;
}

console.log(total([{ precio: 5 }, { precio: 3 }]));
```
! 1 7006

? ¿Qué va en el hueco para corregirlo?
```ts
function total(items: ____) {
  let suma = 0;
  for (const i of items) suma += i.precio;
  return suma;
}
console.log(total([{ precio: 5 }, { precio: 3 }]));
```
> 8
+ `{ precio: number }[]`
- `{ precio: number }` | Eso es un solo objeto. No se puede recorrer.
- `number[]` | Los elementos son objetos con `precio`, no números sueltos.
= Pide solo lo que usas. Así la función sirve para cualquier objeto que tenga `precio`.
