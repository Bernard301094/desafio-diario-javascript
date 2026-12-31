## Pila y cola
Imagina una pila de platos: solo puedes tomar el de arriba o poner uno nuevo encima. Eso es una pila. Una cola es como esperar en el supermercado: el primero que llega es el primero que atiende. Estas estructuras ordenan cómo accedes a los datos.

En el código, usamos arrays. `push` agrega al final. Para la pila, `pop` quita el último elemento. Para la cola, `shift` quita el primero. Verás que `pila.pop()` devuelve "c" y `cola.shift()` devuelve "a".

No confundas `pop` con `shift`. Si necesitas procesar lo más reciente primero, usa `pop`. Si necesitas mantener el orden de llegada, usa `shift`. Usar el método equivocado cambia por completo el orden de tu aplicación.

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
Un grafo representa conexiones, como calles entre casas o enlaces en una web. No es solo una lista, sino un mapa de relaciones. Cada elemento, o nodo, sabe a quiénes tiene cerca. Esto permite modelar redes sociales o sistemas de transporte.

El objeto `calles` guarda estas relaciones. La clave `casa` tiene un array con `plaza` y `mercado`. Al ejecutar `calles.casa`, obtienes esa lista. Con `includes`, verificas si existe una conexión directa entre dos lugares, como de `casa` a `escuela`.

Recuerda que las conexiones pueden ser bidireccionales. Si `casa` lleva a `plaza`, usualmente `plaza` debe llevar a `casa`. Olvidar una dirección puede hacer que tu búsqueda de rutas falle o no encuentre el destino esperado.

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
Al recorrer un grafo, puedes volver a un lugar ya visitado y crear un bucle infinito. Necesitas memoria para saber qué has visto. Un `Set` es perfecto para esto, ya que solo guarda valores únicos y permite comprobaciones rápidas de existencia.

La función `alcanzables` inicia un `Set` con el punto de partida. El bucle `for...of` sobre `vistos` itera sobre los lugares. Si agregas un vecino nuevo al `Set` dentro del bucle, el `for...of` lo incluirá automáticamente en la siguiente iteración, expandiendo la búsqueda.

No intentes usar un array para guardar los lugares visitados, ya que `includes` es lento. Un `Set` es más eficiente. Además, confía en que `for...of` sobre un `Set` es seguro para agregar elementos mientras recorres, a diferencia de otros bucles.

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
Para encontrar el camino más corto, necesitas explorar todas las opciones a la misma distancia antes de avanzar. Una cola hace esto: procesa los caminos en el orden en que se descubren. Esto se llama búsqueda en anchura.

La función `camino` usa una cola de rutas. `shift` saca la ruta más antigua. Si el último nodo de la ruta es el destino, la retornamos. Si no, agregamos nuevas rutas a la cola por cada vecino no visitado, usando `push`.

Es crucial marcar los nodos como visitados al agregarlos a la cola, no al sacarlos. Si lo haces al sacarlos, podrías agregar el mismo nodo muchas veces a la cola, desperdiciando memoria y tiempo de procesamiento.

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
Si usas una pila en lugar de una cola para buscar el camino más corto, explorarás un camino hasta el fondo antes de probar otros. Esto se llama búsqueda en profundidad. Llega al destino, pero no garantiza que sea la ruta más corta.

La función `pasos` acepta un método: `shift` (cola) o `pop` (pila). Con `shift`, prueba las rutas en orden, encontrando el camino corto. Con `pop`, sigue la primera rama hasta el final, pudiendo encontrar una ruta mucho más larga si existe un atajo.

No asumas que cualquier búsqueda encuentra el camino más corto. Si el problema pide la distancia mínima, debes usar una cola. Si solo necesitas saber si es alcanzable, una pila puede ser suficiente y más simple de implementar.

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
