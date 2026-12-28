## Records: datos sin ceremonia
Un `record` es una clase para guardar datos: en una línea tienes el constructor, los métodos para leer, `equals`, `hashCode` y `toString`. Sus campos no cambian.

Se leen con `p.x()`, sin `get`.

```java
record Punto(int x, int y) {
  double distancia() {
    return Math.sqrt(x * x + y * y);
  }
}

Punto p = new Punto(3, 4);
System.out.println(p);
System.out.println(p.x() + p.y());
System.out.println(p.distancia());
System.out.println(p.equals(new Punto(3, 4)));
```
> Punto[x=3, y=4]
> 7
> 5.0
> true

? ¿Cuándo no conviene un `record`?
+ Cuando el objeto tiene que cambiar con el tiempo
- Cuando tiene métodos | Puede tener los que quieras.
- Cuando tiene más de tres campos | No hay un límite.
= Son ideales para lo que entra y sale de una API.

## Revisar al crear
El constructor compacto no repite los datos: solo las comprobaciones. Si algo está mal, el objeto no llega a existir.

Para «cambiar» un campo, se crea otro record.

```java
record Producto(String nombre, double precio) {
  Producto {
    if (precio < 0) {
      throw new IllegalArgumentException("precio");
    }
    nombre = nombre.strip();
  }
  Producto conPrecio(double nuevo) {
    return new Producto(nombre, nuevo);
  }
}

Producto p = new Producto("  Miel ", 15);
System.out.println(p.conPrecio(12));
System.out.println(p.precio());
try {
  new Producto("x", -1);
} catch (IllegalArgumentException e) {
  System.out.println("Mal: " + e.getMessage());
}
```
> Producto[nombre=Miel, precio=12.0]
> 15.0
> Mal: precio

? ¿Qué ventaja tiene comprobarlo ahí?
+ No puede existir un producto con precio negativo en ningún lado
- Es más rápido | La velocidad es la misma.
- Se ve en el `toString` | No tiene relación.
= El resto del programa ya no tiene que desconfiar.

## Enums: opciones cerradas
Un `enum` es una lista fija de valores. A diferencia de un texto, no se puede escribir mal: `Estado.PAGDO` no compila.

Cada valor puede tener datos y métodos.

```java
enum Estado {
  PENDIENTE("Por pagar"),
  PAGADO("Pagado"),
  ENVIADO("En camino");

  final String texto;
  Estado(String texto) { this.texto = texto; }

  boolean sePuedeCancelar() {
    return this != ENVIADO;
  }
}

for (Estado e : Estado.values()) {
  System.out.println(e.texto + " "
    + e.sePuedeCancelar());
}
System.out.println(Estado.valueOf("PAGADO").ordinal());
```
> Por pagar true
> Pagado true
> En camino false
> 1

? ¿Cómo se comparan dos valores de un `enum`?
+ Con `==`: hay un solo objeto por cada valor
- Con `equals`, como los textos | También funciona, pero `==` alcanza y no falla con `null`.
- Por su `ordinal()` | Cambia si alguien agrega un valor en el medio.
= Por la misma razón, no guardes el `ordinal` en una base de datos: guarda el nombre.

## Preguntar por la forma
`instanceof` y `switch` pueden abrir un record y sacar sus datos en el mismo paso. `when` agrega una condición.

```java
sealed interface Figura {}
record Circulo(double radio) implements Figura {}
record Rect(double b, double h) implements Figura {}

static String ver(Figura f) {
  return switch (f) {
    case Circulo(double r) when r > 100 -> "enorme";
    case Circulo(double r) -> "círculo " + r;
    case Rect(double b, double h) when b == h ->
      "cuadrado " + b;
    case Rect(double b, double h) -> b + " x " + h;
  };
}

System.out.println(ver(new Circulo(2)));
System.out.println(ver(new Rect(3, 3)));
System.out.println(ver(new Rect(3, 5)));
```
> círculo 2.0
> cuadrado 3.0
> 3.0 x 5.0

? ¿Por qué el caso con `when` va antes?
+ Se usa el primero que coincide: si va después, no se alcanza nunca
- Java lo exige siempre primero | Solo importa respecto de casos que lo tapan.
- Es más rápido | Es cuestión de cuál gana.
= Si lo inviertes, no compila: «dominated by a preceding case label».

## Error típico: var en todos lados
`var` deja que Java deduzca el tipo. Ayuda cuando se ve a la derecha. Cuando no se ve, quien lee tiene que ir a buscarlo.

Funciona solo en variables de un método, y tiene que haber un valor.

```java
var precios = new HashMap<String, Double>();
precios.put("Miel", 15.0);
for (var e : precios.entrySet()) {
  System.out.println(e.getKey() + e.getValue());
}

// var x = calcular();   ¿qué es x?
// var y;                no compila
// var z = null;         no compila

var n = 10;
System.out.println(n / 4);
```
> Miel15.0
> 2

? ¿`var` hace que la variable cambie de tipo, como `let` en JavaScript?
+ No: el tipo se decide una vez y queda fijo
- Sí, por eso es más flexible | Java sigue revisando todo igual.
- Sí, pero solo entre números | Ni siquiera: `n = 2.5` no compila.
= `var` es comodidad al escribir. El compilador sabe exactamente lo mismo que antes.
