## Un if para tipos
`T extends X ? A : B` pregunta si `T` encaja en `X` y elige un tipo. Es el operador `? :`, pero antes de ejecutar.

```ts
type Respuesta<T> = T extends string ? "texto" : "otro";

const a: Respuesta<"hola"> = "texto";
const b: Respuesta<42> = "otro";
console.log(a, b);

const c: Respuesta<boolean> = "texto";
```
! 7 2322

? ¿Qué es el tipo `T`?
```ts
type Lista<X> = X extends unknown[] ? X : X[];
type T = [Lista<number>, Lista<string[]>];
```
+ `[number[], string[]]`
- `[number[], string[][]]` | El segundo ya era una lista: queda igual.
- `[number, string]` | `Lista` arma arrays, no los abre.
= Se lee: «si ya es una lista, déjala; si no, ponla en una».

## Con uniones, caso por caso
Si `T` es una unión, la pregunta se hace a cada parte por separado y se juntan las respuestas. Las que dan `never` desaparecen.

Así funcionan `Exclude` y `NonNullable`.

```ts
type SinTexto<T> = T extends string ? never : T;

const x: SinTexto<string | number | boolean> = 5;
console.log(x);

type Evento =
  | { tipo: "clic"; x: number }
  | { tipo: "tecla"; letra: string };
type Clic = Extract<Evento, { tipo: "clic" }>;

const e: Clic = { tipo: "clic", x: 10 };
console.log(e.x);
const mal: SinTexto<string | number> = "hola";
```
! 13 2322

? ¿Qué es el tipo `T`?
```ts
type T = Exclude<"a" | "b" | "c", "b">;
```
+ `"a" | "c"`
- `"b"` | Eso daría `Extract`.
- `never` | Solo desaparece la parte que coincide.
= `Extract` se queda con lo que coincide, `Exclude` con lo demás.

## Abrir un tipo con infer
`infer` le pone nombre a una parte del tipo para poder usarla. «Si es una lista de algo, dame ese algo.»

```ts
type Elemento<T> = T extends (infer E)[] ? E : never;
type Resultado<T> = T extends Promise<infer R> ? R : T;

const n: Elemento<number[]> = 5;
const s: Resultado<Promise<string>> = "listo";
console.log(n, s);

async function buscar() {
  return { id: 1, nombre: "Ana" };
}
type Usuario = Awaited<ReturnType<typeof buscar>>;
const u: Usuario = { id: 2, nombre: "Luis" };
console.log(u.nombre);
```
> 5 listo
> Luis

? ¿Qué es el tipo `T`?
```ts
type Primero<X> = X extends [infer A, ...unknown[]] ? A : never;
type T = Primero<[string, number]>;
```
+ `string`
- `[string]` | `A` es el elemento, sin la lista.
- `string | number` | `A` es solo el primer lugar.
= `ReturnType`, `Parameters` y `Awaited` están hechos con `infer`.

## Textos con forma
Un tipo puede ser un texto con partes fijas y partes que cambian: `${number}px` acepta `"10px"` y rechaza `"10"`.

Con dos uniones, arma todas las combinaciones.

```ts
type Medida = `${number}px` | `${number}%`;
type Lado = "izq" | "der";
type Clase = `margen-${Lado}`;

function ancho(m: Medida) {
  console.log("ancho:", m);
}
ancho("50%");
ancho("20px");
ancho("20");

const c: Clase = "margen-der";
console.log(c);
```
! 10 2345

? ¿Qué es el tipo `T`?
```ts
type T = `${"a" | "b"}${1 | 2}`;
```
+ `"a1" | "a2" | "b1" | "b2"`
- `"a1" | "b2"` | No van en pareja: se combinan todos con todos.
- `string` | Se conocen los cuatro textos posibles.
= Con uniones grandes las combinaciones se disparan: 100 por 100 ya son 10 000.

## Error típico: olvidar never
`never` es el tipo de lo que no puede pasar. Si algo te da `never` sin esperarlo, alguna condición no se cumplió: ahí está el error.

También sirve a propósito: si queda un caso sin cubrir, deja de ser `never` y no compila.

```ts
type Pago =
  | { tipo: "efectivo" }
  | { tipo: "tarjeta"; cuotas: number }
  | { tipo: "puntos" };

function texto(p: Pago): string {
  switch (p.tipo) {
    case "efectivo": return "Efectivo";
    case "tarjeta": return p.cuotas + " cuotas";
    default: {
      const falta: never = p;
      return falta;
    }
  }
}
console.log(texto({ tipo: "tarjeta", cuotas: 3 }));
```
! 11 2322

? ¿Qué dice el error?
+ Falta el caso `puntos`
- `Pago` está mal escrito | El tipo está bien: es la función la que no lo cubre.
- No se puede usar `never` en una variable | Se puede, si de verdad no llega nada.
= Es el mismo truco que `sealed` en Java: agregas un caso y el compilador te lleva a todos los lugares.
