## Pedirle algo a T
En un método genérico, T puede ser cualquier cosa, así que no puedes compararlo sin más. Con extends Comparable<T> le pides al compilador que solo acepte tipos que sepan compararse, como Integer o String.

En el código, mayor recibe una List<T> y guarda el primer elemento en mejor. Luego recorre la lista con for (T d : datos) y usa d.compareTo(mejor) para actualizar mejor si d es mayor. Al final devuelve el valor más grande.

Recuerda que extends sirve tanto para clases como para interfaces. Si olvidas la restricción, el compilador no te dejará usar compareTo porque T podría ser un tipo que no lo soporta.

```java
static <T extends Comparable<T>> T mayor(List<T> datos) {
  T mejor = datos.get(0);
  for (T d : datos) {
    if (d.compareTo(mejor) > 0) mejor = d;
  }
  return mejor;
}

System.out.println(mayor(List.of(4, 9, 2)));
System.out.println(mayor(List.of("pera", "uva", "kiwi")));
```
> 9
> uva

? Quitas `extends Comparable<T>`. ¿Qué pasa?
+ No compila: `T` podría no tener `compareTo`
- Funciona igual con números | El compilador revisa el método una sola vez, para cualquier `T`.
- Falla al ejecutar | Java lo detecta antes: ni siquiera llega a ejecutarse.
= El límite es un trato: quien llama trae algo comparable y, a cambio, tú puedes comparar.

## Una lista de gatos no es una lista de animales
Aunque un Gato es un Animal, una List<Gato> no es una List<Animal>. Si lo fuera, podrías añadir un Perro a tu lista de gatos y romper la lógica. Por eso Java las trata como tipos distintos.

Con ? extends Animal dices: una lista de algún tipo de animal. En escuchar, el parámetro es List<? extends Animal>, así que puedes leer cada elemento como Animal y llamar a sonido(). Puedes pasar gatos o perros, pero no puedes agregar nada a la lista.

Evita intentar agregar elementos a una lista con ? extends. El compilador lo bloquea para proteger la integridad de los datos. Solo puedes leer de estas listas.

```java
interface Animal { String sonido(); }
record Gato() implements Animal {
  public String sonido() { return "miau"; }
}
record Perro() implements Animal {
  public String sonido() { return "guau"; }
}

static void escuchar(List<? extends Animal> todos) {
  for (Animal a : todos) {
    System.out.println(a.sonido());
  }
}

List<Gato> gatos = List.of(new Gato());
List<Perro> perros = List.of(new Perro());
escuchar(gatos);
escuchar(perros);
```
> miau
> guau

?? ¿Por qué no se puede hacer `todos.add(new Perro())` dentro de `escuchar`?
+ La lista podría ser de gatos
- Porque `Perro` no es un `Animal` | Lo es. El problema es qué otros tipos admite esa lista.
- Porque las listas no se cambian | Otras sí: lo que lo impide aquí es `? extends`.
= El compilador no sabe cuál es el tipo exacto, solo que es algún animal. Prohibir agregar evita el error.

## El comodín al revés
El comodín ? super Integer significa una lista donde un Integer cabe: List<Integer>, List<Number> o List<Object>. En estas listas sí puedes agregar elementos, pero no puedes leerlos como Integer directamente.

En llenar, el parámetro es List<? super Integer>. El bucle for (int i = 1; i <= 3; i++) agrega números enteros a destino. Puedes pasar una List<Number> o una List<Object> y funcionará, porque Integer es subtipo de ambos.

Para recordar: usa extends si vas a leer datos y super si vas a escribir. Si intentas leer de una lista con ? super, el compilador te dará un error porque no sabe qué tipo exacto contiene.

```java
static void llenar(List<? super Integer> destino) {
  for (int i = 1; i <= 3; i++) destino.add(i);
}

List<Number> numeros = new ArrayList<>();
numeros.add(0.5);
llenar(numeros);

List<Object> cosas = new ArrayList<>();
cosas.add("inicio");
llenar(cosas);

System.out.println(numeros);
System.out.println(cosas);
```
> [0.5, 1, 2, 3]
> [inicio, 1, 2, 3]

