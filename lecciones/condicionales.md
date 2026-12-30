## Elegir un camino
`if` ejecuta un bloque solo si la condición es verdadera. `else if` prueba otra cosa y `else` atrapa todo lo demás.

El orden importa: JavaScript se queda con la primera condición que se cumple y no mira las siguientes.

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
`&&` pide que se cumplan las dos, `||` se conforma con una y `!` da la vuelta al resultado.

Cuando mezcles `&&` y `||`, usa paréntesis. Aunque JavaScript sepa el orden, la persona que lee lo agradece.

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
El `for` clásico tiene tres partes: dónde empieza, hasta cuándo sigue y qué cambia en cada vuelta. Úsalo cuando necesites el número de vuelta.

Las posiciones de un array empiezan en 0, por eso la condición es `i < lista.length`, sin el igual.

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
Si solo te importan los valores, `for...of` es más corto y no hay índices en los que equivocarse.

El patrón que más se repite: una variable antes del bucle que acumula el resultado mientras recorres.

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
Dentro de una función, `return` termina el bucle y la función a la vez. Cuando ya tienes la respuesta, no sigas buscando.

El `return` del final, fuera del bucle, es la respuesta para cuando no se encontró nada.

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
Muchas veces un bucle prepara una lista. Se empieza con una vacía, `[]`, y `push` agrega un elemento al final en cada vuelta.

La lista se crea antes del bucle y se devuelve después. Si la creas entre las llaves del bucle, nace vacía en cada vuelta.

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
`break` termina el bucle entero. `continue` termina solo esta vuelta y pasa a la siguiente. Sirve para descartar pronto lo que no interesa.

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
