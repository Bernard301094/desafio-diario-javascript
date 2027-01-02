## Clases a medio hacer
Una clase marcada como `abstract` funciona como un borrador: contiene atributos y métodos comunes, pero deja algunos sin cuerpo para que sus subclases los completen. Así, `Envio` define `peso` y el método `resumen`, mientras que `costo` queda sin implementación, obligando a `Normal` y `Urgente` a especificarlo.

En el ejemplo, `Normal` hereda de `Envio` y define `costo` como `peso * 2`. `Urgente` lo hace como `10 + peso * 3`. Cada instancia llama a `resumen()`, que a su vez invoca el `costo()` concreto, produciendo `2.0 kg: $4.0` y `2.0 kg: $16.0`.

Tip: nunca intentes instanciar una clase `abstract` con `new`; siempre crea una subclase concreta que implemente los métodos abstractos, de lo contrario el compilador mostrará error.

```java
abstract class Envio {
  double peso;
  Envio(double peso) { this.peso = peso; }

  abstract double costo();

  String resumen() {
    return peso + " kg: $" + costo();
  }
}
class Normal extends Envio {
  Normal(double peso) { super(peso); }
  double costo() { return peso * 2; }
}
class Urgente extends Envio {
  Urgente(double peso) { super(peso); }
  double costo() { return 10 + peso * 3; }
}

System.out.println(new Normal(2).resumen());
System.out.println(new Urgente(2).resumen());
```
> 2.0 kg: $4.0
> 2.0 kg: $16.0

? ¿Por qué no se puede escribir `new Envio(2)`?
+ No sabría qué responder a `costo()`
- Porque su constructor es privado | No lo es: las subclases lo usan.
- Porque no tiene campos | Tiene `peso`.
= La parte común se escribe una vez, y lo que cambia queda como un hueco obligatorio.

## Un contrato
Una `interface` es como un acuerdo escrito: enumera los métodos que una clase debe ofrecer, sin decir cómo los realiza. La clase declara que cumple el contrato usando `implements`, y puede hacerlo junto a otras interfaces sin problemas.

En el código, `Notificador` declara `avisar(String)`. `PorCorreo` y `PorTelefono` implementan ese método mostrando el mensaje por consola con prefijos distintos. `Tienda` recibe cualquier `Notificador` y llama a `avisar`, por lo que funciona tanto con correo como con SMS, generando las dos líneas esperadas.

Error frecuente: olvidar declarar el método como `public` en la clase que implementa la interfaz; si el modificador es más restrictivo, el compilador rechaza la implementación.

```java
interface Notificador {
  void avisar(String mensaje);
}
class PorCorreo implements Notificador {
  public void avisar(String m) {
    System.out.println("Correo: " + m);
  }
}
class PorTelefono implements Notificador {
  public void avisar(String m) {
    System.out.println("SMS: " + m);
  }
}
class Tienda {
  private final Notificador notificador;
  Tienda(Notificador n) { notificador = n; }
  void vender() { notificador.avisar("Vendido"); }
}

new Tienda(new PorCorreo()).vender();
new Tienda(new PorTelefono()).vender();
```
> Correo: Vendido
> SMS: Vendido

? ¿Cómo probarías `Tienda` sin mandar correos de verdad?
+ Con un `Notificador` de prueba que solo anote los mensajes
- No se puede: hay que mandar uno | La tienda no sabe quién avisa: se le da cualquiera.
- Borrando la línea que avisa | Entonces no estarías probando lo mismo.
= Se llama inyección de dependencias. Spring hace justo esto: te da el objeto que cumple la interfaz.

## Por eso List y no ArrayList
`List` es una interfaz que describe el comportamiento de una colección ordenada; `ArrayList` es una de sus implementaciones. Al programar contra la interfaz, tu método acepta cualquier lista, lo que facilita cambiar la implementación sin tocar el código que la usa.

El método `total` recibe una `Collection<Integer>` y suma sus elementos. Se le pasan un `ArrayList`, un `LinkedList` y un `Set`; todas son `Collection`, por eso el mismo código funciona y produce `3`, `3` y `4`.

