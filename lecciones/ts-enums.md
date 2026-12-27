## Tuplas: orden y cantidad fijos
Una tupla es un array donde cada posición tiene su propio tipo. Sirve para devolver dos o tres cosas relacionadas.

Ya las conoces: `useState` de React devuelve una, con el valor y la función para cambiarlo.

```ts
function dividir(a: number, b: number): [number, number] {
  return [Math.floor(a / b), a % b];
}

const [cociente, resto] = dividir(17, 5);
console.log(`${cociente} y sobran ${resto}`);
```
> 3 y sobran 2

? ¿Cuál es el error?
```ts
const persona: [string, number] = [30, "Ana"];
```
! 1 2322
! 1 2322
+ Los tipos están en el orden contrario
- Una tupla no puede mezclar tipos | Justamente para eso sirve.
- Falta un tercer elemento | El tipo pide exactamente dos.
= En una tupla la posición importa: primero el texto y después el número.

## Enums: constantes con nombre
Un `enum` agrupa valores relacionados bajo un nombre. En el código lees `Estado.Enviado` en lugar de un texto suelto.

Dale un texto a cada uno. Sin él, valen 0, 1, 2…, y al depurar un 1 no te dice nada.

```ts
enum Estado {
  Pendiente = "PENDIENTE",
  Enviado = "ENVIADO"
}

function icono(e: Estado): string {
  return e === Estado.Enviado ? "✓" : "…";
}

console.log(icono(Estado.Enviado));
console.log(Estado.Pendiente);
```
> ✓
> PENDIENTE

? ¿Qué imprime?
```ts
enum Dia { Lunes, Martes, Miercoles }
console.log(Dia.Martes);
```
+ `1`
- `Martes` | Sin un texto asignado, el valor es un número.
- `2` | La cuenta empieza en 0, como en los arrays.
= Lunes es 0, Martes 1 y Miércoles 2. Si cambias el orden, cambian los valores: otra razón para usar textos.

## La alternativa ligera
Para la mayoría de los casos, una unión de textos hace lo mismo con menos. No genera código y se escribe directamente.

Si además necesitas recorrer las opciones, crea un array con `as const` y saca el tipo de él.

```ts
const TALLAS = ["S", "M", "L"] as const;
type Talla = (typeof TALLAS)[number];

const elegida: Talla = "M";

for (const t of TALLAS) {
  console.log(t === elegida ? `[${t}]` : t);
}
```
> S
> [M]
> L

? ¿Qué es el tipo `Talla` del ejemplo?
```ts
const TALLAS = ["S", "M", "L"] as const;
type Talla = (typeof TALLAS)[number];
```
+ `"S" | "M" | "L"`
- `string` | Lo sería sin `as const`, que conserva los valores exactos.
- `string[]` | Eso sería la lista. `[number]` pide el tipo de sus elementos.
= Una sola lista da los valores y el tipo. Si agregas `"XL"`, los dos se actualizan.

## Error típico: perder la tupla
Si no escribes el tipo de retorno, TypeScript deduce un array normal, no una tupla. Entonces cada posición puede ser de cualquiera de los tipos.

Ejecuta el ejemplo, lee el error y corrígelo agregando `as const` al final del `return`.

```ts
function leer() {
  return ["Ana", 30];
}

const [nombre, edad] = leer();
console.log(nombre.toUpperCase());
```
! 6 2339

? ¿Qué tipo tiene `r`?
```ts
const r = ["Ana", 30];
```
+ `(string | number)[]`
- `[string, number]` | Es lo que querías, pero TypeScript no lo supone: un array puede crecer.
- `any[]` | Conoce los valores, así que une sus tipos.
= Para una tupla hay que pedirla: con el tipo escrito o con `as const`.
