## Lo que tarda no bloquea
JavaScript hace una cosa a la vez. Lo que tarda, como una petición o un temporizador, se deja encargado y el código sigue. Su respuesta se atiende cuando lo que estaba corriendo termina.

Por eso el orden en que escribes no siempre es el orden en que ocurre.

```js
console.log("1. Pido el café");

setTimeout(() => {
  console.log("3. Café listo");
}, 300);

console.log("2. Me siento");
```
> 1. Pido el café
> 2. Me siento
> 3. Café listo

? ¿Qué imprime?
```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```
+ `A, C, B`
- `A, B, C` | Aunque sean 0 ms, el temporizador espera a que termine el código actual.
- `B, A, C` | "A" está primero y no espera a nadie.
= 0 no significa «ahora», sino «en cuanto quedes libre».

## Una promesa
Una promesa representa un valor que llegará después. `await` detiene esa función, solo esa, hasta que el valor llega. Únicamente se puede usar dentro de una función `async`.

Una función `async` siempre devuelve una promesa, aunque escribas `return 5`.

```js
const esperar = ms =>
  new Promise(listo => setTimeout(listo, ms));

async function saludar() {
  console.log("Pensando…");
  await esperar(400);
  return "¡Hola!";
}

const texto = await saludar();
console.log(texto);
```
> Pensando…
> ¡Hola!

? ¿Qué va en el hueco para obtener el número y no la promesa?
```js
async function precio() {
  return 100;
}
const p = ____;
console.log(p * 2);
```
> 200
+ `await precio()`
- `precio()` | Es una promesa. Multiplicarla da `NaN`.
- `async precio()` | `async` va al crear la función, no al llamarla.
= Olvidar `await` es el fallo más frecuente: trabajas con la caja en lugar de con lo que lleva dentro.

## Cuando algo falla
Si una promesa se rechaza, `await` lanza un error y lo atrapas con `try/catch`, igual que cualquier otro.

Con `fetch` hay una trampa: un 404 no lanza nada. Solo falla si no hay conexión. Comprueba `respuesta.ok`. Aquí usamos un `fetch` de mentira para que funcione sin internet.

```js
const fetchFalso = async url => ({
  ok: url === "/usuario",
  status: url === "/usuario" ? 200 : 404,
  json: async () => ({ nombre: "Ana" })
});

async function cargar(url) {
  const r = await fetchFalso(url);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}

try {
  console.log(await cargar("/usuario"));
  console.log(await cargar("/otro"));
} catch (e) {
  console.log("Falló:", e.message);
}
```
> { nombre: "Ana" }
> Falló: HTTP 404

?? ¿Qué pasa si quitas la línea `if (!r.ok) …` y la dirección no existe?
+ Sigue como si todo estuviera bien, con datos que no esperabas
- `fetch` lanza un error por el 404 | Para `fetch`, un 404 es una respuesta que llegó correctamente.
- La función queda esperando para siempre | La respuesta sí llegó; solo que es un 404.
= Por eso se comprueba `ok` siempre, justo después de `fetch`.

## Varias cosas a la vez
Si dos peticiones no dependen una de la otra, no las hagas en fila. `Promise.all` las lanza juntas y espera a todas: tardas lo que tarde la más lenta.

Los resultados llegan en el orden en que las pediste, no en el que terminaron.

```js
const tarea = (nombre, ms) =>
  new Promise(listo => setTimeout(() => {
    console.log("termina", nombre);
    listo(nombre);
  }, ms));

const r = await Promise.all([
  tarea("lenta", 400),
  tarea("rápida", 100)
]);
console.log(r);
```
> termina rápida
> termina lenta
> ["lenta", "rápida"]

? Tres peticiones de 1 segundo cada una. ¿Cuánto tarda `Promise.all`?
+ Alrededor de 1 segundo
- 3 segundos | Eso tardarían con un `await` detrás de otro.
- 0 segundos | Tiene que esperar a que terminen las tres.
= Corren al mismo tiempo. Si una falla, `Promise.all` falla; con `Promise.allSettled` recibes el resultado de cada una.

## Error típico: await dentro de forEach
`forEach` no espera: llama a todas tus funciones y sigue de largo. Lo que venga después corre antes de tiempo.

Usa `for...of` si van una tras otra, o `Promise.all` con `map` si pueden ir juntas.

```js
const esperar = ms =>
  new Promise(listo => setTimeout(listo, ms));

[1, 2].forEach(async n => {
  await esperar(100);
  console.log("forEach", n);
});
console.log("¿Terminó? No");

await esperar(300);
for (const n of [1, 2]) {
  await esperar(100);
  console.log("for", n);
}
console.log("Ahora sí");
```
> ¿Terminó? No
> forEach 1
> forEach 2
> for 1
> for 2
> Ahora sí

? ¿Qué imprime?
```js
const doble = async n => n * 2;
const r = await Promise.all(
  [1, 2, 3].map(doble)
);
console.log(r);
```
+ `[2, 4, 6]`
- `[1, 2, 3]` | `map` aplica `doble` a cada uno.
- `undefined` | `Promise.all` devuelve un array con todos los resultados.
= `map` crea tres promesas y `Promise.all` las convierte en tres valores.