Consejo: usa la interfaz más general que necesites (por ejemplo `Collection` o `List`) para los parámetros; así mantienes la flexibilidad y evitas dependencias innecesarias a una clase concreta.

```java
static int total(Collection<Integer> datos) {
  int suma = 0;
  for (int d : datos) suma += d;
  return suma;
}

System.out.println(total(new ArrayList<>(List.of(1, 2))));
System.out.println(total(new LinkedList<>(List.of(3))));
System.out.println(total(Set.of(4)));
```
> 3
> 3
> 4

? Un método solo recorre lo que recibe. ¿Qué conviene pedir?
+ Lo más general que alcance, como `Collection`
- `ArrayList`, que es la más usada | Obligas a todos a tener justo esa.
- `Object`, que acepta todo | No se puede recorrer un `Object`.
= Recibe lo más general, devuelve algo concreto y útil.

## Todo es un Object
Todas las clases en Java heredan de `Object`, por lo que disponen de métodos como `toString`, `equals` y `hashCode`. Las interfaces también pueden aportar comportamiento mediante métodos `default`, que ya vienen con una implementación.

En `Descuento`, el método `luego` combina dos descuentos usando una expresión lambda. Al aplicar `diez.luego(fijo)` a 100 se obtiene 85.0, y al invertir el orden se obtiene 85.5. Además, cualquier objeto, como la cadena asignada a `cosa`, puede usar `toString` y otras operaciones de `Object`.

Cuidado: al crear un método `default` no puedes acceder a campos de instancia de la interfaz (no existen), solo a los parámetros y a otros métodos definidos.

```java
interface Descuento {
  double aplicar(double precio);

  default Descuento luego(Descuento otro) {
    return p -> otro.aplicar(aplicar(p));
  }
}

Descuento diez = p -> p * 0.9;
Descuento fijo = p -> p - 5;
System.out.println(diez.luego(fijo).aplicar(100));
System.out.println(fijo.luego(diez).aplicar(100));

Object cosa = "un texto";
System.out.println(cosa.toString().length());
```
> 85.0
> 85.5
> 8

? Con `Object cosa = "un texto";`, ¿compila `cosa.length()`?
+ No: `Object` no tiene `length`
- Sí, porque adentro hay un `String` | El compilador mira el tipo de la variable.
- Sí, pero da 0 | No llega a ejecutarse.
= Una interfaz con un solo método se puede escribir como una lambda. Las vas a ver enseguida.

## Error típico: elegir entre las dos
Elegir entre clase abstracta e interfaz depende del nivel de reutilización: si varias subclases comparten estado o código, una clase abstracta es adecuada; si solo comparten la firma de los métodos, la interfaz es la mejor opción, ya que no consume la única herencia disponible.

El ejemplo muestra una `sealed interface` llamada `Pago` que permite solo `Efectivo` y `Tarjeta`. Cada `record` implementa la interfaz y el `switch` exhaustivo maneja todas las variantes, garantizando que no falte ningún caso. La salida muestra `Efectivo 50.0` y `3 cuotas`.

Error típico: declarar una interfaz como `sealed` sin listar todas las clases permitidas; el compilador lo marcará como error y el `switch` no será exhaustivo.

```java
sealed interface Pago permits Efectivo, Tarjeta {}
record Efectivo(double monto) implements Pago {}
record Tarjeta(double monto, int cuotas)
  implements Pago {}

static String texto(Pago pago) {
  return switch (pago) {
    case Efectivo e -> "Efectivo " + e.monto();
    case Tarjeta t when t.cuotas() > 1 ->
      t.cuotas() + " cuotas";
    case Tarjeta t -> "Un pago";
  };
}

System.out.println(texto(new Efectivo(50)));
System.out.println(texto(new Tarjeta(90, 3)));
```
> Efectivo 50.0
> 3 cuotas

? Agregas `record Cheque(double monto) implements Pago`. ¿Qué pasa con `texto`?
+ No compila hasta que agregues su caso
- Devuelve `null` con un cheque | El compilador no deja llegar a eso.
- Funciona igual | Faltaría decidir qué hacer con un cheque.
= Es la gracia de `sealed`: el compilador te lleva a todos los lugares que hay que cambiar.
