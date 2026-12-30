## Decir qué, no cómo
Un stream es una cadena de pasos sobre una colección. Empieza con `stream()`, sigue con pasos como `filter` y `map`, y termina con uno que da el resultado.

Son los `filter` y `map` de JavaScript, con un principio y un final explícitos. La lista original no cambia.

```java
List<String> n = List.of("uva", "kiwi", "banana");

List<String> largas = n.stream()
  .filter(f -> f.length() > 3)
  .map(String::toUpperCase)
  .toList();

System.out.println(largas);
System.out.println(n.size());
```
> [KIWI, BANANA]
> 3

? ¿Qué pasa si olvidas el último paso, como `toList()`?
+ No se ejecuta nada
- Se ejecuta, pero se pierde el resultado | Los pasos del medio esperan a que alguien pida el resultado.
- Devuelve la lista original | Devuelve un stream pendiente.
= Por eso son «perezosos»: con `findFirst`, dejan de mirar en cuanto encuentran uno.

## Resumir
`count`, `sum`, `max` y `average` dan un solo valor. Para sumar hay que pasar a un stream de números con `mapToInt` o `mapToDouble`.

`reduce` es el general: une de a dos.

```java
record Venta(String vendedor, int monto) {}
List<Venta> v = List.of(
  new Venta("Ana", 50),
  new Venta("Luis", 20),
  new Venta("Ana", 30));

System.out.println(
  v.stream().mapToInt(Venta::monto).sum());
System.out.println(
  v.stream().filter(x -> x.monto() > 25).count());
System.out.println(
  v.stream().anyMatch(x -> x.monto() > 100));
System.out.println(
  Stream.of(2, 3, 4).reduce(1, (a, b) -> a * b));
```
> 100
> 2
> false
> 24

? ¿Por qué `v.stream().sum()` no existe?
+ Java no sabría cómo sumar ventas: hay que decir qué número
- Porque falta `collect` | `collect` arma colecciones; aquí falta el número.
- Porque solo hay tres ventas | La cantidad no importa.
= `mapToInt` también evita guardar cada número en una caja `Integer`.

## Juntar en otra forma
`collect` arma el resultado que le pidas: un texto, un mapa, grupos. Las recetas están en `Collectors`.

`groupingBy` es el `GROUP BY` de SQL.

```java
record Venta(String vendedor, int monto) {}
List<Venta> v = List.of(
  new Venta("Ana", 50),
  new Venta("Luis", 20),
  new Venta("Ana", 30));

Map<String, Integer> total = v.stream().collect(
  Collectors.groupingBy(
    Venta::vendedor,
    TreeMap::new,
    Collectors.summingInt(Venta::monto)));
System.out.println(total);

System.out.println(v.stream()
  .map(Venta::vendedor).distinct()
  .collect(Collectors.joining(" y ")));
```
> {Ana=80, Luis=20}
> Ana y Luis

? ¿Qué da `groupingBy(Venta::vendedor)` si no agregas nada más?
+ Un mapa de cada vendedor a la lista de sus ventas
- Un mapa de cada vendedor a su cantidad | Para eso se agrega `Collectors.counting()`.
- Una lista de listas | Da un `Map`, y puedes buscar por vendedor.
= El segundo dato, `TreeMap::new`, solo elige qué mapa usar para que salga ordenado.

## Quizá no haya nada
`max` o `findFirst` pueden no encontrar nada. Por eso devuelven un `Optional`: una caja que puede estar vacía y te obliga a decidir.

```java
List<Integer> n = List.of(4, 9, 2);

Optional<Integer> grande = n.stream()
  .filter(x -> x > 5).findFirst();
System.out.println(grande.isPresent());
System.out.println(grande.orElse(0));

String texto = n.stream()
  .filter(x -> x > 50).findFirst()
  .map(x -> "Hay " + x)
  .orElse("No hay");
System.out.println(texto);
```
> true
> 9
> No hay

? ¿Por qué es mejor que devolver `null`?
+ El tipo avisa que puede faltar, y no se puede olvidar
- Porque ocupa menos | Ocupa un poco más.
- Porque nunca falla | `get()` en uno vacío falla: usa `orElse`.
= Se usa para lo que devuelve un método. Para campos y parámetros, no.

## Ordenar y quedarse con los primeros
`sorted()` ordena lo que pasa: de menor a mayor o por abecedario. Con un `Comparator` eliges cómo. `limit(n)` deja pasar solo los primeros `n`.

El orden de los pasos importa: ordenar y después cortar da los mejores; cortar antes, los primeros que llegaron.

```java
List<Integer> notas = List.of(7, 10, 4, 9);

System.out.println(notas.stream()
  .sorted().toList());
System.out.println(notas.stream()
  .sorted(Comparator.reverseOrder())
  .limit(2).toList());
System.out.println(notas.stream()
  .limit(2).sorted().toList());
```
> [4, 7, 9, 10]
> [10, 9]
> [7, 10]

? ¿Qué imprime?
```java
System.out.println(
  Stream.of("pera", "uva", "kiwi")
    .sorted().limit(1).toList());
```
+ `[kiwi]`
- `[pera]` | Esa es la primera sin ordenar.
- `kiwi` | `toList` da una lista, aunque tenga un solo elemento.
= Por abecedario, «kiwi» va primero.

## Error típico: un stream para todo
Un stream se usa una sola vez: si lo guardas y lo pides de nuevo, falla. Y si dentro de `map` cambias cosas de afuera, pierdes la ventaja.

Si la cadena no se entiende de un vistazo, un `for` está bien.

```java fijo
Stream<Integer> s = Stream.of(1, 2, 3);
s.count();   // 3
s.count();   // IllegalStateException: stream has
             // already been operated upon or closed

// Mejor guardar los datos:
List<Integer> datos = List.of(1, 2, 3);
long cuantos = datos.stream().count();
int mayor = datos.stream()
  .max(Integer::compare).orElse(0);
```

? Necesitas dos resultados de los mismos datos. ¿Qué haces?
+ Guardo la lista y llamo a `stream()` dos veces
- Guardo el stream y lo uso dos veces | La segunda vez falla.
- Copio el stream | No se puede copiar.
= El stream es el recorrido, no los datos.
