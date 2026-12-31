## Records: datos sin ceremonia
Los records son clases de datos inmutables que generan automáticamente constructor, getters, equals, hashCode y toString. Así, en una sola línea defines la estructura y la lógica de comparación, lo que facilita la creación de objetos simples y su uso en colecciones.

En el ejemplo, `record Punto(int x, int y)` crea un objeto con dos campos. Al hacer `Punto p = new Punto(3, 4);` se invoca el constructor generado. `System.out.println(p);` muestra la representación automática, y `p.x()` devuelve el valor del campo.

Evita usar `new` con constructores largos; los records reducen la verbosidad y previenen errores de asignación de campos.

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
El constructor compacto permite añadir validaciones sin repetir la asignación de campos. Si la validación falla, el objeto nunca se crea, lo que evita estados inconsistentes. Para “cambiar” un valor, se crea un nuevo record con el método `conPrecio`.

En `record Producto` el bloque `Producto { … }` valida que el precio no sea negativo y limpia el nombre. El método `conPrecio` devuelve un nuevo `Producto` con el precio actualizado. Así se mantiene la inmutabilidad.

No modifiques directamente los campos; los records son finales. Si necesitas actualizar, usa un método que devuelva un nuevo objeto, como `conPrecio`.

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
Un enum define un conjunto fijo de constantes. Cada constante puede llevar datos y métodos, lo que permite asociar comportamiento a cada valor. La compilación garantiza que solo existan valores válidos, evitando errores de texto.

El enum `Estado` tiene tres constantes con un texto descriptivo y un método `sePuedeCancelar`. El bucle `for (Estado e : Estado.values())` recorre todas las constantes, mostrando su texto y si se puede cancelar. `Estado.valueOf("PAGADO").ordinal()` devuelve la posición de la constante.

Evita usar `String` para estados; los enums ofrecen seguridad de tipo y mejor rendimiento.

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
Con `sealed interface` y `record` puedes usar `switch` con patrones. El `when` añade una condición adicional para filtrar casos. Esto permite extraer datos directamente del patrón sin cast.

La función `ver` recibe una `Figura` y, mediante `switch`, distingue entre `Circulo` y `Rect`. En cada caso, extrae los valores de sus campos y aplica la condición `when`. El resultado es una cadena descriptiva.

No olvides declarar la interfaz como `sealed` y listar todas las clases que implementan; de lo contrario, el `switch` no será exhaustivo y el compilador te avisará.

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
`var` permite que Java infiera el tipo a partir de la expresión inicial. Es útil cuando el tipo es evidente y reduce la verbosidad. Sin embargo, cuando el valor no está claro, el lector debe buscar la declaración original. Además, `var` solo funciona en variables locales con inicialización.

El ejemplo muestra un `HashMap` con `var`, un bucle `for (var e : precios.entrySet())` y la impresión de cada par clave‑valor. Se indica que `var x = calcular();` es válido si `calcular()` devuelve un tipo, pero `var y;` y `var z = null;` no compilan. También se muestra `var n = 10;`.

No uses `var` en campos de clase o parámetros de método; solo en variables locales con inicialización clara. Evita `var` cuando el tipo no es obvio para mantener la legibilidad.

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
