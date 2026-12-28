## Pila y cola
Son dos formas de atender una lista. En una pila sale primero lo último que entró, como una pila de platos. En una cola, lo primero que entró, como en el supermercado.

Con un array: `push` para agregar, y `pop` (pila) o `shift` (cola) para sacar.

```js
const pila = ["a", "b", "c"];
const cola = ["a", "b", "c"];

console.log(pila.pop());
console.log(cola.shift());
```
> c
> a

? ¿Qué usarías para el botón «deshacer» de un editor?
+ Una pila
- Una cola | Desharía primero el cambio más viejo.
- Un `Set` | Borraría los cambios repetidos, y no sirve para sacar en orden.
= Siempre se deshace lo último que hiciste.

## Quién se conecta con quién
Un grafo son cosas y conexiones: lugares y calles, personas y amistades, páginas y enlaces. Se guarda fácil: para cada cosa, la lista de sus vecinas.

```js
const calles = {
  casa: ["plaza", "mercado"],
  plaza: ["casa", "escuela"],
  mercado: ["casa"],
  escuela: ["plaza"]
};

console.log(calles.casa);
console.log(
  calles.casa.includes("escuela")
);
```
> ["plaza", "mercado"]
> false

?? Se construye un museo junto a la escuela, con calle de doble mano. ¿Qué cambias?
+ La lista de la escuela y la del museo
- Solo agrego `museo: ["escuela"]` | Podrías salir del museo, pero nunca llegar desde la escuela.
- Todas las listas | Solo cambian los dos lugares que se conectan.
= Una conexión de ida y vuelta se escribe en los dos lados.

## Recorrer sin perderse
En un grafo hay vueltas: de casa a la plaza y de la plaza a casa. Sin memoria, el recorrido no termina nunca.

Un `Set` con lo ya visto lo resuelve. Además, `for...of` sobre un `Set` alcanza también lo que agregas mientras lo recorres.

```js
const mapa = {
  a: ["b", "c"], b: ["a", "d"],
  c: ["a"], d: ["b"], x: []
};

function alcanzables(inicio) {
  const vistos = new Set([inicio]);
  for (const lugar of vistos) {
    for (const v of mapa[lugar]) {
      vistos.add(v);
    }
  }
  return [...vistos];
}

console.log(alcanzables("a"));
```
> ["a", "b", "c", "d"]

?? ¿Qué pasaría con un array y `push` en lugar del `Set`?
+ No terminaría nunca
- Daría lo mismo en otro orden | `a` agrega a `b`, `b` agrega a `a`, y así sin fin.
- Faltarían lugares | Sobrarían: los mismos, una y otra vez.
= El `Set` ignora lo repetido, y por eso el recorrido se acaba.

## El camino más corto
Guarda en una cola los caminos por explorar. Saca el primero: si llegó, es la respuesta. Si no, agrega un camino por cada vecino nuevo.

Esta búsqueda se llama *en anchura*. Está detrás de los mapas y de los «amigos en común».

```js
const mapa = {
  a: ["b", "c"], b: ["a", "d"],
  c: ["a", "d"], d: ["b", "c", "e"],
  e: ["d"]
};

function camino(de, hasta) {
  const cola = [[de]];
  const vistos = new Set([de]);
  while (cola.length) {
    const ruta = cola.shift();
    const lugar = ruta.at(-1);
    if (lugar === hasta) return ruta;
    for (const v of mapa[lugar]) {
      if (vistos.has(v)) continue;
      vistos.add(v);
      cola.push([...ruta, v]);
    }
  }
}

console.log(camino("a", "e").join(" > "));
```
> a > b > d > e

?? ¿Por qué la primera ruta que llega es la más corta?
+ La cola revisa todas las de 1 paso antes que las de 2
- Porque `shift` elige la más corta | `shift` saca la primera, sin mirar su largo.
- Porque los vecinos están ordenados | El orden de los vecinos no cambia el largo de la respuesta.
= Las rutas salen de la cola de menor a mayor largo.

## Error típico: una pila para el camino corto
Cambia `shift` por `pop` y la búsqueda sigue un solo camino hasta el fondo antes de probar otro. Llega, pero no por el más corto.

```js
const mapa = {
  a: ["z", "b"], b: ["c"], c: ["z"], z: []
};

function pasos(sacar) {
  const lista = [["a"]];
  while (lista.length) {
    const ruta = lista[sacar]();
    const fin = ruta.at(-1);
    if (fin === "z") return ruta.length - 1;
    for (const v of mapa[fin]) {
      lista.push([...ruta, v]);
    }
  }
}

console.log(pasos("shift"));
console.log(pasos("pop"));
```
> 1
> 3

? ¿Cuándo alcanza con ir hasta el fondo de cada camino?
+ Cuando solo importa si se puede llegar
- Cuando quieres menos pasos | Para eso necesitas la cola.
- Cuando el grafo tiene vueltas | Las vueltas se resuelven con el `Set` de vistos, en los dos casos.
= Ir a fondo sirve para laberintos, carpetas o saber si algo está conectado.
