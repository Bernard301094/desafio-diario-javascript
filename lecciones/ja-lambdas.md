## Pasar una acción
Una lambda es un método sin nombre que se puede guardar y pasar: `n -> n * 2`. Son las arrow functions de JavaScript, con otra flecha.

En Java una lambda siempre cumple una interfaz de un solo método. Las más usadas ya vienen hechas.

```java
Function<Integer, Integer> doble = n -> n * 2;
Predicate<String> larga = s -> s.length() > 3;
BinaryOperator<Integer> suma = (a, b) -> a + b;
Supplier<String> hola = () -> "hola";

System.out.println(doble.apply(21));
System.out.println(larga.test("uva"));
System.out.println(suma.apply(2, 3));
System.out.println(hola.get());
```
> 42
> false
> 5
> hola

? ¿Cuál recibe algo y no devuelve nada?
+ `Consumer`
- `Supplier` | Es al revés: no recibe nada y devuelve algo.
- `Predicate` | Devuelve un `boolean`.
= `Function` transforma, `Predicate` pregunta, `Consumer` consume, `Supplier` provee.

## Tu propia interfaz
Cualquier interfaz con un solo método pendiente sirve. `@FunctionalInterface` avisa si alguien le agrega otro.

El nombre propio ayuda: `Impuesto` dice más que `Function<Double, Double>`.

```java
@FunctionalInterface
interface Impuesto {
  double sobre(double precio);
}

static double total(double precio, Impuesto i) {
  return precio + i.sobre(precio);
}

System.out.println(total(100, p -> p * 0.25));
System.out.println(total(100, p -> 0));
System.out.println(total(200, p -> {
  if (p < 150) return 0;
  return p * 0.5;
}));
```
> 125.0
> 100.0
> 300.0

? ¿Cuándo se puede omitir el `return`?
+ Cuando la lambda es una sola expresión, sin llaves
- Siempre | Con llaves es un método común: hace falta `return`.
- Cuando devuelve un número | El tipo no importa.
= Igual que en JavaScript.

## Nombrar un método que ya existe
Si la lambda solo llama a un método, se puede nombrar con `::`. `String::length` es `s -> s.length()`, y `Integer::parseInt` es `s -> Integer.parseInt(s)`.

`ArrayList::new` es un constructor.

```java
List<String> n = new ArrayList<>(
  List.of("kiwi", "uva", "banana"));

n.sort(Comparator.comparing(String::length));
n.forEach(System.out::println);

Function<String, Integer> leer = Integer::parseInt;
System.out.println(leer.apply("41") + 1);

Supplier<List<String>> crear = ArrayList::new;
System.out.println(crear.get().size());
```
> uva
> kiwi
> banana
> 42
> 0

? ¿Cómo escribirías `x -> System.out.println(x)`?
+ `System.out::println`
- `System.out.println` | Eso lo llamaría, o no compila: no es una lambda.
- `println::System.out` | Primero va quién y después qué método.
= Si con `::` cuesta entender qué recibe, deja la lambda.

## Antes de las lambdas
En código viejo vas a encontrar clases anónimas: se escribe la interfaz y su método en el lugar. Hacen lo mismo que una lambda, con más ceremonia.

Una clase interna es una clase dentro de otra, y puede usar los campos de la de afuera.

```java
interface AlTocar { void ocurrio(String boton); }

class Pantalla {
  private int toques = 0;
  AlTocar accion = new AlTocar() {
    @Override
    public void ocurrio(String boton) {
      toques++;
      System.out.println(boton + " " + toques);
    }
  };
}

Pantalla p = new Pantalla();
p.accion.ocurrio("Guardar");
p.accion.ocurrio("Salir");

AlTocar corta = b -> System.out.println(b);
corta.ocurrio("Igual");
```
> Guardar 1
> Salir 2
> Igual

? ¿Cuándo sigue haciendo falta una clase anónima?
+ Cuando la interfaz pide más de un método, o necesitas guardar datos propios
- Siempre que uses una interfaz | Con un solo método, la lambda es más corta.
- Nunca: ya no existen | Existen y se ven mucho en proyectos con años.
= Así funcionan los botones en Swing y en Android: les das un objeto con el método que hay que llamar.

## Cuando entra y sale lo mismo
`UnaryOperator<T>` recibe un `T` y devuelve otro `T`. Es un `Function<T, T>` con un nombre más corto, y se usa igual, con `apply`.

Un método también puede devolver una lambda: quien la recibe la llama cuando quiera.

```java
static UnaryOperator<Integer> sumar(int cuanto) {
  return n -> n + cuanto;
}

UnaryOperator<Integer> masDiez = sumar(10);
System.out.println(masDiez.apply(5));
System.out.println(masDiez.apply(90));
```
> 15
> 100

? ¿Cuándo no sirve `UnaryOperator`?
+ Cuando recibe un texto y devuelve su largo
- Cuando el tipo es `String` | Sirve si también devuelve un `String`.
- Cuando se usa más de una vez | Se puede llamar todas las veces que quieras.
= Entra `String` y sale `Integer`: eso es `Function<String, Integer>`.

## Error típico: cambiar una variable de afuera
Una lambda puede usar variables de afuera solo si no cambian nunca. Si intentas sumar en una, no compila.

Casi siempre significa que hay una forma mejor: pedir el resultado en lugar de ir armándolo.

```java
List<Integer> ventas = List.of(5, 8, 2);

// int total = 0;
// ventas.forEach(v -> total += v);  no compila

int total = 0;
for (int v : ventas) total += v;
System.out.println(total);

System.out.println(ventas.stream()
  .mapToInt(v -> v).sum());
```
> 15
> 15

? El mensaje dice «must be final or effectively final». ¿Qué es «effectively final»?
+ Que nunca cambia, aunque no diga `final`
- Que se declaró con `final` | Esa es la `final` común.
- Que está fuera del método | Puede ser del mismo método; importa que no cambie.
= La lambda puede ejecutarse más tarde, o en otro hilo: por eso guarda una copia que nadie toca.
