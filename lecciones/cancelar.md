## La respuesta que llega tarde
Buscas «ja» y enseguida «java». Son dos pedidos, y nada asegura que lleguen en orden: si el primero tarda más, su respuesta vieja tapa la nueva.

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
`AbortController` tiene dos partes: `signal`, que le das a quien trabaja, y `abort()`, que avisa que ya no hace falta.

`fetch` acepta la señal. Al cancelar, su promesa se rechaza con un error que se llama `AbortError`.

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
Para un buscador, cada búsqueda cancela la que estaba en marcha. Así solo puede ganar la última.

Aquí `pedir` imita a `fetch`: tarda y escucha la señal.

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
`AbortSignal.timeout(ms)` da una señal que se cancela sola. El error se llama `TimeoutError`, así puedes distinguir «tardó mucho» de «lo cancelaste».

`AbortSignal.any` junta varias: se cancela con la primera que lo haga.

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
La señal no es solo para `fetch`. En una tarea larga, `signal.throwIfAborted()` lanza el error si ya se canceló. Llámalo entre una parte y otra.

`addEventListener` también acepta `signal`: al cancelar, se quitan solos todos los que la usaron.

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
Si apagas «Cargando…» solo cuando todo sale bien, un error o una cancelación lo dejan encendido. `finally` corre en los tres casos.

Pero cuidado: si cancelaste porque empezó otra búsqueda, el que gira ya es el de la nueva.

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
