## Clases a medio hacer
Una clase `abstract` no se puede crear con `new`: existe para que otras la completen. Sus métodos abstractos no tienen cuerpo, y cada subclase está obligada a escribirlos.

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
Una `interface` dice qué se puede pedir, sin decir cómo se hace. Una clase la cumple con `implements`, y puede cumplir varias.

Quien la usa solo necesita saber que cumple.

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
`List` es una interfaz; `ArrayList`, una de las clases que la cumplen. Si pides `List`, tu método acepta cualquiera, y puedes cambiar de idea sin tocar el resto.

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
Cualquier clase hereda de `Object`: por eso todas tienen `toString`, `equals` y `hashCode`.

Una interfaz también puede traer métodos ya escritos, con `default`.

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
¿Clase abstracta o interfaz? Si las subclases comparten datos y código, clase abstracta. Si solo comparten lo que saben hacer, interfaz. En la duda, interfaz: no gasta la única herencia.

Con `sealed` decides quiénes la cumplen, y el `switch` revisa que no falte ninguno.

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
