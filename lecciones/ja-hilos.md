## Dos cosas a la vez
Un hilo ejecuta código al mismo tiempo que otro. `start()` lo pone en marcha y `join()` espera a que termine.

En el ejemplo se crea un hilo con una expresión lambda que imprime un mensaje. Se llama a `t.start()` para lanzarlo y luego a `t.join()` para bloquear el hilo principal hasta que el nuevo hilo termine.

Evita usar `join()` dentro de un hilo que ya está esperando a otro, pues puede generar un bloqueo inesperado.

```java
Thread t = new Thread(() -> {
  System.out.println("en otro hilo");
});
t.start();
t.join();
System.out.println("terminó: " + !t.isAlive());
```
> en otro hilo
> terminó: true

? ¿Qué pasa si llamas a `t.run()` en lugar de `t.start()`?
+ Se ejecuta en el mismo hilo, como cualquier método
- Lo mismo | No se crea ningún hilo.
- Da un error | Funciona, y por eso cuesta notar que nada va en paralelo.
= JavaScript tiene un solo hilo y hace turnos. Java puede usar todos los núcleos de verdad.

## Que otro administre los hilos
Crear hilos a mano es caro y difícil de controlar. Un `ExecutorService` tiene unos cuantos y les reparte tareas.

El código crea un `ExecutorService` con dos hilos y envía dos tareas que devuelven enteros. Los `Future` devueltos permiten obtener los resultados con `get()`, que bloquea hasta que la tarea termina.

No olvides cerrar el `ExecutorService` con `try-with-resources` o `shutdown()` para liberar recursos.

```java
try (ExecutorService equipo =
    Executors.newFixedThreadPool(2)) {
  Future<Integer> a = equipo.submit(() -> 20 + 1);
  Future<Integer> b = equipo.submit(() -> 2);
  System.out.println(a.get() * b.get());
}
System.out.println("cerrado");
```
> 42
> cerrado

? ¿Para qué sirve ponerlo en un `try` con paréntesis?
+ Al salir espera las tareas y cierra los hilos
- Para atrapar los errores de las tareas | Esos los lanza `get()`.
- Para que vaya más rápido | No cambia la velocidad.
= Sin cerrarlo, los hilos siguen esperando trabajo y el programa no termina nunca.

## Dos hilos, un dato
`contador++` son tres pasos: leer, sumar y guardar. Si dos hilos leen el mismo valor, uno de los dos aumentos se pierde.

El ejemplo define una clase `Contador` con métodos sincronizados `sumar()` y `valor()`. Se crean dos hilos que llaman a `sumar()` mil veces cada uno, y al final se imprime el valor final.

Si omites `synchronized`, los hilos pueden sobreescribir el valor y perder conteos. Asegúrate de que los métodos críticos estén marcados como `synchronized`.

```java
class Contador {
  private int n = 0;
  synchronized void sumar() { n++; }
  synchronized int valor() { return n; }
}

Contador c = new Contador();
Runnable mil = () -> {
  for (int i = 0; i < 1000; i++) c.sumar();
};
Thread a = new Thread(mil), b = new Thread(mil);
a.start();
b.start();
a.join();
b.join();
System.out.println(c.valor());
```
> 2000

? Sin `synchronized`, ¿qué verías?
+ A veces 2000 y a veces menos, distinto cada vez
- Siempre un error | No hay ningún error: el número está mal y nadie avisa.
- Siempre 1000 | Se pierden algunos, no la mitad exacta.
= Se llama condición de carrera. En tu máquina puede funcionar cien veces y fallar en producción.

## Herramientas que ya lo resuelven
Antes de escribir `synchronized`, busca si ya existe. `AtomicInteger` suma sin perder nada, y `ConcurrentHashMap` acepta varios hilos.

El código muestra un `AtomicInteger` y un `ConcurrentHashMap` usados dentro de un `ExecutorService` con cuatro hilos. Cada hilo incrementa el contador y actualiza el mapa con `merge`.

Evita usar `HashMap` en entornos concurrentes; elige `ConcurrentHashMap` o sincroniza manualmente.

```java
AtomicInteger visitas = new AtomicInteger();
Map<String, Integer> porDia =
  new ConcurrentHashMap<>();

try (ExecutorService e =
    Executors.newFixedThreadPool(4)) {
  for (int i = 0; i < 100; i++) {
    e.execute(() -> {
      visitas.incrementAndGet();
      porDia.merge("lunes", 1, Integer::sum);
    });
  }
}
System.out.println(visitas.get());
System.out.println(porDia);
```
> 100
> {lunes=100}

? ¿Por qué un objeto inmutable se puede compartir sin cuidado?
+ Nadie lo cambia: todos ven siempre lo mismo
- Porque cada hilo recibe una copia | Todos usan el mismo objeto.
- Porque es `static` | No tiene que ver con `static`.
= `String`, los `record` con datos inmutables y `List.of` entran en esa categoría.

## Una lista de trabajos
`Callable<T>` es un trabajo que devuelve algo. Es lo que le das a `submit` cuando escribes `() -> 20 + 1`, y puedes tener una lista de ellos.

Se crea una lista de `Callable<Integer>` y se envía cada una al `ExecutorService`. Los `Future` resultantes se guardan y luego se obtienen con `get()`, imprimiendo cada resultado.

No llames a `get()` inmediatamente después de `submit`, porque bloquearás el hilo principal. Envía todas las tareas primero y luego recoge los resultados.

```java
List<Callable<Integer>> trabajos =
  List.of(() -> 2 + 2, () -> 3 * 3);

try (var equipo = Executors.newFixedThreadPool(2)) {
  List<Future<Integer>> listas = new ArrayList<>();
  for (var t : trabajos) {
    listas.add(equipo.submit(t));
  }
  for (var f : listas) {
    System.out.println(f.get());
  }
}
```
> 4
> 9

? El primer trabajo tarda más que el segundo. ¿En qué orden se imprimen?
+ En el de la lista
- Primero el que termina antes | `get` espera al suyo, aunque otro ya esté listo.
- No se puede saber | Se trabaja en cualquier orden, pero se piden en orden.
= Los `Future` guardan el lugar de cada resultado.

## Error típico: esperarse para siempre
Un hilo tiene la llave A y espera la B. Otro tiene la B y espera la A. Ninguno avanza nunca: es un deadlock.

El ejemplo muestra dos bloques `synchronized` anidados en orden inverso, lo que provoca un deadlock. En la red, se ilustra un cliente HTTP que bloquea al esperar la respuesta.

Para evitar deadlocks, adquiere siempre los recursos en el mismo orden o usa un único bloqueo.

```java fijo
// Hilo 1                // Hilo 2
synchronized (caja) {    synchronized (deposito) {
  synchronized (deposito) {  synchronized (caja) {
    // …                       // …
  }                          }
}                        }

// Y en la red, lo mismo pero más simple:
var cliente = HttpClient.newHttpClient();
var pedido = HttpRequest.newBuilder(
  URI.create("https://ejemplo.com")).build();
String texto = cliente.send(pedido,
  HttpResponse.BodyHandlers.ofString()).body();
```

? Tu programa se queda quieto, sin error y sin usar el procesador. ¿Qué sospechas?
+ Un deadlock, o un hilo esperando algo que no va a llegar
- Un bucle infinito | Ese usaría el procesador al máximo.
- Que terminó | Si hubiera terminado, volverías a la terminal.
= `jstack` muestra qué hace cada hilo, y hasta dice «Found one Java-level deadlock».
