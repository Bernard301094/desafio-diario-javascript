## Una función que se llama a sí misma
La recursión resuelve un problema usando una versión más pequeña del mismo problema. Siempre tiene dos partes: el caso base, que responde sin llamarse, y el paso, que se acerca a él.

Escribe primero el caso base. Es lo que hace que termine.

```js
function cuentaAtras(n) {
  if (n === 0) {
    console.log("¡Ya!");
    return;
  }
  console.log(n);
  cuentaAtras(n - 1);
}

cuentaAtras(3);
```
> 3
> 2
> 1
> ¡Ya!

?? ¿Qué pasa con `cuentaAtras(-1)`?
+ No termina hasta agotar la memoria
- Imprime `¡Ya!` | Solo si `n` es exactamente 0, y desde -1 se va alejando.
- No imprime nada | Imprime -1, -2, -3… hasta que falla.
= Nunca llega al caso base. Con `n <= 0` estaría protegida.

## Confía en la llamada
No intentes seguir todas las llamadas en tu cabeza. Supón que la función ya funciona para el caso más pequeño y pregúntate cómo usar ese resultado.

La suma de una lista es el primero más la suma del resto.

```js
function sumar(lista) {
  if (lista.length === 0) return 0;
  const [primero, ...resto] = lista;
  return primero + sumar(resto);
}

console.log(sumar([1, 2, 3]));
console.log(sumar([]));
```
> 6
> 0

? ¿Qué va en el hueco para calcular el factorial? (4! = 4 × 3 × 2 × 1)
```js
function factorial(n) {
  if (n <= 1) return 1;
  return ____;
}
console.log(factorial(4));
```
> 24
+ `n * factorial(n - 1)`
- `n * factorial(n)` | No se achica: se llama con el mismo número para siempre.
- `factorial(n - 1)` | Llega al final, pero nunca multiplica: siempre da 1.
= El factorial de 4 es 4 por el factorial de 3, que ya sabes que funciona.

## El orden de ida y vuelta
Cada llamada queda esperando a que termine la que hizo. Lo que escribes antes de la llamada ocurre a la ida; lo que escribes después, a la vuelta.

```js
function viaje(n) {
  if (n === 0) return;
  console.log("ida", n);
  viaje(n - 1);
  console.log("vuelta", n);
}

viaje(2);
```
> ida 2
> ida 1
> vuelta 1
> vuelta 2

? ¿Qué imprime?
```js
function f(n) {
  if (n === 0) return;
  f(n - 1);
  console.log(n);
}
f(3);
```
+ `1, 2, 3`
- `3, 2, 1` | Sería así con el `console.log` antes de la llamada.
- `3` | Las demás llamadas también imprimen, cada una al terminar.
= Primero llega hasta el fondo y va imprimiendo al volver: 1, 2 y 3.

## Donde de verdad brilla
Para una lista simple, un bucle es más claro. La recursión gana cuando los datos contienen datos del mismo tipo: carpetas dentro de carpetas, respuestas a comentarios, menús.

Un bucle recorre un nivel y la llamada se encarga de los demás, sin importar cuántos haya.

```js
const carpeta = {
  nombre: "fotos",
  hijos: [
    { nombre: "playa", hijos: [] },
    { nombre: "2026", hijos: [
      { nombre: "enero", hijos: [] }
    ] }
  ]
};

function mostrar(c, nivel = 0) {
  console.log("- ".repeat(nivel) + c.nombre);
  for (const h of c.hijos) mostrar(h, nivel + 1);
}
mostrar(carpeta);
```
> fotos
> - playa
> - 2026
> - - enero

?? En `mostrar`, ¿dónde está el caso base?
+ En una carpeta sin hijos: el bucle no da ninguna vuelta
- No tiene, y por eso puede no terminar | Sí termina: cada llamada baja un nivel y los niveles se acaban.
- En `nivel = 0` | Es solo el valor inicial, para dibujar los guiones.
= El caso base no siempre es un `if`. Aquí es la lista vacía.

## Error típico: perder el resultado
Llamar a la función no basta: tienes que hacer algo con lo que devuelve. Si olvidas el `return` o no sumas, la respuesta se pierde por el camino.

```js
function contar(lista) {
  let total = 0;
  for (const x of lista) {
    if (Array.isArray(x)) total += contar(x);
    else total++;
  }
  return total;
}

console.log(contar([1, [2, 3], [4, [5]]]));
```
> 5

?? En el ejemplo, ¿qué daría si escribieras `contar(x);` sin el `total +=`?
+ `1`
- `5` | Contaría los de dentro, pero tiraría esa cuenta a la basura.
- `3` | Los dos arrays internos no suman nada por sí solos.
= Solo cuenta el 1, que está en el primer nivel. Pruébalo cambiando el ejemplo.
