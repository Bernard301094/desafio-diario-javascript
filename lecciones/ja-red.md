## Dos programas que hablan
Imagina que la dirección IP es la ubicación de una casa y el puerto la habitación donde alguien te espera. Un `Socket` actúa como la puerta que abre esa habitación, permitiendo leer y escribir datos como si fueran papel. En el ejemplo se crea un `Socket` a `localhost` en el puerto 5000 y, usando `BufferedReader`, se lee una línea del flujo de entrada para imprimirla. No olvides cerrar el recurso con `try‑with‑resources`; si lo omites, el socket quedará abierto y consumirá recursos.

El código abre el socket, envuelve su `InputStream` en un `InputStreamReader` con codificación UTF‑8 y luego en un `BufferedReader`. `readLine()` espera hasta que llegue una línea terminada en salto de línea. Si el servidor nunca envía nada, el hilo se quedará bloqueado.

```java fijo
try (var socket = new Socket("localhost", 5000);
     var entrada = new BufferedReader(
       new InputStreamReader(
         socket.getInputStream(), UTF_8))) {
  System.out.println(entrada.readLine());
}
```

? Un servidor web y uno de correo están en la misma computadora. ¿Cómo sabe cada mensaje a cuál va?
+ Por el puerto: cada programa atiende el suyo
- Por la dirección | Es la misma para los dos.
- Por el nombre del archivo | La conexión no sabe nada de archivos.
= Por costumbre, la web usa el 443 y Postgres, el 5432. Tu programa puede elegir uno libre.

## Atender a quien llega
Piensa en `ServerSocket` como una oficina de recepción que espera a que alguien toque la puerta. `accept()` es el guardia que no avanza hasta que alguien llama, y cuando lo hace entrega un nuevo `Socket` para conversar con esa persona. En el ejemplo, el servidor abre el puerto 5000, entra en un bucle infinito y, por cada cliente aceptado, crea un `PrintWriter` con autoflush (`true`) para enviar inmediatamente la línea del consejo del día.

Dentro del `try‑with‑resources` se crea `cliente` y `salida`. `PrintWriter.println` escribe la cadena y, gracias al autoflush, la envía sin esperar a que el buffer se llene. Un error frecuente es olvidar el `true`, lo que hace que los mensajes se acumulen y el cliente no reciba nada a tiempo.

```java fijo
try (var servidor = new ServerSocket(5000)) {
  while (true) {
    try (var cliente = servidor.accept();
         var salida = new PrintWriter(
           cliente.getOutputStream(), true, UTF_8)) {
      salida.println(consejoDelDia());
    }
  }
}
```

?? Alguien se conecta y tarda un minuto en irse. ¿Qué pasa con los demás?
+ Esperan: este servidor atiende de a uno
- Se les responde a la vez | Hay un solo hilo, y está ocupado.
- Se les corta la conexión | Quedan en una fila hasta el próximo `accept()`.
= Para atender a varios, cada conexión va en su propio hilo.

## Un hilo por persona
Cuando muchos clientes llegan, cada uno necesita su propio asistente. Un hilo separado se encarga de atender a cada cliente, y los hilos virtuales de Java 21 son tan ligeros que puedes crear miles sin sobrecargar la máquina. En el ejemplo se usa `Executors.newVirtualThreadPerTaskExecutor()` para lanzar una tarea por cada `Socket` aceptado.

El bucle principal acepta un cliente y lo pasa a `equipo.submit(() -> atender(cliente))`. La lambda llama a un método `atender` que manejará la conversación. Un error típico es reutilizar la misma variable `cliente` fuera del bucle; siempre pasa la referencia correcta a la tarea.

```java fijo
try (var servidor = new ServerSocket(5000);
     var equipo = Executors
       .newVirtualThreadPerTaskExecutor()) {
  while (true) {
    Socket cliente = servidor.accept();
    equipo.submit(() -> atender(cliente));
  }
}
```

? Todos los hilos agregan mensajes a la misma lista. ¿Qué lista conviene?
+ Una preparada para varios hilos, como `CopyOnWriteArrayList`
- Un `ArrayList` | Dos hilos a la vez pueden perder mensajes o romperlo.
- Una lista por hilo | Entonces nadie vería los mensajes de los demás.
= Es el mismo problema de los hilos que comparten datos: aquí aparece solo.

## Ponerse de acuerdo: el protocolo
Un protocolo es como un idioma compartido: define cómo estructurar cada mensaje para que ambos lados entiendan. Aquí se usa una línea con una orden, un espacio y el resto del contenido. El método `responder` separa la línea, interpreta la orden y devuelve una respuesta adecuada.

`String[] partes = linea.strip().split(" ", 2)` corta la línea en máximo dos trozos; la primera es la orden y la segunda, el argumento. Luego, con `switch`, se elige la respuesta. Un error común es no validar que `partes` tenga al menos un elemento, lo que provocaría `ArrayIndexOutOfBoundsException` si la línea está vacía.

