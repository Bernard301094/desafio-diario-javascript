## Entrada, proceso, salida
Una función es una caja que recibe datos, los procesa y devuelve un resultado. Cuando escribes la función, solo defines su comportamiento; no se ejecuta hasta que la llamas con paréntesis.

El ejemplo `conIva` muestra cómo se multiplica el precio por 1.21 y se devuelve el valor. Luego `console.log` imprime el resultado de cada llamada.

Evita confundir la definición con la ejecución: la función solo actúa cuando la invocas con argumentos.

```js
function conIva(precio) {
  return precio * 1.21;
}

console.log(conIva(100));
console.log(conIva(200));
```
> 121
> 242

? ¿Qué imprime?
```js
function sumar(a, b) {
  a + b;
}
console.log(sumar(2, 3));
```
+ `undefined`
- `5` | Hace la suma, pero no la devuelve.
- Lanza un error | No hay ningún error: el resultado simplemente se pierde.
= Sin `return`, una función devuelve `undefined`. Es el olvido más frecuente.

## Arrow functions
Las arrow functions son una forma más breve de escribir funciones. Si la función tiene una sola expresión, puedes omitir llaves y `return`; el resultado se devuelve automáticamente.

El código `const doble = n => n * 2;` devuelve el doble de `n`. En `saludar`, se usan llaves y un `return` explícito porque hay más de una expresión.

Cuando uses llaves, no olvides colocar `return`; de lo contrario la función devolverá `undefined`.

```js
const doble = n => n * 2;

const saludar = nombre => {
  const limpio = nombre.trim();
  return "Hola, " + limpio;
};

console.log(doble(21));
console.log(saludar(" Ana "));
```
> 42
> Hola, Ana

? ¿Qué imprime?
```js
const triple = n => { n * 3 };
console.log(triple(5));
```
+ `undefined`
- `15` | Las llaves cambian todo: ahora hace falta escribir `return`.
- `5` | Nada devuelve el valor original.
= Dos formas correctas: `n => n * 3`, o `n => { return n * 3; }`.

## Valores por defecto
Los parámetros pueden tener valores por defecto, lo que evita que queden `undefined` si no se pasa un argumento. El operador `...` (rest) agrupa todos los argumentos en un array.

En `saludar`, si no se pasa nombre, se usa "invitado". `cuantos` muestra cómo contar cualquier número de argumentos usando `...cosas`.

No confundir `...` con `*` o `+`; recuerda que `...` crea un array con todos los valores que llegan.

```js
function saludar(nombre = "invitado") {
  return `Hola, ${nombre}`;
}
const cuantos = (...cosas) => cosas.length;

console.log(saludar("Luis"));
console.log(saludar());
console.log(cuantos("a", "b", "c"));
```
> Hola, Luis
> Hola, invitado
> 3

? ¿Qué imprime?
```js
const potencia = (base, exp = 2) => base ** exp;
console.log(potencia(5));
```
+ `25`
- `NaN` | Eso daría sin el valor por defecto, porque `exp` sería `undefined`.
- `10` | `**` es potencia, no multiplicación.
= Como no se pasa `exp`, vale 2: 5 al cuadrado.

## Funciones que reciben funciones
Una función también es un valor que puedes pasar a otra función. La función que recibes se llama callback y se ejecuta cuando la función principal lo decide.

En `repetir`, el segundo parámetro `accion` se invoca dentro del bucle, pasando el número de iteración. Así, la función externa controla cuántas veces se llama al callback.

Evita pasar la función ejecutada (`accion()`) en lugar de la referencia (`accion`). La referencia es lo que se necesita para que la función sea llamada más tarde.

```js
function repetir(veces, accion) {
  for (let i = 1; i <= veces; i++) {
    accion(i);
  }
}

repetir(3, n => console.log("Vuelta", n));
```
> Vuelta 1
> Vuelta 2
> Vuelta 3

