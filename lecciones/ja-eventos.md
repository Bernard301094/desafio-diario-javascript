## Avisar cuando pasa algo
Imagina que una puerta tiene un timbre: la puerta avisa y tú decides qué hacer cuando suena. En programación la *fuente* del evento es la puerta y el *listener* es quien responde. En Java usamos `addEventListener` o métodos similares para registrar esa respuesta.

En el ejemplo se declara `interface Oyente` con el método `alVender`. La clase `Caja` guarda una lista de `Oyente` y, al vender, recorre la lista llamando a `alVender(producto)` para cada uno. Luego se añaden dos listeners con expresiones lambda que imprimen el ticket y actualizan el stock, y se llama a `caja.vender("Pan")`.

Tip: no olvides registrar los listeners antes de que ocurra el evento; si lo haces después, la acción no se ejecutará. Un error común es crear varios listeners idénticos sin necesidad, lo que genera acciones duplicadas.

```java
interface Oyente { void alVender(String producto); }

class Caja {
  private final List<Oyente> oyentes =
    new ArrayList<>();
  void escuchar(Oyente o) { oyentes.add(o); }
  void vender(String producto) {
    for (Oyente o : oyentes) o.alVender(producto);
  }
}

Caja caja = new Caja();
caja.escuchar(p -> System.out.println("Ticket: " + p));
caja.escuchar(p -> System.out.println("Stock -1"));
caja.vender("Pan");
```
> Ticket: Pan
> Stock -1

? ¿Qué sabe `Caja` de los tickets?
+ Nada: solo que hay alguien a quien avisar
- Cómo se imprimen | Eso está en el oyente.
- Cuántos se imprimieron | No los cuenta nadie.
= Se llama patrón observador. Agregar otra reacción no obliga a tocar la caja.

## Una ventana de verdad
Una ventana es como un tablero donde colocas fichas. Swing proporciona los componentes (botones, paneles) que se añaden al tablero y luego escuchan interacciones. Aunque hoy se use más la web o Android, el concepto sigue siendo útil.

El código crea un `JFrame` llamado `ventana` y un `JButton` llamado `boton`. Se registra un `ActionListener` con una lambda que cambia el texto del botón a "¡Vendido!". Después el botón se agrega al sur del `BorderLayout`, se define el tamaño, la operación de cierre y se hace visible la ventana.

Cuidado: siempre llama a `setVisible(true)` después de haber configurado todos los componentes; hacerlo antes puede provocar que la interfaz se dibuje incompleta o que algunos listeners no se activen correctamente.

```java fijo
JFrame ventana = new JFrame("Caja");
JButton boton = new JButton("Vender");
boton.addActionListener(
  e -> boton.setText("¡Vendido!"));

ventana.add(boton, BorderLayout.SOUTH);
ventana.setSize(300, 200);
ventana.setDefaultCloseOperation(
  JFrame.EXIT_ON_CLOSE);
ventana.setVisible(true);
```

? ¿Qué es `e` en la lambda del botón?
+ Un objeto con los datos del evento, como cuál botón fue
- El error que ocurrió | En un `catch` suele llamarse igual, pero esto es un evento.
- El texto del botón | Está dentro de `boton`, no de `e`.
= `BorderLayout` reparte en cinco zonas. Es el papel que en la web cumplen flex y grid.

## Clases dentro de clases
Piensa en una clase interna como una herramienta que siempre lleva contigo la caja de herramientas de la clase externa. Así puede acceder a sus campos, incluso si son privados, sin necesidad de pasar referencias. Si la herramienta no necesita esa caja, la haces `static` para que sea independiente.

En el ejemplo `Lista` tiene una lista privada `datos`. La clase interna `Borrador` accede directamente a `datos` y lo limpia con `clear()`. La clase estática `Regla` contiene el método `vale` que verifica que una cadena no esté vacía. El método `agregar` usa `Regla.vale` antes de añadir a `datos`. Luego se muestra cómo crear un `Borrador` con `l.new Borrador()` y usarlo.

Error típico: crear una clase interna cuando no necesita acceder a los miembros de la clase externa genera una referencia implícita innecesaria, lo que aumenta el consumo de memoria. Usa `static` siempre que la lógica sea independiente.

