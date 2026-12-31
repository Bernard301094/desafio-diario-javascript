## La respuesta que llega tarde
El orden de llegada de las respuestas no se controla; si una petición tarda más, su resultado viejo puede sobreescribir el nuevo. El ejemplo muestra dos búsquedas con demoras distintas y cómo el resultado final depende de la última que termine.

En el código, `buscar("ja", 40)` y `buscar("java", 10)` se ejecutan simultáneamente. Cada llamada espera su `demora` y luego asigna a `pantalla`. Al final, `console.log(pantalla)` muestra el resultado de la petición que terminó último.

Evita suponer que las respuestas llegarán en el mismo orden en que se iniciaron; siempre verifica la respuesta antes de usarla.

```js
const esperar = ms => new Promise(
  ok => setTimeout(ok, ms)
);
let pantalla = "";

async function buscar(texto, demora) {
  await esperar(demora);
  pantalla = "resultados de " + texto;
}

buscar("ja", 40);
buscar("java", 10);
await esperar(60);
console.log(pantalla);
```
> resultados de ja

?? ¿Por qué la pantalla muestra lo viejo?
+ La última respuesta en llegar es la que queda
- Porque el segundo pedido falló | Llegó bien, y primero. Después lo taparon.
- Porque las promesas van en orden | Cada una termina cuando le toca, sin mirar a las demás.
= Escribiste bien los dos pedidos. El error está en no tener en cuenta el orden de llegada.

## Un botón de cancelar
`AbortController` permite cancelar una operación. `signal` se pasa a la función que trabaja y `abort()` indica que ya no es necesaria. Cuando se cancela, la promesa se rechaza con `AbortError` que puedes capturar y tratar como un caso normal.

El ejemplo crea un `control`, añade un listener al botón que llama a `control.abort()`. Luego intenta hacer `fetch` con `signal: control.signal`. Si se aborta, el `catch` verifica `e.name === "AbortError"` y muestra "Cancelado".

No confundir `AbortError` con otros errores: es una señal de cancelación, no un fallo de red. Maneja el caso por separado.

```js fijo
const control = new AbortController();

boton.addEventListener("click", () => {
  control.abort();
});

try {
  const r = await fetch("/informe", {
    signal: control.signal
  });
  mostrar(await r.json());
} catch (e) {
  if (e.name === "AbortError") aviso("Cancelado");
  else throw e;
}
```

?? ¿Por qué se mira `e.name`?
+ Cancelar no es un fallo: solo los demás errores merecen un aviso de error
- Porque `fetch` lanza siempre `AbortError` | Sin conexión lanza `TypeError`.
- Para volver a intentarlo | Lo canceló la persona: no quiere otro intento.
= Lo cancelado a propósito no se muestra como un problema.

## Cancelar el anterior
Para un buscador, cada nueva búsqueda cancela la anterior. Así solo la última puede ganar. El código muestra cómo crear un nuevo `AbortController` y abortar el anterior antes de iniciar la siguiente petición.

En `buscar`, se llama `control?.abort()` para cancelar la búsqueda previa, luego se crea un nuevo `control`. La función `pedir` simula `fetch`, escucha `signal.addEventListener("abort")` y rechaza con `signal.reason` si se aborta.

Evita crear múltiples controladores sin abortar el anterior; eso generaría peticiones concurrentes y resultados inesperados.

```js
const pedir = (texto, ms, signal) =>
  new Promise((ok, no) => {
    setTimeout(() => ok("datos de " + texto), ms);
    signal.addEventListener("abort", () =>
      no(signal.reason)
    );
  });

let control;
async function buscar(texto, ms) {
  control?.abort();
  control = new AbortController();
  try {
    console.log(await pedir(texto, ms, control.signal));
  } catch (e) {
    console.log(texto, "→", e.name);
  }
}

buscar("ja", 40);
await buscar("java", 10);
```
> ja → AbortError
> datos de java

?? ¿Por qué se crea un control nuevo cada vez?
+ Uno cancelado queda cancelado para siempre
- Para poder cancelar los dos juntos | Con un control nuevo se cancela solo el anterior.
- Porque `abort` lo borra | No lo borra: queda marcado como cancelado.
= Con un control usado, el pedido siguiente fallaría sin haber empezado.

