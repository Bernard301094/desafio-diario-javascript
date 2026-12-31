## Tuplas: orden y cantidad fijos
En las tuplas cada posición tiene un tipo definido, lo que garantiza que la función siempre devuelva exactamente los valores esperados. Cuando llamas a `dividir(17, 5)` obtienes un array con dos números: el cociente y el resto, y puedes asignarlos directamente a variables con la sintaxis de desestructuración.

En el ejemplo, la función `dividir` devuelve `[Math.floor(a / b), a % b]`. Al asignar `const [cociente, resto] = dividir(17, 5);` obtienes dos variables con los valores correctos y los usas en la cadena de log.

Evita olvidar la desestructuración: si asignas el resultado a una sola variable, obtendrás un array y no los valores individuales. Usa siempre la sintaxis `[a, b]` cuando esperes una tupla.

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
Los enums permiten nombrar un conjunto de valores relacionados, haciendo el código más legible y seguro. En el ejemplo, `Estado.Enviado` es más claro que el número 1 o el texto "ENVIADO" sin contexto.

El enum `Estado` declara dos valores con cadenas explícitas. La función `icono` compara el parámetro con `Estado.Enviado` y devuelve un símbolo. Al imprimir `Estado.Pendiente` ves la cadena "PENDIENTE".

Un error común es olvidar asignar valores explícitos al enum; sin ellos, TypeScript asigna 0, 1, 2… y el depurador muestra números en lugar de nombres. Siempre da valores claros cuando sea posible.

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
Para casos simples, una unión de literales de texto puede sustituir un enum y no genera código adicional. Al crear `TALLAS` con `as const`, TypeScript infiere una tupla de literales y luego extrae el tipo `Talla` para usarlo en variables.

El ejemplo muestra `const TALLAS = ["S", "M", "L"] as const;` y `type Talla = (typeof TALLAS)[number];`. Luego se asigna `elegida` y se recorre el array para imprimir cada talla, resaltando la elegida.

Cuidado con olvidar `as const`: sin él, el array se trataría como `string[]` y perderías la restricción de valores fijos. Añade `as const` siempre que quieras una tupla literal.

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
Si la función `leer` no declara explícitamente el tipo de retorno, TypeScript la interpreta como `any[]`, permitiendo cualquier combinación de tipos en sus posiciones. Al usar `nombre.toUpperCase()` obtienes un error de tipo.

El ejemplo muestra `function leer() { return ["Ana", 30]; }`. Al desestructurar `const [nombre, edad] = leer();`, `nombre` se infiere como `string | number`, lo que causa el error. Añadir `as const` al `return` fuerza la tupla.

Un tip práctico: siempre declara el tipo de retorno de las funciones que devuelven tuplas. Así evitarás que TypeScript pierda la información de tipos y te protegerás de errores en tiempo de compilación.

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
