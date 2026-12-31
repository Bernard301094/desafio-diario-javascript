## Un if para tipos
En TypeScript, `T extends X ? A : B` funciona como un if que decide entre dos tipos antes de compilar. No ejecuta código, solo elige el tipo correcto según la relación entre `T` y `X`.

En el ejemplo, `Respuesta<T>` devuelve "texto" si `T` es una cadena y "otro" en caso contrario. Así, `const a` recibe "texto" porque el argumento es "hola", mientras que `b` recibe "otro" porque el argumento es 42.

Evita confundir el operador ternario con la lógica de tiempo de ejecución; aquí solo se selecciona un tipo, no se evalúa una condición en tiempo de ejecución.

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
Cuando `T` es una unión, el condicional se aplica a cada miembro individualmente y los resultados se combinan. Los miembros que devuelven `never` se descartan.

En `SinTexto<T>`, la unión `string | number | boolean` se evalúa por partes: `string` produce `never`, mientras que `number` y `boolean` permanecen. El resultado es `number | boolean`.

Cuidado con usar `never` sin entender que significa que la rama nunca se cumple; si no se filtra correctamente, obtendrás errores de tipo inesperados.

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
`infer` permite extraer una subparte de un tipo y nombrarla para usarla en otra expresión. Es útil para descomponer tipos complejos, como arreglos o promesas.

En `Elemento<T>`, si `T` es un arreglo, `infer E` captura el tipo de sus elementos y devuelve `E`. En `Resultado<T>`, si `T` es una promesa, `infer R` devuelve el tipo de resolución. Así, `n` es `number` y `s` es `string`.

Un error común es usar `infer` en tipos que no coinciden con la forma esperada; en ese caso, la condición devuelve `never`, lo que puede ocultar problemas de tipo.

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
Los literales de plantilla permiten crear tipos que combinan partes fijas y variables. `${number}px` acepta solo cadenas que terminen en "px" con un número antes.

El tipo `Medida` permite valores como "50%" o "20px"; al pasar "20" a la función, el compilador detecta que falta la unidad y genera un error. `Clase` combina la palabra fija "margen-" con la unión `Lado`.

Cuando uses plantillas de texto, recuerda que la coincidencia es estricta: cualquier carácter extra o falta de unidad provocará un error de tipo.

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
`never` representa un valor que nunca puede ocurrir. Se usa para capturar casos no cubiertos y forzar que el compilador verifique exhaustividad.

En la función `texto`, el `default` intenta asignar `p` a `falta: never`. Si algún caso no está cubierto, `p` no será `never` y el compilador marcará un error, indicando que falta manejar un tipo.

Olvida usar `never` y el compilador no detectará errores de exhaustividad, lo que puede llevar a que la función no maneje correctamente ciertos tipos.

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
