## El servidor no puede llamar
En HTTP tradicional el navegador tiene que preguntar siempre, como si esperara a que el camarero te traiga la cuenta cada vez que la necesitas. Esa espera constante genera mucho tráfico y respuestas vacías. La solución más simple es preguntar a intervalos, aunque la mayoría de las veces no haya nada nuevo.

El código crea un objeto `servidor` con un arreglo `mensajes`. La variable `vistos` lleva la cuenta de cuántos mensajes ya se mostraron. Cada vez que `preguntar()` se llama, extrae los nuevos mensajes con `slice(vistos)`, actualiza `vistos` y muestra los nuevos o la cadena "nada nuevo". Después de dos llamadas se agrega "¿vienes?" y se vuelve a preguntar, mostrando el nuevo mensaje.

Tip: no olvides actualizar siempre el contador (`vistos`) después de leer; si lo omites volverás a imprimir los mismos datos una y otra vez, creando bucles infinitos.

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
Imagina que el servidor mantiene la puerta abierta hasta que alguien toque el timbre; eso es *long polling*. En lugar de responder inmediatamente con "nada", la petición queda suspendida hasta que hay algo nuevo. El código muestra una función que devuelve una promesa que se resuelve cuando llega un dato o cuando se alcanza un límite de tiempo.

La variable `avisar` se asigna a una función que, cuando se llama con un dato, cancela el `setTimeout` y resuelve la promesa. Si el tiempo se agota, la promesa se resuelve con `null`. Luego se simula la llegada de un mensaje con `setTimeout` y se llama a `avisar("mensaje nuevo")` antes de que expire el límite.

Cuidado: si el servidor nunca envía datos, la promesa se resolverá con `null`. Debes manejar ese caso para no mostrar mensajes vacíos o errores inesperados.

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
Con `WebSocket` se abre una sola conexión y los dos lados pueden enviar mensajes cuando quieran. El código crea un `canal` apuntando a un servidor y, cuando el evento `open` se dispara, envía un objeto JSON con tipo "mensaje" y texto "hola".

Cuando llega un mensaje, el evento `message` parsea `e.data` y, si el tipo es "mensaje", llama a la función `mostrar` con el texto. Así se reciben y muestran los mensajes en tiempo real sin recargar la página.

Tip: recuerda que `WebSocket` solo transmite texto o bytes; si necesitas enviar objetos, conviértelos a JSON antes de enviar y parsea al recibir.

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
La conexión puede romperse por cambios de red o reinicios del servidor. En el evento `close` se suele intentar reconectar, esperando cada vez más para evitar saturar el servidor. El código muestra una función `espera` que calcula el tiempo de espera exponencialmente, con un máximo de 30 000 ms.

El bucle `for` imprime los tiempos de espera para distintos intentos, demostrando cómo crecen y se limitan. Al reconectar, usarías ese valor para retrasar la siguiente conexión y así evitar picos de tráfico.

Evita usar un retraso fijo; la exponencial ayuda a distribuir la carga y a no sobrecargar el servidor cuando hay muchos clientes intentando reconectar al mismo tiempo.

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
Cuando los datos solo van del servidor al cliente, basta con *Server‑Sent Events*. El código crea un `EventSource` apuntando a `/precios` y, al recibir un `message`, actualiza la UI con el nuevo valor.

El `EventSource` mantiene la conexión abierta y se reconecta automáticamente si se pierde, por lo que no necesitas lógica adicional para reconexión. Es ideal para precios, notificaciones o respuestas de IA que aparecen poco a poco.

Cuidado: los navegadores más antiguos no soportan `EventSource`. Si necesitas compatibilidad, considera usar un polyfill o una alternativa basada en polling.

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
Un `Worker` ejecuta código en un hilo separado, liberando al hilo principal para seguir respondiendo. En el ejemplo, la página crea un `Worker` con `cuentas.js` y envía un mensaje con el límite de cálculo.

El `Worker` escucha el evento `message`, calcula la suma de primos hasta el número recibido y devuelve el resultado con `postMessage`. La página recibe el resultado y lo muestra en `salida.textContent`.

Tip: los `Worker` no pueden acceder al DOM directamente. Si necesitas actualizar la UI, envía los datos de vuelta al hilo principal y haz la actualización allí.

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
