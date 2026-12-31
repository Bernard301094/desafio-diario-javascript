## Una clase a partir de otra
Piensa en la herencia como una receta de base. La clase padre tiene los ingredientes principales, y la hija solo agrega sus propios toques. Así no empiezas desde cero cada vez.

En el código, `Vendedor` extiende a `Empleado`. Al usar `super(nombre, base)`, el constructor de la hija llama primero al de la madre para inicializar los campos compartidos. Luego, `Vendedor` añade su propio campo `ventas`.

Recuerda que una clase solo puede extender a una sola otra. Si necesitas funcionalidad de dos clases diferentes, considera usar interfaces o composición en lugar de herencia múltiple.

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
Sobrescribir un método es como cambiar una regla de la receta base. La subclase dice: 'yo hago esto de mi propia manera'. Es útil cuando el comportamiento debe variar según el tipo específico de objeto.

Aquí, `Vendedor` usa `@Override` para redefinir `sueldo()`. Dentro, llama a `super.sueldo()` para obtener el sueldo base y le suma el bono por ventas. Esto demuestra cómo combinar la lógica original con la nueva.

No olvides usar la anotación `@Override`. Si te equivocas en el nombre o los parámetros, el compilador no te avisará de que estás creando un método nuevo en lugar de sobrescribir el existente.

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
El polimorfismo permite tratar objetos distintos como si fueran del mismo tipo general. Es como un cajero que cobra a todos los clientes igual, sin importar si son estudiantes o ejecutivos. El sistema sabe quién es realmente cada uno.

Tenemos una lista de `Empleado` que contiene `Vendedor` y `Pasante`. Al iterar con `for`, llamamos a `e.sueldo()`. Java ejecuta la versión específica de cada objeto real, sumando 1000, 1300 y 400 respectivamente.

Este enfoque hace tu código más flexible. Si mañana agregas un `Gerente`, no necesitas cambiar el bucle de cálculo. Solo asegúrate de que todas las subclases implementen el método correctamente.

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
El compilador se fía del tipo de la variable, no del objeto real. Si la variable dice `Empleado`, solo puedes pedirle lo que un empleado tiene. Es como tratar a alguien por su título, no por sus habilidades ocultas.

En el ejemplo, `e` es de tipo `Empleado`, así que `e.ventas` no compila. Usamos `instanceof` para verificar si el objeto es realmente un `Vendedor`. Si es así, Java crea una variable `v` del tipo correcto para acceder a `ventas`.

Evita usar `instanceof` constantemente. Si necesitas hacer esto seguido, revisa si tu diseño está mal. A veces, es mejor mover el método a la clase base o usar interfaces para unificar la interfaz.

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
A veces, heredar solo para reutilizar código es un error. Si `Pila` hereda de `ArrayList`, hereda también métodos como `add` o `clear` que pueden romper la lógica de la pila. Es como tener un coche que también puede volar, pero mal.

La solución es la composición. `Pila` tiene un campo privado `datos` de tipo `List`. Solo expone métodos seguros como `poner` y `sacar`. Esto protege la integridad de la pila, ya que nadie puede acceder directamente a la lista interna.

Usa la herencia solo cuando hay una relación clara de 'es un' (un Vendedor es un Empleado). Si la relación es 'tiene un' (una Pila tiene una Lista), usa composición. Esto mantiene tu código más seguro y mantenible.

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