```java
static String responder(String linea) {
  String[] partes = linea.strip().split(" ", 2);
  String resto = partes.length > 1 ? partes[1] : "";
  return switch (partes[0].toUpperCase()) {
    case "HOLA" -> "OK Bienvenido, " + resto;
    case "HORA" -> "OK 10:30";
    case "SALIR" -> "OK Hasta luego";
    default -> "ERROR No conozco esa orden";
  };
}

System.out.println(responder("hola Ana María"));
System.out.println(responder("HORA"));
System.out.println(responder("borrar todo"));
```
> OK Bienvenido, Ana María
> OK 10:30
> ERROR No conozco esa orden

?? ¿Para qué está el 2 en `split(" ", 2)`?
+ Para cortar solo en el primer espacio
- Para ignorar las palabras después de la segunda | No las tira: quedan juntas en la segunda parte.
- Porque el mensaje tiene dos palabras | Puede tener muchas más, como «Ana María».
= HTTP funciona igual: `GET /inicio HTTP/1.1` es una línea con tres partes.

## Pedir una página
Para consumir una API no necesitas montar sockets manualmente; `HttpClient` se encarga de la conexión, los encabezados y el cifrado HTTPS. Es similar a `fetch` en JavaScript. En el ejemplo se crea un cliente, se construye una petición GET a una URL, se fija un timeout y se especifica que se acepta JSON.

`cliente.send(pedido, HttpResponse.BodyHandlers.ofString())` devuelve la respuesta completa como cadena. Después se verifica `statusCode()` para asegurarse de que fue 200 antes de usar el cuerpo. Un error frecuente es asumir que cualquier código distinto de 200 lanza excepción; debes comprobarlo explícitamente.

```java fijo
var cliente = HttpClient.newHttpClient();
var pedido = HttpRequest.newBuilder(
    URI.create("https://api.tienda.com/productos"))
  .timeout(Duration.ofSeconds(5))
  .header("Accept", "application/json")
  .build();

var respuesta = cliente.send(
  pedido, HttpResponse.BodyHandlers.ofString());

if (respuesta.statusCode() == 200) {
  System.out.println(respuesta.body());
}
```

? ¿Qué hace `sendAsync` en lugar de `send`?
+ Devuelve un `CompletableFuture` y sigue sin esperar
- Manda el pedido dos veces | Lo manda una vez; cambia quién espera.
- Lo manda sin cifrar | El cifrado depende de la dirección, no del método.
= Es el equivalente a una promesa: sirve para pedir varias cosas a la vez.

## Quién está conectado
Un servidor que mantiene varias personas conectadas necesita una tabla para saber quién está dónde. Un `ConcurrentHashMap` actúa como una libreta segura que varios hilos pueden leer y escribir sin colisiones. En el ejemplo se guarda un nombre y un número de sala, y se usan `containsKey` y `containsValue` para consultar.

`new ConcurrentHashMap<>()` permite operaciones simultáneas sin bloquear todo el mapa. Cada hilo puede añadir o eliminar entradas sin interferir. Un error típico es usar un `HashMap` normal, lo que provocaría `ConcurrentModificationException` cuando varios hilos lo modifican a la vez.

```java
Map<String, Integer> sala =
  new ConcurrentHashMap<>();
sala.put("ana", 1);
sala.put("leo", 2);

System.out.println(sala.containsKey("ana"));
System.out.println(sala.containsValue(9));

sala.remove("ana");
System.out.println(sala.containsKey("ana"));
```
> true
> false
> false

? ¿Cuál de las dos responde al instante, aunque haya miles?
+ `containsKey`
- `containsValue` | Tiene que revisar los valores uno por uno.
- Tardan lo mismo | El mapa está organizado por clave, no por valor.
= Pon como clave aquello por lo que vas a preguntar.

## Error típico: esperar para siempre
Si el otro extremo deja de responder, `readLine()` se queda esperando indefinidamente, bloqueando el hilo. Por eso se usa `setSoTimeout` para limitar el tiempo de espera. En el ejemplo se fija 30 000 ms y luego se lee línea a línea hasta que `readLine()` devuelve `null`, indicando cierre del socket.

El bucle `while ((linea = entrada.readLine()) != null)` procesa cada mensaje y responde con `salida.println`. Cuando el cliente cierra la conexión, `readLine()` devuelve `null` y el bucle termina. Un error habitual es confundir `null` con una cadena vacía; una línea vacía sigue siendo `""`, no `null`.

```java fijo
socket.setSoTimeout(30_000);

String linea;
while ((linea = entrada.readLine()) != null) {
  salida.println(responder(linea));
}
System.out.println("Se fue");
```

? El otro lado mandó «hola» sin un salto de línea al final. ¿Qué hace `readLine()`?
+ Sigue esperando el fin de la línea
- Devuelve «hola» | Todavía no sabe si la línea terminó.
- Devuelve `null` | Eso es solo cuando se cierra la conexión.
= Con `println` el salto va incluido. Con `print`, los dos lados pueden quedarse esperándose.
