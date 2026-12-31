## Una cosa u otra
En la primera parte, la barra `|` indica que una variable puede ser de varios tipos. Por ejemplo, `string | number` acepta texto o número, pero solo puedes usar lo que ambos comparten hasta que determines cuál es. En el `if`, TypeScript ya sabe que es un texto, y en el `return` final, que es un número.

El ejemplo muestra una función que recibe `id: string | number`. Dentro del `if`, se comprueba con `typeof id === "string"` y se devuelve el texto en mayúsculas. Si no es texto, se trata como número y se devuelve con `toFixed` y `padStart`.

Evita olvidar la comprobación de tipo antes de usar propiedades específicas; sin ella, TypeScript marcará un error de acceso a propiedades que no existen en todos los tipos.

```ts
function formatear(id: string | number): string {
  if (typeof id === "string") {
    return id.toUpperCase();
  }
  return id.toFixed(0).padStart(4, "0");
}

console.log(formatear("ab12"));
console.log(formatear(7));
```
> AB12
> 0007

? ¿Qué pasa si usas `toUpperCase` sin comprobar antes?
```ts
function gritar(id: string | number) {
  return id.toUpperCase();
}
```
! 2 2339
+ Error: ese método no existe en `number`
- Funciona si le pasas un texto | TypeScript mira todos los casos posibles, no el que tienes en mente.
- Convierte el número en texto | Ni TypeScript ni JavaScript hacen eso solos.
= Comprueba con `typeof` y el error desaparece, porque el problema desapareció.

## Un valor también es un tipo
En este paso, un valor literal como `"rojo"` se convierte en un tipo que solo acepta ese valor. Al unir varios literales, creas un conjunto restringido de opciones. Esto es más seguro que usar `string`, ya que cualquier error de escritura se detecta inmediatamente.

El código define `type Luz = "rojo" | "amarillo" | "verde";` y una función que devuelve `true` solo cuando la luz es "verde". Cuando se llama con "verde" funciona, con "azul" genera un error de compilación.

Un tip práctico: usa literales cuando el dominio tenga valores finitos; evita usar `any` o `string` genérico, pues perderás la seguridad del tipo.

```ts
type Luz = "rojo" | "amarillo" | "verde";

function puedoPasar(luz: Luz): boolean {
  return luz === "verde";
}

console.log(puedoPasar("verde"));
console.log(puedoPasar("azul"));
```
! 8 2345

? ¿Qué tipo tiene `talla`?
```ts
const talla = "M";
```
+ `"M"`
- `string` | Lo sería con `let`. Con `const` no puede cambiar, así que TypeScript es más preciso.
- `any` | Hay un valor del que deducir el tipo.
= Una `const` con un texto tiene como tipo ese texto exacto.

## Uniones con una marca
Cuando los casos de una unión tienen propiedades distintas, se recomienda añadir una propiedad común que indique el caso. Así, al comprobarla, TypeScript infiere el resto de propiedades disponibles.

El ejemplo muestra `type Respuesta` con dos formas: `{ estado: "ok"; datos: string[] }` y `{ estado: "error"; mensaje: string }`. La función `mostrar` comprueba `r.estado` y devuelve el resultado adecuado.

Un error típico es intentar acceder a `datos` cuando el estado es "error"; la comprobación de la propiedad común evita ese acceso incorrecto y mantiene el código seguro.

```ts
type Respuesta =
  | { estado: "ok"; datos: string[] }
  | { estado: "error"; mensaje: string };

function mostrar(r: Respuesta): string {
  if (r.estado === "ok") {
    return r.datos.join(", ");
  }
  return "Falló: " + r.mensaje;
}

console.log(mostrar({ estado: "ok", datos: ["a", "b"] }));
console.log(mostrar({ estado: "error", mensaje: "sin red" }));
```
> a, b
> Falló: sin red

? ¿Qué va en el hueco para que compile?
```ts
type Figura =
  | { tipo: "circulo"; radio: number }
  | { tipo: "cuadrado"; lado: number };

function ancho(f: Figura): number {
  return ____;
}
console.log(ancho({ tipo: "circulo", radio: 5 }));
```
> 10
+ `f.tipo === "circulo" ? f.radio * 2 : f.lado`
- `f.radio * 2` | Un cuadrado no tiene `radio`.
- `f.radio ? f.radio * 2 : f.lado` | Ni siquiera puedes preguntar por `radio` antes de saber qué figura es.
= La marca `tipo` es lo único común a las dos: empieza siempre por ahí.

## Error típico: todo opcional
A menudo, se intenta usar un solo objeto con todas las propiedades opcionales, lo que permite combinaciones lógicas imposibles. La unión de tipos evita esto, ya que cada variante lleva solo lo que necesita.

El código muestra una unión `Estado` con tres variantes: cargando, error y listo. La función `texto` devuelve un mensaje basado en `e.tipo`. Cada variante contiene solo las propiedades relevantes.

Tip: no mezcles propiedades opcionales en un solo objeto cuando representan estados mutuamente excluyentes; usa una unión para que el compilador te impida combinaciones inválidas.

```ts
// Confuso: ¿qué significa que estén los dos?
// { cargando?: boolean; error?: string }

type Estado =
  | { tipo: "cargando" }
  | { tipo: "error"; error: string }
  | { tipo: "listo"; total: number };

const texto = (e: Estado) =>
  e.tipo === "cargando" ? "Cargando…"
  : e.tipo === "error" ? e.error
  : `${e.total} resultados`;

console.log(texto({ tipo: "listo", total: 3 }));
```
> 3 resultados

? ¿Qué ventaja tiene la unión con marca?
+ Los estados imposibles ni siquiera se pueden escribir
- Ocupa menos memoria | Los tipos desaparecen al ejecutar: no cambian la memoria.
- No hace falta comprobar nada | Sigues comprobando la marca, pero una sola vez y sin dudas.
= Si un estado absurdo no compila, no tienes que escribir código para defenderte de él.
