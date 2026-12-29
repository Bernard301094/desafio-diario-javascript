## Una función, varias firmas
A veces lo que devuelve depende de lo que recibe. Con una unión, quien llama tiene que comprobar el resultado aunque ya sepa cuál es.

Con sobrecargas escribes primero las formas de llamarla y después una sola función que las cumple todas.

```ts
function largo(x: string): number;
function largo(x: string[]): number[];
function largo(x: string | string[]) {
  return typeof x === "string"
    ? x.length
    : x.map(t => t.length);
}

const uno = largo("hola");
const varios = largo(["sol", "luna"]);
console.log(uno.toFixed(1), varios.length);
```
> 4.0 2

? ¿Qué tipo tiene `r`?
```ts
function pasar(x: number): string;
function pasar(x: string): number;
function pasar(x: number | string) {
  return typeof x === "number" ? String(x) : Number(x);
}
const r = pasar("5");
```
+ `number`
- `string | number` | Eso daría una sola firma con uniones. Aquí se elige la que coincide.
- `string` | Esa es la primera, para cuando recibe un número.
= TypeScript prueba las firmas de arriba hacia abajo y se queda con la primera que sirve.

## La de abajo no se ve
La última, la que tiene llaves, es solo para ti: quien llama no puede usarla. Si una combinación no está en la lista de arriba, no se acepta.

```ts
function crear(ancho: number): string;
function crear(ancho: number, alto: number): string;
function crear(ancho: number, alto?: number) {
  return ancho + "x" + (alto ?? ancho);
}

console.log(crear(5), crear(5, 8));
```
> 5x5 5x8

? ¿Cuál es el error?
```ts
function f(x: string): void;
function f(x: number): void;
function f(x: string | number) {}

const dato: string | number =
  Math.random() > 0.5 ? "a" : 1;
f(dato);
```
! 7 2769
+ Ninguna firma acepta la unión, aunque la función de abajo sí
- `dato` puede ser `undefined` | Siempre es un texto o un número.
- Falta devolver algo | Las firmas dicen `void`: no hace falta.
= Se arregla agregando una tercera firma con la unión. O mejor: con una sola firma, sin sobrecargas.

## Antes de sobrecargar
Las sobrecargas son largas y fáciles de equivocar. Casi siempre hay algo más simple:

Si solo cambia un dato opcional, usa `?`. Si todos devuelven lo mismo, una unión. Si lo que sale tiene el mismo tipo que lo que entra, un genérico.

```ts
// En lugar de tres sobrecargas:
function primero<T>(lista: T[]): T | undefined {
  return lista[0];
}

const n = primero([3, 5]);
const t = primero(["a"]);
console.log(n, t?.toUpperCase());
```
> 3 A

? Una función recibe un texto o un número y siempre devuelve un texto. ¿Qué usas?
+ Una unión: `(x: string | number) => string`
- Dos sobrecargas | Dan lo mismo con el doble de líneas, y rechazan una unión.
- Un genérico | Lo que sale no depende del tipo que entra.
= Deja las sobrecargas para cuando el resultado cambia de verdad según lo que recibe.

## Sobrecargar un método
En una clase o una interfaz se escriben igual. Es como están descritas muchas funciones del navegador: `addEventListener("click", …)` da un evento del ratón y `"keydown"`, uno del teclado.

```ts
interface Radio {
  al(evento: "volumen", f: (n: number) => void): void;
  al(evento: "tema", f: (t: string) => void): void;
}

const radio: Radio = {
  al(evento: string, f: (dato: never) => void) {
    console.log("escucha", evento);
  }
};

radio.al("volumen", n => n.toFixed(0));
radio.al("tema", t => t.toUpperCase());
```
> escucha volumen
> escucha tema

?? ¿Cómo sabe TypeScript que `n` es un número?
+ El texto `"volumen"` elige la primera firma
- Porque usa `toFixed` | Es al revés: puedes usar `toFixed` porque ya sabe el tipo.
- Lo adivina por el nombre | Los nombres de los parámetros no significan nada para él.
= Un texto exacto como tipo funciona como un interruptor entre firmas.

## Error típico: el orden
Se elige la primera que coincide. Si la más general va arriba, las otras no se usan nunca.

```ts
function dato(x: unknown): string;
function dato(x: number): number;
function dato(x: unknown) {
  return typeof x === "number" ? x : String(x);
}

const r = dato(5);
console.log(typeof r);
r.toFixed(2);
```
! 9 2551

?? ¿Cómo se arregla?
+ Poniendo la firma de `number` antes que la de `unknown`
- Cambiando `const r` por `const r: number` | Daría otro error: para TypeScript, `dato` devolvió un texto.
- Quitando la firma de `number` | Entonces siempre sería un texto, que no es lo que pasa.
= De la más concreta a la más general, igual que los `catch` en Java o las condiciones de un `if`.
