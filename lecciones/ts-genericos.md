## Un tipo que se decide después
Esta función sirve para listas de cualquier cosa. Con `any` perderías el tipo del resultado. Con un genérico, `T`, TypeScript recuerda qué entró y lo aplica a lo que sale.

En el ejemplo, `ultimo` recibe un arreglo de `T` y devuelve un elemento de `T` o `undefined`. Al llamar con números, `T` se infiere como `number`; con cadenas, como `string`.

Evita usar `any` cuando quieras conservar tipos; los genéricos mantienen la seguridad del tipo sin perder flexibilidad.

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

La función `masBarato` restringe `T` a objetos que tengan la propiedad `precio`. Devuelve el elemento con el precio más bajo sin perder otras propiedades, como `titulo`.

No olvides que `extends` no elimina propiedades; solo exige que existan las que indicas.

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

La función `leer` recibe un objeto `T` y una clave `K` que debe ser una de las claves de `T`. Retorna el valor de esa propiedad con su tipo exacto. En el ejemplo, leer devuelve un `string` o un `number` según la clave.

Cuidado con pasar claves que no existen; el compilador te avisará y evitará errores en tiempo de ejecución.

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

En el ejemplo, `imprimirA` declara `<T extends string>` pero solo usa `T` una vez, lo que no aporta nada. La versión sin genérico, `imprimirB`, es equivalente y más clara.

Antes de agregar un genérico, pregunta si realmente necesitas relacionar tipos; de lo contrario, simplifica el código.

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
