## Entrada, proceso, salida
Una función recibe datos (parámetros), hace algo con ellos y devuelve un resultado con `return`. Escribirla no la ejecuta: corre cuando la llamas con paréntesis.

`return` termina la función en el acto. Lo que esté debajo no se ejecuta.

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
Son una forma más corta de escribir funciones. Si solo hay una expresión, no hacen falta llaves ni `return`: el resultado se devuelve solo.

Con llaves, el `return` vuelve a ser obligatorio.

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
Si no pasas un argumento, el parámetro vale `undefined`. Con `=` le das un valor para ese caso.

Con `...` juntas en un array todos los argumentos que lleguen, sean los que sean.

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
Una función también es un valor. La puedes guardar en una variable o pasársela a otra función, que decidirá cuándo llamarla. A la que pasas se le dice callback.

Fíjate en los paréntesis: `gritar` es la función; `gritar("hola")` es su resultado.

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
Una función creada dentro de otra sigue viendo las variables de afuera, incluso cuando la de afuera ya terminó. Eso es un closure.

Sirve para guardar datos privados: nadie puede tocar `cuenta` si no es a través de la función.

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
