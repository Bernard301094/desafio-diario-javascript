## El servidor no puede llamar
En HTTP siempre pregunta el navegador. Si un amigo te escribe, el servidor lo sabe, pero no tiene cómo avisarte: hay que esperar la próxima pregunta.

La solución más simple es preguntar cada tanto. Funciona, pero casi todas las respuestas son «nada nuevo».

```js
const servidor = { mensajes: ["hola"] };
let vistos = 0;

function preguntar() {
  const nuevos = servidor.mensajes.slice(vistos);
  vistos = servidor.mensajes.length;
  console.log(nuevos.length ? nuevos : "nada nuevo");
}

preguntar();
preguntar();
servidor.mensajes.push("¿vienes?");
preguntar();
```
> ["hola"]
> nada nuevo
> ["¿vienes?"]

?? ¿Para qué sirve `vistos`?
+ Para pedir solo lo que falta
- Para contar cuántas veces preguntó | Cuenta mensajes, no preguntas.
- Para saber si hay conexión | No mira la conexión.
= En una API real va en la dirección: `/mensajes?desde=12`.

## Esperar con la pregunta abierta
Un truco mejor: el servidor no contesta «nada nuevo», sino que deja el pedido esperando hasta que haya algo. Apenas llega la respuesta, se vuelve a preguntar. Se llama *long polling*.

Se pone un límite, porque un pedido abierto demasiado tiempo se corta solo.

```js
let avisar = null;
const pedirCambios = () => new Promise(ok => {
  const limite = setTimeout(() => ok(null), 50);
  avisar = dato => { clearTimeout(limite); ok(dato); };
});

setTimeout(() => avisar("mensaje nuevo"), 20);
console.log(await pedirCambios());
console.log(await pedirCambios());
```
> mensaje nuevo
> null

?? ¿Qué hace el navegador al recibir `null`?
+ Vuelve a preguntar enseguida
- Muestra un error | No falló nada: solo pasó el tiempo sin novedades.
- Deja de preguntar | Se perdería todo lo que llegue después.
= `null` significa «sigue esperando». El aviso llega al instante y casi sin pedidos inútiles.

## Una línea abierta: WebSocket
Con `WebSocket` se abre una sola conexión y los dos lados mandan mensajes cuando quieren. Es lo que usan los chats y los juegos.

Tiene cuatro eventos: `open`, `message`, `error` y `close`. Solo viajan textos o bytes: los objetos, como JSON.

```js fijo
const canal = new WebSocket("wss://chat.com/sala");

canal.addEventListener("open", () => {
  canal.send(JSON.stringify({
    tipo: "mensaje", texto: "hola"
  }));
});

canal.addEventListener("message", e => {
  const dato = JSON.parse(e.data);
  if (dato.tipo === "mensaje") mostrar(dato.texto);
});
```

?? ¿Por qué `send` está dentro de `open`?
+ Antes de abrirse, mandar algo da un error
- Porque se manda una sola vez | Después puedes mandar cuanto quieras.
- Para que el mensaje llegue primero | El problema no es el orden: es que todavía no hay conexión.
= Conectar lleva un momento. Lo que se escriba antes hay que guardarlo y mandarlo al abrir.

## Volver a conectar
La conexión se va a cortar: el teléfono cambia de red, el servidor se reinicia. En `close` se vuelve a intentar, esperando cada vez más para no saturar.

```js
function espera(intento) {
  const base = 500 * 2 ** intento;
  return Math.min(base, 30_000);
}

for (const intento of [0, 1, 2, 3, 10]) {
  console.log(espera(intento));
}
```
> 500
> 1000
> 2000
> 4000
> 30000

? Un servidor se reinicia y tenía mil personas conectadas. ¿Qué conviene agregar a la espera?
+ Un poco de azar, para que no vuelvan todas en el mismo instante
- Nada, con esperar alcanza | Todas se cortaron a la vez: con la misma cuenta, volverían a la vez.
- Un límite de un solo intento | Quien perdió la red un minuto quedaría desconectado.
= Con `base * Math.random()` se reparten solas en el tiempo.

## Solo escuchar: EventSource
Si los datos van en un solo sentido, del servidor hacia ti, alcanza con *Server-Sent Events*. Es un pedido normal que no termina, y `EventSource` vuelve a conectarse solo.

Sirve para precios, notificaciones o la respuesta de una IA que aparece de a poco.

```js fijo
const precios = new EventSource("/precios");

precios.addEventListener("message", e => {
  const { producto, valor } = JSON.parse(e.data);
  actualizar(producto, valor);
});
```

? Haces un juego de dos personas en el que cada toque cuenta. ¿Qué usas?
+ `WebSocket`, porque los dos lados mandan todo el tiempo
- `EventSource` | Solo recibe: cada jugada sería otro pedido aparte.
- Preguntar cada 5 segundos | Verías la jugada del otro con mucho retraso.
= Para una notificación de vez en cuando, en cambio, `EventSource` es más simple.

## Otro hilo: Web Worker
Un `Worker` ejecuta un archivo en otro hilo. La página sigue respondiendo mientras él calcula, y se hablan con mensajes, igual que con un servidor.

No puede tocar la página: recibe datos y devuelve datos. En esta app, tu código corre en uno.

```js fijo
// pagina.js
const obrero = new Worker("cuentas.js");
obrero.postMessage({ hasta: 5_000_000 });
obrero.addEventListener("message", e => {
  salida.textContent = e.data;
});

// cuentas.js
self.addEventListener("message", e => {
  self.postMessage(sumarPrimos(e.data.hasta));
});
```

? Un cálculo de 4 segundos congela la página. ¿Qué logra pasarlo a un Worker?
+ Tarda lo mismo, pero la página sigue respondiendo
- Tarda la mitad | Un solo hilo trabaja igual de rápido en otro lugar.
- Nada, si no usas `async` | Es otro hilo de verdad: no depende de `async`.
= Lo que mejora es lo que siente la persona. Para acabar antes, habría que repartir el trabajo entre varios.
