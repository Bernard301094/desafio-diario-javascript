## Pedirle algo a T
Dentro de un método genérico, `T` puede ser cualquier cosa, así que no puedes comparar ni sumar. Con `extends` pones una condición: solo tipos que sepan compararse.

Aquí `extends` vale tanto para clases como para interfaces.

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
Un `Gato` es un `Animal`, pero `List<Gato>` no es un `List<Animal>`. Si lo fuera, alguien podría agregar un perro a tu lista de gatos.

Con `? extends Animal` dices: una lista de algún tipo de animal. Se puede leer, pero no agregar.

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
`? super Integer` es una lista donde un `Integer` cabe: `List<Integer>`, `List<Number>` o `List<Object>`. En esa sí se puede agregar.

Para recordarlo: `extends` si vas a sacar datos, `super` si vas a poner.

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
Los genéricos existen solo al compilar. En el programa que corre, `List<String>` y `List<Integer>` son la misma clase.

Por eso no se puede preguntar `x instanceof List<String>` ni escribir `new T()`. Si necesitas crear uno, pide que te pasen cómo: un `Supplier<T>`.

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
`Predicate<T>` es una pregunta de sí o no sobre un `T`. Se escribe con una flecha, se pasa a un método y ese método la hace con `test`.

Así el método no sabe qué se busca: lo decide quien llama. En el tema «Lambdas» verás más.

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
`List lista` sin `<…>` todavía compila, con un aviso, porque existía antes de los genéricos. Acepta cualquier cosa, y el error aparece lejos, al sacar el dato.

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