? ¿Qué va en el hueco para pasar la función?
```js
const doble = n => n * 2;
const aplicar = (valor, fn) => fn(valor);

console.log(aplicar(10, ____));
```
> 20
+ `doble`
- `doble()` | Eso la llama en ese momento, sin argumento: pasarías `NaN`, no la función.
- `"doble"` | Es solo un texto. No se puede llamar.
= Sin paréntesis entregas la función. `aplicar` la llama cuando le toca.

## Funciones que recuerdan
Un closure ocurre cuando una función interna accede a variables de su función externa, incluso después de que ésta haya terminado. Esto permite crear datos privados que solo la función interna puede modificar.

El ejemplo `crearContador` devuelve una función que incrementa y devuelve `cuenta`. Cada llamada a `visitas()` aumenta el contador sin exponer la variable `cuenta` al exterior.

Un error común es declarar la variable interna dentro del callback; entonces cada llamada crearía una nueva variable en lugar de compartir la misma.

```js
function crearContador() {
  let cuenta = 0;
  return () => {
    cuenta++;
    return cuenta;
  };
}

const visitas = crearContador();
visitas();
console.log(visitas());
```
> 2

? ¿Qué imprime?
```js
function crearContador() {
  let cuenta = 0;
  return () => ++cuenta;
}
const a = crearContador();
const b = crearContador();
a();
a();
console.log(b());
```
+ `1`
- `3` | Sería así si compartieran la variable, pero cada llamada a `crearContador` crea la suya.
- `2` | Ese es el valor que lleva `a`. `b` va aparte.
= Cada contador tiene su propia `cuenta`. `b` se llama por primera vez, así que da 1.

## Recordar lo ya calculado
Un `Map` funciona como una libreta donde puedes guardar y recuperar valores asociados a claves. Al usar `has` verificas si ya calculaste algo, y `get` lo recuperas sin volver a computarlo.

En `cuadrado`, la primera vez que se llama con 5, se calcula y guarda en `libreta`. La segunda vez, se devuelve el valor almacenado sin recalcular.

Asegúrate de usar la misma clave (`n`) para que la caché funcione; usar tipos diferentes o valores similares puede crear duplicados.

```js
const libreta = new Map();

function cuadrado(n) {
  if (libreta.has(n)) return libreta.get(n);
  console.log("calculo", n);
  libreta.set(n, n * n);
  return n * n;
}

console.log(cuadrado(5));
console.log(cuadrado(5));
```
> calculo 5
> 25
> 25

? ¿Qué devuelve `get` si ese nombre no está anotado?
+ `undefined`
- `null` | `null` solo aparece si tú lo guardas.
- Un error | No falla: por eso conviene preguntar antes con `has`.
= Con `has` distingues «no está» de «está y vale undefined».

## Pasar un valor por varias funciones
`reduce` y `reduceRight` permiten aplicar una serie de funciones a un valor inicial, pasando el resultado de una a la siguiente. El segundo parámetro es el valor inicial.

Con `pasos`, `reduce` aplica primero `n => n + 1` y luego `n => n * 10`, empezando con 2. `reduceRight` hace lo contrario, empezando con la última función.

Un error frecuente es confundir el orden de las funciones; recuerda que `reduce` va de izquierda a derecha y `reduceRight` de derecha a izquierda.

```js
const pasos = [n => n + 1, n => n * 10];

const ida = pasos.reduce((v, f) => f(v), 2);
const vuelta = pasos.reduceRight(
  (v, f) => f(v), 2
);

console.log(ida);
console.log(vuelta);
```
> 30
> 21

? ¿Qué imprime?
```js
const letras = ["a", "b", "c"];
console.log(
  letras.reduceRight((t, l) => t + l, "")
);
```
+ `cba`
- `abc` | Ese es el resultado de `reduce`, que empieza por la primera.
- `c` | Se recorren todas, no solo la última.
= Empieza con el texto vacío y suma «c», «b» y «a».
