## Un tipo que se decide después
Esta función sirve para listas de cualquier cosa. Con `any` perderías el tipo del resultado. Con un genérico, `T`, TypeScript recuerda qué entró y lo aplica a lo que sale.

`T` es como un parámetro, pero de tipos. Casi nunca lo escribes al llamar: se deduce.

```ts
function ultimo<T>(items: T[]): T | undefined {
  return items.at(-1);
}

const n = ultimo([1, 2, 3]);
const s = ultimo(["a", "b"]);

console.log(n?.toFixed(1));
console.log(s?.toUpperCase());
```
> 3.0
> B

? ¿Qué tipo tiene `x`?
```ts
function envolver<T>(valor: T): { valor: T } {
  return { valor };
}
const x = envolver(true);
```
+ `{ valor: boolean }`
- `{ valor: any }` | Con un genérico no se pierde el tipo: se conserva.
- `boolean` | Es lo que entra. Lo que sale está envuelto en un objeto.
= `T` se convirtió en `boolean` en esa llamada, y en otra puede ser otra cosa.

## Pedir un mínimo
A veces la función necesita algo de `T`. Con `extends` pones una condición: acepta cualquier tipo que tenga al menos eso.

Fíjate en que devuelve `T`, no `{ precio: number }`: las demás propiedades no se pierden.

```ts
function masBarato<T extends { precio: number }>(items: T[]): T {
  return items.reduce((a, b) => (b.precio < a.precio ? b : a));
}

const libro = masBarato([
  { precio: 12, titulo: "Uno" },
  { precio: 8, titulo: "Dos" }
]);
console.log(libro.titulo);
```
> Dos

? ¿Por qué da error?
```ts
function largo<T extends { length: number }>(x: T) {
  return x.length;
}
largo("hola");
largo(42);
```
! 5 2345
+ Un número no tiene `length`
- `largo` solo acepta arrays | Acepta todo lo que tenga `length`: el texto pasa sin problema.
- No se puede llamar dos veces con tipos distintos | Se puede: `T` se decide en cada llamada.
= La condición habla de la forma. Textos y arrays la cumplen; los números, no.

## Las claves de un objeto
`keyof T` es la unión de las claves de `T`. Junto con un segundo genérico, permite escribir funciones que aceptan solo claves que existen.

Y el resultado tiene el tipo exacto de esa propiedad.

```ts
function leer<T, K extends keyof T>(obj: T, clave: K): T[K] {
  return obj[clave];
}

const user = { nombre: "Ana", edad: 30 };

console.log(leer(user, "nombre").length);
console.log(leer(user, "edad") + 1);
```
> 3
> 31

? ¿Qué es el tipo `Clave`?
```ts
type User = { nombre: string; edad: number };
type Clave = keyof User;
```
+ `"nombre" | "edad"`
- `string | number` | Esos son los tipos de los valores. `keyof` da las claves.
- `string` | Es más preciso: solo esas dos.
= Con `keyof`, escribir mal una clave es un error de tipos.

## Error típico: genéricos de más
Un genérico sirve para relacionar tipos: lo que entra con lo que sale, o dos parámetros entre sí. Si `T` aparece una sola vez, no relaciona nada y sobra.

Antes de escribir `<T>`, pregúntate qué se perdería sin él.

```ts
// Sobra: T aparece una vez
function imprimirA<T extends string>(x: T): void {
  console.log(x);
}
// Lo mismo, más claro
function imprimirB(x: string): void {
  console.log(x);
}

imprimirA("hola");
imprimirB("hola");
```
> hola
> hola

? ¿Cuál de estas funciones necesita un genérico?
+ Una que recibe una lista y devuelve la misma lista mezclada
- Una que cuenta los elementos de una lista | Devuelve siempre un número: le basta con `unknown[]`.
- Una que imprime un texto | No hay nada que relacionar.
= En la primera, el tipo de lo que sale depende del que entra. Esa es la señal.
