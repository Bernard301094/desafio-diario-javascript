## Cerrar la puerta
Si los campos son públicos, cualquiera puede dejar una cuenta con saldo negativo. Con `private`, solo la propia clase los toca, y los demás pasan por sus métodos.

Así la regla está escrita en un solo lugar.

```java
class Cuenta {
  private double saldo;

  boolean retirar(double monto) {
    if (monto <= 0 || monto > saldo) return false;
    saldo -= monto;
    return true;
  }
  void depositar(double monto) {
    if (monto > 0) saldo += monto;
  }
  double getSaldo() { return saldo; }
}

Cuenta c = new Cuenta();
c.depositar(100);
System.out.println(c.retirar(500));
System.out.println(c.retirar(30));
System.out.println(c.getSaldo());
```
> false
> true
> 70.0

? ¿Qué pasa si desde otra clase escribes `c.saldo = -50;`?
+ No compila: `saldo` es privado
- El saldo queda en -50 | Eso pasaría si fuera público.
- Lanza un error al ejecutar | Se detecta antes, al compilar.
= Si algún día el saldo está mal, solo hay que revisar esta clase.

## get y set, solo si hacen falta
Por costumbre, `getNombre()` lee un campo y `setNombre()` lo cambia. No hace falta uno por cada campo: escribe solo los que otros necesiten.

Un `set` es el lugar para revisar lo que llega.

```java
class Producto {
  private double precio;

  double getPrecio() { return precio; }

  void setPrecio(double precio) {
    if (precio < 0) {
      throw new IllegalArgumentException(
        "Precio negativo: " + precio);
    }
    this.precio = precio;
  }
}

Producto p = new Producto();
p.setPrecio(10);
try {
  p.setPrecio(-1);
} catch (IllegalArgumentException e) {
  System.out.println(e.getMessage());
}
System.out.println(p.getPrecio());
```
> Precio negativo: -1.0
> 10.0

? ¿Cuál dice mejor qué está pasando?
+ `pedido.cancelar()`
- `pedido.setEstado("C")` | Cualquiera puede poner cualquier estado, y hay que saber qué es «C».
- `pedido.estado = "C"` | Ni siquiera se puede revisar.
= Los mejores métodos cuentan qué se hace, no qué campo cambia.

## final: una sola vez
Un campo `final` recibe su valor al crear el objeto y no cambia más. Si todos lo son, el objeto es inmutable: nadie lo puede cambiar por sorpresa.

Una constante es `static final`, en mayúsculas.

```java
class Dinero {
  static final String MONEDA = "USD";
  private final long centavos;

  Dinero(long centavos) {
    this.centavos = centavos;
  }
  Dinero mas(Dinero otro) {
    return new Dinero(centavos + otro.centavos);
  }
  public String toString() {
    return MONEDA + " " + centavos / 100.0;
  }
}

Dinero a = new Dinero(1050);
Dinero b = a.mas(new Dinero(500));
System.out.println(a);
System.out.println(b);
```
> USD 10.5
> USD 15.5

?? ¿Por qué `mas` devuelve otro objeto?
+ Los de esta clase no cambian: el resultado es uno nuevo
- Para gastar menos memoria | Crea uno más, pero son pequeños y no pesan.
- Porque es `static` | No lo es: se llama sobre `a`.
= `String` funciona igual, y por eso se puede compartir sin miedo.

## Paquetes
Las clases se ordenan en paquetes, que son carpetas. `import` evita escribir el nombre completo cada vez.

Sin `public` ni `private`, algo se ve solo dentro de su paquete.

```java
import java.time.LocalDate;
import java.util.ArrayList;

LocalDate dia = LocalDate.of(2027, 1, 31);
System.out.println(dia.plusMonths(1));

// lo mismo, sin import:
java.util.List<Integer> n = new ArrayList<>();
System.out.println(n.isEmpty());
```
> 2027-02-28
> true

? ¿Por qué `String` no necesita `import`?
+ Está en `java.lang`, que se importa solo
- Porque es un primitivo | Es una clase: por eso va con mayúscula.
- Porque se escribe entre comillas | Las comillas crean el objeto; la clase igual tiene que estar.
= En un proyecto, tu paquete suele ser el dominio al revés: `com.empresa.ventas`.

## Error típico: entregar la llave
El campo es privado, pero el método devuelve la lista de verdad. Quien la recibe puede vaciarla sin pasar por tus reglas.

Devuelve una copia que no se pueda cambiar.

```java
class Pedido {
  private final List<String> items =
    new ArrayList<>(List.of("Pan"));

  List<String> malo() { return items; }
  List<String> bueno() { return List.copyOf(items); }
  int cuantos() { return items.size(); }
}

Pedido p = new Pedido();
p.malo().clear();
System.out.println(p.cuantos());

Pedido q = new Pedido();
System.out.println(q.bueno());
System.out.println(q.cuantos());
```
> 0
> [Pan]
> 1

? `items` es `final`. ¿Por qué se pudo vaciar igual?
+ `final` impide cambiarla por otra lista, no cambiar su contenido
- Porque `clear` ignora `final` | No ignora nada: `final` nunca habló del contenido.
- Porque falta `static` | Con `static` habría una sola lista para todos los pedidos.
= `private` cuida la variable. El objeto al que apunta hay que cuidarlo aparte.
