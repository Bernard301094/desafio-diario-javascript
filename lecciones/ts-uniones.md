## Una cosa u otra
La barra `|` significa «o». `string | number` acepta los dos, pero solo te deja usar lo que tienen en común hasta que compruebes cuál es.

Dentro del `if`, TypeScript ya sabe que es un texto. En el `return` final, que es un número.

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
`"rojo"` puede ser un tipo que solo acepta ese texto. Uniendo varios, limitas las opciones a las que existen de verdad.

Es mejor que `string`: un error al escribir se nota al instante y el editor te sugiere las opciones.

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
Cuando cada caso trae datos distintos, ponles una propiedad común que diga cuál es. Al comprobarla, TypeScript sabe qué más hay.

Así es imposible leer `datos` cuando hubo un error, o `mensaje` cuando salió bien.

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
Es tentador hacer un solo objeto con todo opcional. El problema: permite combinaciones que no tienen sentido, como estar cargando y tener un error a la vez.

Compara: con la unión, cada estado lleva justo lo suyo.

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
