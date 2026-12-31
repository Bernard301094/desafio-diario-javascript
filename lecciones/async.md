## Lo que tarda no bloquea
JavaScript ejecuta una cosa a la vez, pero cuando algo tarda, como una petición, se deja en segundo plano y el resto del código sigue. La respuesta llega cuando la tarea termina, por eso el orden de ejecución puede diferir.

En el ejemplo se muestra que el `console.log("1. Pido el café")` se ejecuta primero, luego el temporizador de 300 ms se programa y el código continúa con `console.log("2. Me siento")`. Cuando el temporizador termina, se muestra "3. Café listo".

Evita suponer que el código se ejecuta en el mismo orden en que lo escribes; el temporizador se ejecuta en el futuro y no bloquea la línea siguiente.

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
Una promesa es un valor que llegará después. `await` detiene solo la función `async` hasta que la promesa se resuelve. La función `async` siempre devuelve una promesa, aunque devuelvas un número.

En el ejemplo, `esperar` devuelve una promesa que se resuelve después de `ms`. La función `saludar` usa `await esperar(400)` y luego devuelve "¡Hola!". Al llamar `await saludar()`, el código espera a que la promesa se resuelva y asigna el resultado a `texto`.

No uses `await` fuera de una función `async`; eso generará un error de sintaxis. `await` solo funciona dentro de `async`.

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
Cuando una promesa se rechaza, `await` lanza un error que se captura con `try/catch`. Con `fetch`, un 404 no lanza error automáticamente; debes comprobar `respuesta.ok` y lanzar tú mismo.

El ejemplo crea `fetchFalso` que devuelve un objeto con `ok` y `status`. La función `cargar` usa `await fetchFalso(url)` y lanza un error si `!r.ok`. Luego se intenta cargar dos URLs, una válida y otra no, y se captura el error.

Olvidar comprobar `respuesta.ok` puede hacer que tu código siga creyendo que la respuesta es correcta cuando el servidor devuelve un error HTTP.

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
Si varias peticiones no dependen entre sí, lánzalas al mismo tiempo con `Promise.all`. El tiempo total es el de la más lenta y los resultados llegan en el mismo orden en que las pediste.

El ejemplo crea `tarea` que resuelve después de `ms`. Se llama a `Promise.all` con dos tareas, una lenta (400 ms) y otra rápida (100 ms). El resultado es un array con los nombres en el orden de la llamada, no del tiempo de finalización.

Evita usar `await` en cada llamada secuencial si no necesitas el resultado inmediato; eso ralentiza innecesariamente el proceso.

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

## Gana la primera
`Promise.race` termina cuando la primera promesa se resuelve o rechaza. Es útil para establecer límites de tiempo o elegir la respuesta más rápida.

El ejemplo crea dos promesas con `en`: una de 60 ms y otra de 10 ms. `Promise.race` devuelve la que termina primero, "liebre". El resto sigue ejecutándose pero su resultado no se usa.

No confundir `race` con `all`; `race` solo devuelve el primero, el resto se ignora, lo que puede causar fugas de recursos si no se manejan.

```js
const en = (ms, valor) => new Promise(ok =>
  setTimeout(() => ok(valor), ms)
);

const rapido = await Promise.race([
  en(60, "tortuga"),
  en(10, "liebre")
]);
console.log(rapido);
```
> liebre

? ¿En qué se diferencia de `Promise.all`?
+ `all` espera a todas; `race`, a la primera
- `race` cancela las demás | No las cancela: solo deja de escucharlas.
- `all` va una por una | Las dos trabajan con promesas que ya empezaron.
= Con `race` recibes un valor; con `all`, una lista.

## Promesas que ya terminaron
`Promise.resolve(valor)` crea una promesa ya cumplida, y `Promise.reject(error)` una ya rechazada. En una función `async`, `return` y `throw` hacen lo mismo.

El ejemplo define `edad` que devuelve `Promise.resolve` si el nombre está en `guardado` o `Promise.reject` si no. Luego se llama a `edad("ana")` y se captura el error de `edad("leo")` con `try/catch`.

Cuando uses `Promise.resolve` o `Promise.reject`, recuerda que el resultado es una promesa; si la usas dentro de `async`, puedes simplemente `return` o `throw` sin envolver.

```js
const guardado = { ana: 30 };

function edad(nombre) {
  return nombre in guardado
    ? Promise.resolve(guardado[nombre])
    : Promise.reject(new Error("No está"));
}

console.log(await edad("ana"));
try {
  await edad("leo");
} catch (e) {
  console.log(e.message);
}
```
> 30
> No está

? ¿Qué pasa con `await Promise.reject(new Error("x"))`?
+ Lanza el error, y se atrapa con `try`
- Devuelve el error como un valor | Para eso haría falta `Promise.resolve`.
- No pasa nada | Un fallo sin atrapar corta la función.
= `await` convierte el fallo de una promesa en un error normal.

## Error típico: await dentro de forEach
`forEach` no espera a las funciones `async`; llama a todas y sigue. Por eso el código después de `forEach` se ejecuta antes de que termine el bucle.

El ejemplo muestra que `console.log("¿Terminó? No")` se imprime antes de que los `forEach` terminen. Luego se usa `for...of` con `await`, que espera cada iteración antes de continuar.

Para bucles asíncronos, usa `for...of` o `Promise.all` con `map`; evita `forEach` cuando necesitas esperar a cada iteración.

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
