## Elegir un camino
El `if` funciona como una señal de tráfico: solo avanza si la condición es verde. `else if` y `else` añaden rutas alternativas cuando la primera no se cumple. Así el programa decide qué bloque ejecutar según los valores que tenga. En el ejemplo, `nota` se compara con 9 y 6 para elegir el mensaje adecuado.

El código declara `const nota = 7;` y luego evalúa `if (nota >= 9)`. Como 7 no supera 9, pasa al `else if (nota >= 6)`, que sí es verdadero, y muestra "Aprobado". Si ninguna condición fuera verdadera, se ejecutaría el `else` final.

Consejo: no olvides cerrar siempre las llaves y usar `===` cuando necesites comparar tipo y valor. Un error típico es colocar el `else` antes del `else if`, lo que rompe el orden de evaluación.

```js
const nota = 7;

if (nota >= 9) {
  console.log("Excelente");
} else if (nota >= 6) {
  console.log("Aprobado");
} else {
  console.log("A repasar");
}
```
> Aprobado

? ¿Qué imprime?
```js
const edad = 20;

if (edad > 10) {
  console.log("A");
} else if (edad > 18) {
  console.log("B");
}
```
+ `A`
- `B` | También se cumple, pero la primera condición ya ganó y el resto no se mira.
- `A, B` | En una cadena de `if` y `else if` solo corre un bloque.
= Pon primero la condición más exigente. Si no, nunca llega a probarse.

## Combinar condiciones
Los operadores lógicos combinan varias condiciones como piezas de un rompecabezas. `&&` requiere que todas las piezas encajen, `||` basta con una y `!` invierte el resultado, como cambiar la luz de verde a rojo.

En el ejemplo, `edad >= 18 && socio` solo es true si la persona es mayor y socio. `socio || invitado` es true si cualquiera es true. La expresión con paréntesis `edad >= 18 && (socio || invitado)` asegura que primero se evalúe la unión y luego se combine con la edad. `!socio` devuelve el valor contrario.

Error frecuente: olvidar los paréntesis al mezclar `&&` y `||`, lo que puede cambiar la lógica sin que te des cuenta. Usa siempre espacios alrededor de los operadores para que el código sea más legible.

```js
const edad = 25;
const socio = false;
const invitado = true;

console.log(edad >= 18 && socio);
console.log(socio || invitado);
console.log(edad >= 18 && (socio || invitado));
console.log(!socio);
```
> false
> true
> true
> true

? ¿Qué va en el hueco para aceptar notas de 0 a 10?
```js
const nota = 12;
const valida = ____;
console.log(valida);
```
> false
+ `nota >= 0 && nota <= 10`
- `nota >= 0 || nota <= 10` | Con `||`, 12 pasa porque es mayor que 0. Cualquier número pasaría.
- `0 <= nota <= 10` | Se lee bien, pero primero da `true` y luego compara `true <= 10`, que también es `true`.
= Para un rango hacen falta las dos comparaciones unidas con `&&`.

## Repetir con for
El bucle `for` clásico es como una escalera con tres peldaños: inicio, condición y paso. Sirve cuando necesitas saber en qué iteración estás, por ejemplo para acceder a índices de un arreglo.

El código crea `const colores = ["rojo","verde","azul"];` y luego `for (let i = 0; i < colores.length; i++)`. Empieza con `i = 0`, repite mientras `i` sea menor que la longitud del arreglo y aumenta `i` en 1 cada vuelta. Dentro, muestra el índice y el color correspondiente.

Truco: nunca uses `<= colores.length` porque el último índice es `length-1`. Un error típico es declarar `i` fuera del bucle y reutilizarla, lo que puede generar valores inesperados en iteraciones posteriores.

```js
const colores = ["rojo", "verde", "azul"];

for (let i = 0; i < colores.length; i++) {
  console.log(i, colores[i]);
}
```
> 0 rojo
> 1 verde
> 2 azul

? ¿Qué imprime?
```js
let texto = "";
for (let i = 1; i < 4; i++) {
  texto += i;
}
console.log(texto);
```
+ `123`
- `1234` | Con `i < 4`, el 4 ya no entra.
- `6` | Sumaría si `texto` empezara en 0. Empieza como texto, así que va pegando.
= Da tres vueltas: con `i` en 1, 2 y 3. Al llegar a 4 la condición es falsa.

## Recorrer sin contar
`for...of` es como pasar página a página de un libro sin preocuparte por el número de página; solo te interesa el contenido de cada hoja. Es ideal cuando solo necesitas los valores de una colección.

En el ejemplo, `const precios = [10,25,5]; let total = 0;` y luego `for (const precio of precios)`. Cada iteración asigna a `precio` el siguiente valor del arreglo y lo suma a `total`. Al final, `console.log(total)` muestra la suma de todos los precios.