```java
class Lista {
  private final List<String> datos =
    new ArrayList<>();

  class Borrador {
    void borrarTodo() { datos.clear(); }
  }
  static class Regla {
    static boolean vale(String s) {
      return !s.isBlank();
    }
  }
  void agregar(String s) {
    if (Regla.vale(s)) datos.add(s);
  }
  int cuantos() { return datos.size(); }
}

Lista l = new Lista();
l.agregar("pan");
l.agregar(" ");
System.out.println(l.cuantos());
Lista.Borrador b = l.new Borrador();
b.borrarTodo();
System.out.println(l.cuantos());
```
> 1
> 0

?? ¿Por qué se escribe `l.new Borrador()`?
+ Un `Borrador` siempre pertenece a una `Lista` en particular
- Porque `Borrador` es privada | No lo es: se está usando desde afuera.
- Es lo mismo que `new Borrador()` | Sin una lista, no compila desde aquí.
= `Map.Entry` es un ejemplo conocido de tipo anidado.

## Guardar qué se hizo
Un historial de acciones es como una pila de tarjetas que puedes retirar una a una para deshacer lo último hecho. Cada acción implementa `hacer` y `deshacer`, y al ejecutarla se apila; al deshacer, se desapila y se revierte.

Se define la interfaz `Orden` con los métodos `hacer` y `deshacer`. La clase `Agregar` implementa esa interfaz, añadiendo texto a un `StringBuilder` y removiéndolo al deshacer. En el bucle se crean objetos `Agregar` para cada fragmento, se ejecutan con `hacer()` y se empujan a la pila `hechas`. Luego se llama a `pop().deshacer()` dos veces, eliminando los últimos fragmentos añadidos.

Al diseñar un sistema de deshacer, evita que la pila crezca indefinidamente; establece un límite o limpia acciones que ya no son relevantes para no consumir memoria de forma innecesaria.

```java
interface Orden { void hacer(); void deshacer(); }

class Agregar implements Orden {
  final StringBuilder texto; final String que;
  Agregar(StringBuilder texto, String que) {
    this.texto = texto;
    this.que = que;
  }
  public void hacer() { texto.append(que); }
  public void deshacer() {
    texto.setLength(texto.length() - que.length());
  }
}

StringBuilder t = new StringBuilder();
Deque<Orden> hechas = new ArrayDeque<>();
for (String p : List.of("Hola", ", ", "Ana")) {
  Orden o = new Agregar(t, p);
  o.hacer();
  hechas.push(o);
}
System.out.println(t);
hechas.pop().deshacer();
hechas.pop().deshacer();
System.out.println(t);
```
> Hola, Ana
> Hola

? ¿Por qué se usa una pila?
+ Lo último que se hizo es lo primero que se deshace
- Porque ocupa menos que una lista | El tamaño es parecido: importa el orden.
- Porque ordena las acciones | No ordena nada; respeta cómo llegaron.
= Para «rehacer» alcanza con una segunda pila, donde van las que deshaces.

## Error típico: trabajar en el lugar del aviso
El hilo que dibuja la pantalla es como el chef que muestra la comida; si le pides que haga una tarea larga, la cocina se detiene. Por eso las operaciones lentas deben ejecutarse en otro hilo y, al terminar, actualizar la UI.

El código crea una clase `Pantalla` que imprime texto. Con un `ExecutorService` se lanza una tarea que duerme 20 ms y devuelve "3 pedidos". Mientras tanto, la pantalla muestra "Cargando…" y "Se puede seguir usando". Finalmente, se llama a `datos.get()` que bloquea solo el hilo de la tarea, y luego se muestra el resultado.

Truco: nunca llames a `get()` en el hilo de la UI sin una estrategia de timeout; si la tarea falla o se retrasa mucho, la interfaz se congelará. Usa callbacks o `CompletableFuture` para actualizar la UI de forma asíncrona.

```java
class Pantalla {
  void dibujar(String t) { System.out.println(t); }
}

Pantalla pantalla = new Pantalla();
try (ExecutorService otro =
    Executors.newSingleThreadExecutor()) {
  pantalla.dibujar("Cargando…");
  Future<String> datos = otro.submit(() -> {
    Thread.sleep(20);
    return "3 pedidos";
  });
  pantalla.dibujar("Se puede seguir usando");
  pantalla.dibujar(datos.get());
}
```
> Cargando…
> Se puede seguir usando
> 3 pedidos

? ¿Qué error parecido existe en JavaScript?
+ Un bucle largo congela la página, porque también hay un solo hilo que dibuja
- Ninguno: allí todo es paralelo | Es al revés: casi todo corre en un solo hilo.
- Olvidar un `await` | Es otro problema: usar un dato antes de tiempo.
= En Android es la regla número uno: nada lento en el hilo principal.
