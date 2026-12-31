## Cerrar la puerta
Imagina un cajero automático: no puedes tocar las monedas dentro, solo usar las teclas. En Java, marcar un campo como `private` asegura que solo el código interno de la clase pueda modificarlo directamente.

En el ejemplo, `saldo` está oculto. El método `retirar` verifica si el monto es válido antes de restar. Al intentar retirar 500 con solo 100, devuelve `false` y protege la integridad de la cuenta.

Evita declarar campos como `public` por comodidad. Si otros modifican el estado directamente, pierdes el control sobre las validaciones y tu lógica de negocio se rompe fácilmente.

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
Los métodos `get` y `set` son las puertas de entrada y salida de los datos. No necesitas crear uno para cada campo, solo para aquellos que otras partes del programa necesiten leer o escribir.

En `Producto`, `setPrecio` valida que el valor no sea negativo antes de asignarlo. Si intentas asignar -1, lanza una excepción. `getPrecio` simplemente devuelve el valor actual sin permitir cambios.

No uses `set` para campos que nunca deben cambiar tras la creación. Si el valor debe ser inmutable, omite el `set` y usa un constructor o un campo `final`.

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
La palabra clave `final` actúa como un sello: una vez asignado un valor, no puede modificarse. Esto crea objetos inmutables, que son más seguros y fáciles de depurar porque su estado no cambia con el tiempo.

En `Dinero`, `centavos` es `final` y `MONEDA` es una constante `static final`. El método `mas` no altera el objeto original, sino que crea una nueva instancia con la suma, manteniendo los datos intactos.

Recuerda que `final` en una variable de referencia impide cambiar a qué objeto apunta, pero no impide modificar el contenido de ese objeto si es mutable. Para inmutabilidad total, usa objetos inmutables.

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
Los paquetes son como carpetas que organizan tus clases por función. Usar `import` te permite referirte a clases de otras carpetas sin escribir su ruta completa cada vez, haciendo el código más limpio.

El ejemplo importa `LocalDate` y `ArrayList` para usarlos directamente. Sin `import`, tendrías que escribir `java.time.LocalDate`. La visibilidad por defecto (sin `public` ni `private`) limita el acceso al mismo paquete.

No pongas todas tus clases en el mismo paquete. Organízalas por dominio o responsabilidad para que el código sea más fácil de encontrar, mantener y reutilizar en otros proyectos.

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
Devolver una referencia directa a una colección privada es como entregar la llave maestra: quien la recibe puede alterar los datos internos sin que tú lo sepas, rompiendo la encapsulación.

En `Pedido`, el método `malo` devuelve la lista original, permitiendo que `clear()` vacíe los ítems. El método `bueno` usa `List.copyOf` para entregar una copia inmutable, protegiendo el estado interno.

Siempre devuelve copias defensivas o colecciones inmutables cuando expongas listas o mapas. Esto garantiza que los cambios externos no afecten el estado interno de tu objeto.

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