## Un límite de tiempo
`AbortSignal.timeout(ms)` genera una señal que se cancela automáticamente después de `ms` milisegundos, lanzando `TimeoutError`. `AbortSignal.any` combina varias señales y se cancela con la primera que lo haga.

El ejemplo crea una promesa que escucha `signal.addEventListener("abort")` y la rechaza con `signal.reason`. Luego se llama a `await esperar(AbortSignal.timeout(20))` y se captura el error, mostrando su nombre.

Recuerda que el error devuelto es `TimeoutError`; úsalo para diferenciar entre un tiempo de espera y una cancelación manual.

```js
const esperar = signal => new Promise((ok, no) => {
  signal.addEventListener("abort", () =>
    no(signal.reason)
  );
});

try {
  await esperar(AbortSignal.timeout(20));
} catch (e) {
  console.log(e.name);
}
```
> TimeoutError

? ¿Cuánto espera `fetch` si no le pones un límite?
+ Depende del navegador: puede ser más de un minuto
- 5 segundos | No tiene un límite tan corto por su cuenta.
- Nada, falla al instante | Solo falla enseguida si no hay ninguna conexión.
= Con una conexión que va y viene, un límite propio evita dejar a la persona mirando un círculo que gira.

## Tu función también puede escuchar
Las señales no son exclusivas de `fetch`. Puedes usar `signal.throwIfAborted()` dentro de bucles largos para lanzar el error si ya se canceló. También puedes usar `addEventListener` directamente en la señal para que todos los listeners se quiten al abortar.

En el ejemplo, `procesar` itera sobre fotos, llama a `signal.throwIfAborted()` antes de cada pausa. Si el controlador aborta, la función lanza el error y el `catch` lo captura. Los listeners se eliminan automáticamente.

Evita llamar `throwIfAborted()` en cada iteración si la tarea es muy rápida; solo úsalo cuando la operación sea costosa o haya múltiples etapas.

```js
const pausa = () => new Promise(
  ok => setTimeout(ok, 10)
);

async function procesar(fotos, signal) {
  for (const foto of fotos) {
    signal.throwIfAborted();
    await pausa();
    console.log("lista", foto);
  }
}

const control = new AbortController();
setTimeout(() => control.abort(), 25);
try {
  await procesar(["a", "b", "c", "d", "e"],
    control.signal);
} catch (e) {
  console.log(e.name);
}
```
> lista a
> lista b
> lista c
> AbortError

?? La señal llegó mientras procesaba la tercera. ¿Por qué la terminó?
+ Solo se comprueba entre una foto y la siguiente
- Porque `abort` tarda 10 milisegundos | Marca la señal al instante.
- Porque ya estaba guardada | No se había guardado: se dejó terminar.
= Cancelar es un pedido, no un corte. Tú eliges los puntos donde se puede parar sin dejar nada a medias.

## Error típico: el círculo que gira para siempre
Si solo detienes la indicación de carga cuando todo sale bien, un error o cancelación deja el spinner encendido. `finally` se ejecuta siempre, cerrando la carga incluso en errores o cancelaciones. Pero si cancelas porque empezó otra búsqueda, el spinner de la nueva ya estaba activo.

El código muestra `cargar` que activa `cargando`, intenta ejecutar `tarea`, y en `finally` desactiva `cargando`. Cuando la tarea lanza un error, el `finally` aún se ejecuta y evita que el spinner quede activado.

No olvides que `finally` se ejecuta también cuando la tarea se aborta; asegúrate de que el estado de UI refleje la búsqueda activa más reciente.

```js
let cargando = false;

async function cargar(tarea) {
  cargando = true;
  try {
    return await tarea();
  } catch (e) {
    return "error: " + e.message;
  } finally {
    cargando = false;
  }
}

console.log(await cargar(async () => "datos"), cargando);
console.log(await cargar(async () => {
  throw new Error("sin conexión");
}), cargando);
```
> datos false
> error: sin conexión false

? En un buscador, la primera búsqueda se canceló porque empezó otra. ¿Qué debe hacer su `finally`?
+ Apagar «Cargando…» solo si su control sigue siendo el último
- Apagarlo siempre | Lo apagaría mientras la segunda todavía espera.
- Nada, nunca | Entonces la última búsqueda tampoco lo apagaría.
= Se compara el control propio con el actual: `if (control === mio) cargando = false`.
