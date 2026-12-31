## Una función, varias firmas
Una sobrecarga sirve para modelar situaciones donde la salida depende del tipo de entrada, como una herramienta que se adapta al material que le das. En vez de usar una unión y luego adivinar el tipo, declaras cada caso por separado, lo que hace el código más legible y seguro.

El ejemplo declara dos firmas: `function largo(x: string): number;` y `function largo(x: string[]): number[];`. Después, la implementación única recibe `x: string | string[]` y, según `typeof x`, devuelve la longitud del string o un arreglo de longitudes. Las llamadas `largo("hola")` y `largo(["sol","luna"])` se tipan automáticamente como `number` y `number[]` respectivamente.

Tip: nunca añadas lógica extra en la implementación que no esté cubierta por las firmas; de lo contrario el compilador permitirá llamadas que no deberían ser válidas.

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
La firma que lleva el cuerpo es solo para ti, no forma parte del contrato público. Así, quien usa la función solo ve las versiones declaradas arriba y no puede pasar combinaciones no previstas.

En el código se declaran `function crear(ancho: number): string;` y `function crear(ancho: number, alto: number): string;`. La implementación `function crear(ancho: number, alto?: number)` usa el operador `??` para usar `alto` si está definido o repetir `ancho` si no. Las llamadas `crear(5)` y `crear(5,8)` devuelven "5x5" y "5x8" respectivamente.

Error común: olvidar marcar el parámetro opcional con `?` en la implementación; sin él TypeScript marcará un error porque la firma no coincide con la definición interna.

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
Antes de recurrir a sobrecargas, revisa si una solución más simple basta. Un parámetro opcional (`?`) cubre casos donde solo falta un dato; una unión (`string|number`) funciona cuando el tipo de retorno es el mismo; un genérico (`<T>`) sirve cuando la entrada y salida comparten estructura.

El ejemplo muestra `function primero<T>(lista: T[]): T | undefined` que devuelve el primer elemento sin necesidad de tres firmas distintas. Al llamarlo con `[3,5]` o `["a"]` el tipo inferido es `number` o `string`, y el compilador ya sabe qué métodos están disponibles.

Consejo: usa siempre la alternativa más simple; las sobrecargas añaden complejidad y son más propensas a errores de mantenimiento.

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
Sobrecargar métodos en clases o interfaces sigue la misma regla que con funciones libres. Es útil para describir APIs que aceptan diferentes eventos, como los listeners del navegador, donde cada tipo de evento lleva datos específicos.

En la interfaz `Radio` se declaran dos firmas de `al`: una para el evento "volumen" que pasa un número y otra para "tema" que pasa una cadena. La implementación genérica acepta cualquier `evento: string` y una función con `dato: never`, pero al usar `radio.al` el compilador obliga a pasar la firma correcta según el literal del evento.

Truco: usa literales de cadena (`"volumen" | "tema"`) en la firma para que TypeScript pueda inferir el tipo del callback; evita usar `any` o `never` sin necesidad, pues perderías la ventaja de la sobrecarga.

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
El orden de las firmas importa porque TypeScript elige la primera que coincide. Si colocas la más genérica antes, las versiones más específicas nunca se alcanzarán y el tipo inferido será menos preciso.

En el ejemplo, la firma `function dato(x: unknown): string;` está antes que `function dato(x: number): number;`. Como `unknown` coincide con cualquier argumento, la segunda firma nunca se usa, y la llamada `dato(5)` se tipa como `string`, provocando error al intentar `toFixed`.

Para evitarlo, escribe primero las firmas más específicas (por ejemplo `number`) y al final la más genérica (`unknown`). Así el compilador seleccionará la mejor coincidencia.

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
