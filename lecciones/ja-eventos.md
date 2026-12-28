## Avisar cuando pasa algo
Una pantalla no sabe cuándo vas a tocar un botón. Por eso funciona al revés: tú le dejas un objeto con el método que hay que llamar, y ella lo llama cuando ocurre.

El que avisa es la fuente; el que escucha, el listener. Es `addEventListener`.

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
Java trae Swing para hacer ventanas. En la app no se puede ver, pero la idea es la misma: se crean los componentes, se agregan y se escuchan.

Hoy la mayoría de las pantallas se hacen en la web o en Android, y Java queda en el servidor.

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
Un oyente suele necesitar los datos de la pantalla. Una clase interna los puede usar directamente, aunque sean privados.

Si no los necesita, ponle `static`: no queda atada a ningún objeto de la de afuera.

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
Si cada acción es un objeto con `hacer` y `deshacer`, el botón «Deshacer» es una pila. Es la base de cualquier editor.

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
El hilo que avisa es el que dibuja la pantalla. Si en el oyente haces algo lento, como llamar a un servidor, todo se congela hasta que termine.

Lo lento va a otro hilo, y al volver se actualiza la pantalla.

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