Cuidado: `for...of` no funciona con objetos simples, solo con iterables como arrays o strings. No intentes usar `i` dentro de este bucle; si lo necesitas, usa el `for` clásico o `Array.entries()`.

```js
const precios = [10, 25, 5];
let total = 0;

for (const precio of precios) {
  total += precio;
}
console.log(total);
```
> 40

? ¿Qué va en el hueco para contar los números negativos?
```js
const datos = [4, -1, -7, 2];
let cuenta = 0;

for (const n of datos) {
  if (n < 0) ____;
}
console.log(cuenta);
```
> 2
+ `cuenta++`
- `cuenta += n` | Eso suma los valores: daría -8. Aquí quieres contar cuántos hay.
- `cuenta = 1` | Lo deja siempre en 1, sin importar cuántos encuentre.
= `cuenta++` suma uno cada vez que se cumple la condición.

## Buscar y salir antes
`return` dentro de un bucle actúa como una salida de emergencia: detiene la iteración y finaliza la función en el mismo instante, devolviendo el valor indicado. Es útil cuando ya encontraste lo que buscabas.

La función `primerPar` recorre `numeros` con `for (const n of numeros)`. Cuando encuentra un número par (`n % 2 === 0`), ejecuta `return n;` y sale inmediatamente, devolviendo ese número. Si el bucle termina sin encontrar pares, el `return null` finaliza la función con `null`.

Error común: colocar código después del `return` dentro del bucle, pensando que se ejecutará; nunca lo hará porque la función ya terminó. Asegúrate de que el `return` esté en la posición correcta para la lógica que deseas.

```js
function primerPar(numeros) {
  for (const n of numeros) {
    if (n % 2 === 0) return n;
  }
  return null;
}

console.log(primerPar([3, 8, 5, 4]));
console.log(primerPar([1, 3]));
```
> 8
> null

? ¿Qué imprime?
```js
function hayCero(lista) {
  for (const n of lista) {
    if (n === 0) return true;
    else return false;
  }
}
console.log(hayCero([5, 0, 3]));
```
+ `false`
- `true` | Hay un cero, pero la función nunca llega a verlo.
- `undefined` | Eso pasaría con una lista vacía: el bucle no daría ninguna vuelta.
= Error muy común: con ese `else`, decide en la primera vuelta. El `return false` va después del bucle.

## Ir juntando resultados
Para ir acumulando resultados, se crea una colección vacía antes del bucle y se le van añadiendo elementos con `push`. Así cada iteración agrega información sin perder lo anterior.

En el ejemplo, `const dobles = [];` se declara fuera del `for`. Dentro, `dobles.push(n * 2);` agrega el doble de cada número del 1 al 3. Al terminar, `console.log(dobles)` muestra `[2,4,6]` y `dobles.length` confirma que hay tres elementos.

Error frecuente: inicializar la lista dentro del bucle, lo que la reinicia en cada iteración y termina con un array con un solo elemento o vacío. Siempre declara la colección antes del bucle.

```js
const dobles = [];

for (let n = 1; n <= 3; n++) {
  dobles.push(n * 2);
}

console.log(dobles);
console.log(dobles.length);
```
> [2, 4, 6]
> 3

? ¿Qué imprime?
```js
const cortas = [];
for (const p of ["sol", "ventana", "mar"]) {
  if (p.length === 3) cortas.push(p);
}
console.log(cortas.length);
```
+ `2`
- `3` | «ventana» no cumple la condición, así que no entra.
- `6` | Eso sería contar letras. `length` de una lista cuenta elementos.
= Solo entran las que pasan el `if`.

## Saltar una vuelta
`break` y `continue` son como señales de tráfico dentro del bucle. `break` detiene todo el recorrido, mientras que `continue` salta solo la iteración actual y sigue con la siguiente.

El código recorre `[4,-1,7]` con `for (const n of ...)`. Cuando `n` es negativo, `if (n < 0) continue;` omite esa vuelta y pasa al siguiente número, evitando imprimir `-1`. Los valores positivos se imprimen normalmente.

Truco: no confundas `break` con `continue`. Usar `break` cuando solo querías saltar una iteración hará que el bucle termine prematuramente, perdiendo datos posteriores.

```js
for (const n of [4, -1, 7]) {
  if (n < 0) continue;
  console.log(n);
}
```
> 4
> 7

? ¿Qué imprime?
```js
let total = 0;
for (const n of [1, 2, 3, 4]) {
  if (n === 3) continue;
  total += n;
}
console.log(total);
```
+ `7`
- `3` | Eso daría `break`: se detendría al llegar al 3.
- `10` | El 3 se salta: no llega a la suma.
= Se suman 1, 2 y 4.
