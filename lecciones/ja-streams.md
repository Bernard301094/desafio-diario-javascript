## Decir qué, no cómo
Un stream funciona como una receta: primero tomas la lista con `stream()`, luego aplicas pasos como `filter` para elegir elementos y `map` para transformarlos, y finalmente terminas con una operación que entrega el resultado. Así la lista original no cambia y puedes encadenar varias transformaciones.

En el ejemplo, `n.stream()` crea el flujo, `filter(f -> f.length() > 3)` deja solo palabras con más de tres letras, `map(String::toUpperCase)` convierte cada palabra a mayúsculas y `toList()` reúne los resultados en una nueva lista. La lista original `n` permanece intacta.

Evita usar `stream()` en una variable que luego intentes reutilizar; un stream solo se puede consumir una vez. Si necesitas usarlo varias veces, crea un nuevo stream o guarda los datos en una colección.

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
`count`, `sum`, `max` y `average` son operaciones que devuelven un único valor. Para trabajar con números debes convertir la colección a un stream de primitivos con `mapToInt` o `mapToDouble`. `reduce` es la operación más genérica, que combina elementos de a dos.

El código muestra cómo sumar los montos de ventas con `mapToInt(Venta::monto).sum()`, contar ventas mayores a 25 con `filter(...).count()`, verificar si alguna venta supera 100 con `anyMatch(...)` y multiplicar 2, 3 y 4 con `reduce(1, (a,b)->a*b)`.

Cuando uses `reduce`, recuerda que el primer parámetro es el valor inicial; si lo omites, el resultado será un `Optional` que puede estar vacío.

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
`collect` construye el resultado que necesites: un texto, un mapa o grupos. Las recetas están en la clase `Collectors`. `groupingBy` agrupa elementos como un `GROUP BY` en SQL.

En el ejemplo, `Collectors.groupingBy(Venta::vendedor, TreeMap::new, Collectors.summingInt(Venta::monto))` crea un mapa ordenado por vendedor con la suma de sus montos. Luego, `map(Venta::vendedor).distinct().collect(Collectors.joining(" y "))` genera una cadena con los vendedores únicos separados por “ y ”.

No confundir `collect` con `toList()`: `collect` es más flexible y permite crear cualquier tipo de colección o estructura de datos, mientras que `toList()` siempre devuelve una lista.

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
Algunas operaciones pueden no encontrar nada, como `max` o `findFirst`. Por eso devuelven un `Optional`, una caja que puede estar vacía y te obliga a decidir qué hacer si está vacía.

El ejemplo muestra cómo `findFirst()` devuelve un `Optional<Integer>` que se verifica con `isPresent()` y se extrae con `orElse(0)`. También se demuestra cómo usar `map` sobre el `Optional` para crear un mensaje y `orElse` para un valor por defecto.

Evita usar `get()` directamente sobre un `Optional` sin comprobar si está presente; eso lanzará una excepción si la caja está vacía. Utiliza `orElse`, `orElseGet` o `ifPresent` para manejar el caso vacío.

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
`sorted()` ordena los elementos; con un `Comparator` puedes elegir el criterio. `limit(n)` deja pasar solo los primeros `n` elementos. El orden de las operaciones importa: ordenar antes de limitar da los mejores, mientras que limitar antes de ordenar devuelve los primeros que llegaron.

En el ejemplo, `notas.stream().sorted().toList()` devuelve las notas ordenadas ascendentemente. `sorted(Comparator.reverseOrder()).limit(2).toList()` devuelve las dos notas más altas. `limit(2).sorted().toList()` devuelve las dos primeras notas en el orden original, luego las ordena.

Ten cuidado con la combinación de `limit` y `sorted`: si necesitas los mejores elementos, primero ordena y después limita; si solo quieres los primeros que aparecen, limita primero y luego ordena.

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
Un stream debe consumirse una sola vez; si lo guardas en una variable y lo usas de nuevo, obtendrás una `IllegalStateException`. Además, modificar variables externas dentro de `map` rompe la inmutabilidad y la ventaja de los streams.

El código muestra que `s.count()` funciona la primera vez, pero la segunda lanza una excepción. La solución es crear un nuevo stream o trabajar con la colección original: `datos.stream().count()` y `datos.stream().max(...)` son seguros.

Evita usar `map` para efectos secundarios. Si necesitas cambiar algo externo, considera usar un bucle `for` o una operación que no dependa de la inmutabilidad del stream.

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
