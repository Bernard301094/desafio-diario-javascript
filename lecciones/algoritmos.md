## Antes de escribir código
Un algoritmo es una receta que siempre termina. Antes de escribir código, resuelve el problema a mano y anota cada paso; eso te da una visión clara y previene errores de lógica.

En el ejemplo, la función `mayor` recorre el arreglo con un bucle `for...of`, actualizando `max` cuando encuentra un número mayor. El `return` devuelve el valor máximo.

Evita olvidar inicializar `max` con el primer elemento; si el arreglo está vacío, la función falla. Añade una verificación de longitud antes de usar `numeros[0]`.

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
El tiempo de ejecución se mide contando las veces que se accede a cada dato. Una sola pasada es O(n), mientras que dos bucles anidados son O(n²).

En `pasosUnBucle`, el contador `pasos` incrementa una vez por elemento. En `pasosDosBucles`, el contador se incrementa n² veces, pues cada iteración del primer bucle ejecuta el segundo completo.

Para evitar cuellos de botella, reemplaza bucles anidados por estructuras de datos que permitan búsquedas en O(1), como `Set` o `Map`.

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
Al guardar los valores ya vistos en un `Set`, puedes comprobar en O(1) si la pareja necesaria ya apareció, evitando un segundo bucle.

La función `sumanDiez` recorre el arreglo una sola vez; al encontrar un número que complemente a 10, devuelve la pareja. Si no, devuelve `null`.

Un error común es no inicializar el `Set` antes del bucle, lo que provocaría un error de referencia. Asegúrate de declarar `const vistos = new Set();` antes de usarlo.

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
En una lista ordenada, la búsqueda binaria descarta la mitad de los elementos en cada paso, reduciendo el tiempo a O(log n).

El algoritmo `pasos` calcula el índice medio y compara con `x`. Si `x` es mayor, se busca en la mitad derecha; si es menor, en la izquierda. Se cuenta cuántos pasos se realizan.

Al usar `Math.floor`, evita errores de redondeo que podrían hacer que el índice medio sea incorrecto. Verifica que `ini <= fin` para evitar bucles infinitos.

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
Usar dos índices que se mueven desde extremos opuestos permite comparar pares sin recorrer todo el arreglo.

En `esCapicua`, `i` comienza en 0 y `j` en `texto.length - 1`. Si los caracteres coinciden, ambos índices avanzan hacia el centro. Si no, la función devuelve falso.

Un error típico es usar `i <= j` en lugar de `i < j`, lo que provoca comparaciones innecesarias cuando la cadena tiene longitud impar.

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
Una pila sigue el principio LIFO: el último elemento insertado es el primero que se saca. Es útil para estructuras de datos que requieren cierre en orden inverso.

El ejemplo muestra `push` añadiendo paréntesis a `abiertos` y `pop` sacando el último, mostrando cómo se mantiene el orden de cierre. También muestra que `pop` en un array vacío devuelve `undefined`.

Evita usar `pop` en un array vacío sin comprobar su longitud; esto puede llevar a errores inesperados en la lógica de tu programa.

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
