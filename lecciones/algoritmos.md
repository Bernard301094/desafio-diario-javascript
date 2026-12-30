## Antes de escribir código
Un algoritmo es una receta: pasos claros que siempre terminan. Antes de programar, resuelve un ejemplo pequeño a mano y anota lo que hiciste.

Después piensa en los casos raros: lista vacía, un solo elemento, valores repetidos o negativos. Ahí se esconden casi todos los errores.

```js
function mayor(numeros) {
  let max = numeros[0];
  for (const n of numeros) {
    if (n > max) max = n;
  }
  return max;
}

console.log(mayor([4, 9, 2]));
console.log(mayor([-5, -2]));
console.log(mayor([]));
```
> 9
> -2
> undefined

?? ¿Qué pasaría con `[-5, -2]` si `max` empezara en 0?
+ Daría 0, que ni siquiera está en la lista
- Daría -2, igual que ahora | Ningún negativo es mayor que 0, así que `max` nunca cambiaría.
- Lanzaría un error | No falla: da una respuesta equivocada, que es peor.
= Empieza con un valor de la propia lista, o con `-Infinity`.

## ¿Cuánto trabajo cuesta?
Cuenta cuántas veces miras cada dato. Una pasada es O(n): el doble de datos, el doble de trabajo. Un bucle dentro de otro es O(n²): el doble de datos, cuatro veces más.

Con diez elementos da igual. Con cien mil, es la diferencia entre un instante y varios segundos.

```js
function pasosUnBucle(n) {
  let pasos = 0;
  for (let i = 0; i < n; i++) pasos++;
  return pasos;
}
function pasosDosBucles(n) {
  let pasos = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) pasos++;
  }
  return pasos;
}
console.log(pasosUnBucle(1000));
console.log(pasosDosBucles(1000));
```
> 1000
> 1000000

? Un código tiene dos bucles, uno después del otro (no uno dentro del otro). ¿Cuál es su costo?
+ O(n)
- O(n²) | Eso es cuando están anidados y los pasos se multiplican. Aquí se suman.
- O(1) | O(1) es no depender de la cantidad de datos.
= n + n son 2n pasos. Los números fijos no cuentan: sigue creciendo en línea recta.

## Recordar lo que ya viste
Muchos bucles dobles existen para buscar una pareja. Si guardas lo que ya viste en un `Set` o un `Map`, con una pasada alcanza.

La pregunta que lo desbloquea: «¿qué me gustaría haber visto antes de llegar aquí?».

```js
function sumanDiez(numeros) {
  const vistos = new Set();
  for (const n of numeros) {
    if (vistos.has(10 - n)) {
      return [10 - n, n];
    }
    vistos.add(n);
  }
  return null;
}

console.log(sumanDiez([1, 7, 5, 3]));
console.log(sumanDiez([1, 2]));
```
> [7, 3]
> null

?? ¿Qué pasaría si `vistos.add(n)` estuviera antes del `if`?
+ Con `[5]` devolvería `[5, 5]`
- Nada: el orden no importa | Importa: cada número se encontraría a sí mismo.
- Nunca encontraría parejas | Encontraría de más, no de menos.
= Primero preguntas y después guardas. Así un número no puede ser pareja de sí mismo.

## Descartar la mitad
En una lista ordenada no hace falta mirar todo. Mira el del medio: si te pasaste, busca a la izquierda; si no llegas, a la derecha. Cada paso descarta la mitad.

Es la búsqueda binaria, O(log n): en un millón de elementos bastan unos 20 pasos.

```js
function pasos(ordenados, x) {
  let ini = 0;
  let fin = ordenados.length - 1;
  let n = 0;
  while (ini <= fin) {
    n++;
    const medio = Math.floor((ini + fin) / 2);
    if (ordenados[medio] === x) return n;
    if (ordenados[medio] < x) ini = medio + 1;
    else fin = medio - 1;
  }
  return n;
}
const lista = [...Array(1000).keys()];
console.log(pasos(lista, 499));
console.log(pasos(lista, 777));
```
> 1
> 10

? ¿Qué necesita la búsqueda binaria para funcionar?
+ Que los datos estén ordenados
- Que no haya repetidos | Funciona con repetidos: encuentra uno de ellos.
- Que sean números | Sirve con cualquier cosa que se pueda ordenar, como textos.
= Solo puedes descartar una mitad si sabes que lo que buscas no puede estar ahí.

## Dos índices a la vez
En lugar de comparar todos con todos, a veces basta con dos marcas que avanzan: una desde cada punta, o una detrás de la otra.

Aquí se comparan los extremos y se avanza hacia el centro.

```js
function esCapicua(texto) {
  let i = 0;
  let j = texto.length - 1;
  while (i < j) {
    if (texto[i] !== texto[j]) return false;
    i++;
    j--;
  }
  return true;
}

console.log(esCapicua("reconocer"));
console.log(esCapicua("casa"));
```
> true
> false

?? ¿Qué pasa si olvidas escribir `i++` y `j--`?
+ El bucle no termina nunca
- Siempre devuelve `false` | Solo si los extremos son distintos. Si son iguales, se queda comparándolos para siempre.
- Solo revisa la primera letra y termina | Eso haría un `if`. El `while` repite mientras `i < j`.
= En un `while`, algo tiene que cambiar en cada vuelta para acercarse al final.

## Una pila: el último es el primero
Una pila de platos: pones arriba y sacas de arriba. Con un array, `push` pone y `pop` saca el último y te lo da.

Sirve cuando hay que cerrar en orden inverso, como los paréntesis, o para deshacer.

```js
const abiertos = [];
abiertos.push("(");
abiertos.push("[");

console.log(abiertos.pop());
console.log(abiertos.length);
console.log([].pop());
```
> [
> 1
> undefined

? ¿Qué imprime?
```js
const pila = [1, 2];
pila.push(3);
pila.pop();
console.log(pila.pop());
```
+ `2`
- `3` | El 3 ya salió con el primer `pop`.
- `1` | Ese sería el primero en entrar: el último en salir.
= Entra el 3, sale el 3 y después sale el 2.
