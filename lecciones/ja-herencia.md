## Una clase a partir de otra
Con `extends`, una clase recibe los campos y métodos de otra y agrega los suyos. `super(…)` llama al constructor de arriba, y va primero.

Una clase extiende a una sola.

```java
class Empleado {
  protected String nombre;
  protected double base;
  Empleado(String nombre, double base) {
    this.nombre = nombre;
    this.base = base;
  }
  double sueldo() { return base; }
}
class Vendedor extends Empleado {
  int ventas;
  Vendedor(String nombre, double base, int ventas) {
    super(nombre, base);
    this.ventas = ventas;
  }
}

Vendedor v = new Vendedor("Ana", 1000, 5);
System.out.println(v.nombre + " " + v.sueldo());
```
> Ana 1000.0

? ¿Cómo sabes si `extends` tiene sentido?
+ Si puedes decir «un vendedor es un empleado»
- Si las dos clases tienen un campo igual | Parecerse en algo no alcanza.
- Si quieres usar un método de la otra | Para eso alcanza con tener un objeto de esa clase como campo.
= «Un auto es un motor» suena mal: tiene un motor. Eso va como campo.

## Hacerlo a su manera
Una subclase puede reemplazar un método con `@Override`. Con `super.metodo()` aprovecha lo que hacía el original.

`super(…)` es el constructor de arriba; `super.sueldo()`, su método.

```java
class Empleado {
  double sueldo() { return 1000; }
}
class Vendedor extends Empleado {
  int ventas = 5;

  @Override
  double sueldo() {
    return super.sueldo() + ventas * 20;
  }
}

System.out.println(new Empleado().sueldo());
System.out.println(new Vendedor().sueldo());
```
> 1000.0
> 1100.0

? ¿Qué pasa si escribes `sueldo()` sin `super.` dentro de `sueldo()`?
+ Se llama a sí mismo sin parar
- Llama al de `Empleado` | Sin `super`, es el de este mismo objeto.
- No compila | Compila, y al ejecutar da `StackOverflowError`.
= Es el error de quien quiere «sumarle algo» al método original.

## Tratar a todos por igual
Una variable de tipo `Empleado` puede guardar un `Vendedor`. Al llamar un método, se usa el del objeto real, no el del tipo de la variable. Eso es polimorfismo.

Sirve para que este bucle no cambie nunca, aunque mañana haya otro tipo de empleado.

```java
class Empleado {
  double sueldo() { return 1000; }
}
class Vendedor extends Empleado {
  @Override double sueldo() { return 1300; }
}
class Pasante extends Empleado {
  @Override double sueldo() { return 400; }
}

List<Empleado> equipo = List.of(
  new Empleado(), new Vendedor(), new Pasante());
double total = 0;
for (Empleado e : equipo) total += e.sueldo();
System.out.println(total);
```
> 2700.0

? ¿Qué se evita con esto?
+ Una cadena de `if` que pregunte de qué tipo es cada uno
- Tener varias clases | Al contrario: funciona porque hay varias.
- Crear objetos | Los objetos se crean igual.
= Cuando un código pregunta «¿de qué tipo es?» para decidir qué hacer, casi siempre falta un método.

## El tipo decide qué puedes pedir
El compilador mira el tipo de la variable. Si dice `Empleado`, solo puedes usar lo que tiene un empleado, aunque adentro haya un vendedor.

`instanceof` pregunta por el objeto real, y de paso te da una variable del tipo correcto.

```java
class Empleado { }
class Vendedor extends Empleado {
  int ventas = 7;
}

Empleado e = new Vendedor();
// e.ventas no compila

if (e instanceof Vendedor v) {
  System.out.println("Ventas: " + v.ventas);
}
System.out.println(new Empleado() instanceof Vendedor);
```
> Ventas: 7
> false

? ¿Qué pasa con `Vendedor v = (Vendedor) new Empleado();`?
+ Compila, pero al ejecutar da `ClassCastException`
- Lo convierte en vendedor | Un cast no transforma el objeto: solo dice cómo mirarlo.
- No compila | El compilador te cree: podría ser cierto.
= Con `instanceof` antes, ese error no puede pasar.

## Error típico: heredar para reutilizar
`Pila` hereda de `ArrayList` para ahorrar código, y se lleva también `add(0, x)` y `clear()`: cualquiera puede romper la pila.

Es mejor que la lista sea un campo privado. Se llama composición: «tiene un» en lugar de «es un».

```java
class Pila {
  private final List<String> datos =
    new ArrayList<>();

  void poner(String dato) { datos.add(dato); }

  String sacar() {
    if (datos.isEmpty()) return null;
    return datos.remove(datos.size() - 1);
  }
}

Pila p = new Pila();
p.poner("a");
p.poner("b");
System.out.println(p.sacar());
System.out.println(p.sacar());
System.out.println(p.sacar());
```
> b
> a
> null

? ¿Qué se gana si mañana cambias `ArrayList` por `ArrayDeque`?
+ Nadie más se entera: es un detalle de adentro
- Nada, hay que cambiar a todos los que la usan | Eso pasaría si `Pila` extendiera `ArrayList`.
- Que sea pública | Sigue siendo privada, y por eso se puede cambiar.
= Ante la duda, composición. La herencia es para cuando de verdad «es un».
