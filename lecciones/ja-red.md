## Dos programas que hablan
Para conectar dos programas hacen falta una dirección y un puerto: la dirección dice qué computadora y el puerto, qué programa de esa computadora. Los puertos van del 0 al 65535; los primeros 1024 están reservados.

Un `Socket` es la conexión. Una vez abierta, se lee y se escribe como en un archivo.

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
Del otro lado, un `ServerSocket` espera en un puerto. `accept()` se queda quieto hasta que alguien se conecta y devuelve un `Socket` para hablar con esa persona.

`PrintWriter` con `true` manda cada línea enseguida, sin juntarlas.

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
Se deja un hilo aceptando conexiones y cada una se atiende aparte. Desde Java 21, los hilos virtuales son tan livianos que puedes tener miles.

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
La red solo lleva letras. Los dos lados tienen que acordar cómo se escriben los mensajes: eso es un protocolo.

Uno simple: una línea por mensaje, con la orden, un espacio y el resto. Lo que llega de la red puede ser cualquier cosa, así que se revisa.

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
Para hablar con una API no hace falta manejar sockets. `HttpClient` viene con Java y se ocupa de la conexión, las cabeceras y `https`.

Igual que con `fetch`, un 404 no lanza ningún error: revisa `statusCode()`.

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
Un servidor suele guardar a cada persona en un `Map`: el nombre como clave y su salida como valor. `containsKey` dice si un nombre ya está usado, y `containsValue`, si ya está ese valor.

Como cada conexión va en su hilo, se usa `ConcurrentHashMap`, preparado para que varios lo toquen a la vez.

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
Si el otro lado deja de responder sin cerrar, `readLine()` se queda esperando y ese hilo no vuelve. Pon siempre un límite con `setSoTimeout`.

Y recuerda que `readLine()` da `null` cuando el otro cerró: no es un texto vacío.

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