? Un método copia de una lista a otra. ¿Cómo declaras los parámetros?
+ `List<? extends T> origen, List<? super T> destino`
- `List<T> origen, List<T> destino` | Funciona, pero obliga a que las dos sean exactamente del mismo tipo.
- `List<? super T> origen, List<? extends T> destino` | Está al revés: de la segunda no se podría agregar nada.
= Así es la firma de `Collections.copy`: del origen se saca y en el destino se pone.

## Al ejecutar, T desaparece
Los genéricos existen solo al compilar. En tiempo de ejecución, List<String> y List<Integer> son la misma clase. Por eso no puedes usar instanceof List<String> ni crear new T() directamente.

En el código, comparar textos.getClass() == numeros.getClass() devuelve true porque ambas son ArrayList. Para crear objetos genéricos, se usa Supplier<T>. En repetir, se pasa StringBuilder::new como crear y se llama a crear.get() para instanciar cada elemento.

No intentes escribir new T() en tu código; el compilador lo rechazará. Si necesitas crear instancias, pide que te pasen un Supplier o una clase concreta.

```java
static <T> List<T> repetir(int n, Supplier<T> crear) {
  List<T> lista = new ArrayList<>();
  for (int i = 0; i < n; i++) lista.add(crear.get());
  return lista;
}

List<String> textos = new ArrayList<>();
List<Integer> numeros = new ArrayList<>();
System.out.println(
  textos.getClass() == numeros.getClass());

var cajas = repetir(2, StringBuilder::new);
cajas.get(0).append("hola");
System.out.println(cajas);
```
> true
> [hola, ]

?? ¿Por qué solo la primera caja dice «hola»?
+ `crear.get()` hizo un objeto nuevo en cada vuelta
- Porque `append` cambia una copia | Cambia el objeto que está en la lista, pero es otro que el de al lado.
- Porque los genéricos copian los datos | No copian nada: son solo una revisión al compilar.
= Con un solo objeto creado fuera, las dos posiciones apuntarían al mismo.

## Una pregunta como dato
Predicate<T> es una pregunta de sí o no sobre un elemento T. Se escribe con una flecha lambda y se pasa a un método que la evalúa con test. Así el método no sabe qué se busca, lo decide quien llama.

En contar, el parámetro pregunta es un Predicate<T>. El bucle recorre datos y llama a pregunta.test(d). Si devuelve true, se incrementa n. En el ejemplo, e -> e >= 18 cuenta mayores de edad y e -> e > 90 cuenta centenarios.

Asegúrate de que el tipo de la lambda coincida con T. Si pasas una lista de Integer, la lambda debe operar con Integer. Esto permite reutilizar el mismo método para distintos criterios de filtrado.

```java
static <T> int contar(
    List<T> datos, Predicate<T> pregunta) {
  int n = 0;
  for (T d : datos) if (pregunta.test(d)) n++;
  return n;
}

List<Integer> edades = List.of(12, 30, 45);
System.out.println(contar(edades, e -> e >= 18));
System.out.println(contar(edades, e -> e > 90));
```
> 2
> 0

? ¿Qué devuelve `test`?
+ `true` o `false`
- El dato que cumple | Solo responde. Qué hacer con el dato lo decides tú.
- Cuántos cumplen | Pregunta por uno cada vez.
= Por eso va directo dentro de un `if`.

## Error típico: la lista sin tipo
Usar List lista sin <...> compila con un aviso, pero es peligroso. Acepta cualquier tipo, y el error aparece lejos, al intentar sacar el dato y convertirlo a un tipo específico.

En el ejemplo, lista.add("uno") y lista.add(2) funcionan sin error de compilación. Al iterar, se hace (String) o. Cuando o es el entero 2, se lanza ClassCastException. El catch imprime no era un texto.

Siempre especifica el tipo genérico, como List<String>. Esto mueve el error al momento de agregar, no al de leer, y hace el código más seguro y fácil de depurar.

```java
List lista = new ArrayList();
lista.add("uno");
lista.add(2);

try {
  for (Object o : lista) {
    String s = (String) o;
    System.out.println(s.length());
  }
} catch (ClassCastException e) {
  System.out.println("no era un texto");
}
```
> 3
> no era un texto

?? ¿Qué cambia con `List<String> lista`?
+ `lista.add(2)` no compila, y te enteras al escribirlo
- Convierte el 2 en texto | Java no convierte: rechaza lo que no corresponde.
- Nada: el error sale igual al recorrer | El error se adelanta a la línea que lo causa.
= Cuanto antes aparece un error, más cerca está de su causa.
