## Pasar una acción
Una lambda funciona como una receta rápida: en vez de escribir una clase completa para una operación simple, describes la acción en una sola línea. Es similar a la arrow function de JavaScript, pero siempre debe coincidir con una interfaz funcional como `Function` o `Predicate`.

En el ejemplo se declara `Function<Integer,Integer> doble = n -> n * 2;` donde `n` es el parámetro y `n * 2` el cuerpo. `Predicate<String> larga = s -> s.length() > 3;` devuelve true si la cadena tiene más de tres caracteres. `BinaryOperator<Integer> suma = (a,b) -> a + b;` suma dos enteros, y `Supplier<String> hola = () -> "hola";` no recibe nada y devuelve "hola". Cada lambda se invoca con su método (`apply`, `test`, `get`).

Tip: no olvides que el tipo de la lambda debe coincidir exactamente con la interfaz; usar `Function` cuando el método devuelve boolean causará error de compilación.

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
Cuando necesitas una operación muy específica, puedes crear tu propia interfaz funcional. Marcarla con `@FunctionalInterface` ayuda al compilador a avisar si accidentalmente añades más métodos, manteniendo la regla de un solo método abstracto.

En el código se define `interface Impuesto { double sobre(double precio); }`. El método estático `total` recibe un precio y una instancia de `Impuesto`, y devuelve el precio más el impuesto calculado. Las lambdas `p -> p * 0.25` y `p -> 0` se pasan directamente, y también se muestra una lambda con bloque `{ ... }` para lógica más compleja.

Cuidado: la interfaz debe tener solo un método; si añades otro, la lambda dejará de ser válida y el compilador mostrará un error.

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
A veces la lambda solo llama a un método ya existente; en ese caso puedes usar una referencia a método con `::`. Es como decir “usa directamente ese método” sin escribir la lambda completa.

El ejemplo crea una lista `n` y la ordena con `n.sort(Comparator.comparing(String::length));` donde `String::length` es equivalente a `s -> s.length()`. Luego `n.forEach(System.out::println);` imprime cada elemento. También `Function<String,Integer> leer = Integer::parseInt;` y `Supplier<List<String>> crear = ArrayList::new;` muestran referencias a métodos estáticos y constructores.

Tip: la referencia a método solo funciona si la firma del método coincide con la interfaz funcional esperada; de lo contrario tendrás que usar una lambda explícita.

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
Antes de que existieran las lambdas, se usaban clases anónimas para pasar comportamiento. Son más verbosas porque debes crear una nueva clase implícita y sobrescribir su método, pero hacen exactamente lo mismo que una lambda.

En el código se declara `interface AlTocar { void ocurrio(String boton); }` y dentro de `Pantalla` se crea una instancia anónima que incrementa `toques` y muestra el botón pulsado. Después se muestra la versión corta con lambda `AlTocar corta = b -> System.out.println(b);`.

Error frecuente: olvidar que la clase anónima puede acceder a variables de la clase externa, lo que a veces lleva a referencias inesperadas; con lambdas la captura es más limitada y segura.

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
`UnaryOperator<T>` es una especialización de `Function<T,T>` que recibe y devuelve el mismo tipo, útil cuando la transformación no cambia la naturaleza del dato. Se usa con `apply` igual que cualquier `Function`.

El método `static UnaryOperator<Integer> sumar(int cuanto)` devuelve una lambda que suma `cuanto` al número recibido. Al llamar `UnaryOperator<Integer> masDiez = sumar(10);` obtenemos una función que añade diez. Luego `masDiez.apply(5)` produce 15 y `masDiez.apply(90)` 100.

Consejo: si la operación siempre devuelve el mismo tipo, prefiere `UnaryOperator` porque comunica mejor la intención y permite usar métodos estáticos como `UnaryOperator.identity()`.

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
Una lambda solo puede capturar variables externas si son efectivamente finales, es decir, no cambian después de su asignación. Intentar modificar una variable dentro de la lambda produce error de compilación.

El ejemplo muestra `List<Integer> ventas = List.of(5,8,2);` y comenta que `int total = 0; ventas.forEach(v -> total += v);` no compila porque `total` se modifica. En su lugar se usa un bucle tradicional o la API de streams `ventas.stream().mapToInt(v -> v).sum();` que calcula el total sin mutar variables externas.

Truco: cuando necesites acumular resultados, usa `reduce` o `sum` de streams en lugar de intentar cambiar variables externas; así evitas errores y tu código queda más declarativo.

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
