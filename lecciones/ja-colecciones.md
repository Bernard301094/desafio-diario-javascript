## Tres formas de guardar
Imagina tres contenedores: una lista es como una fila de espera donde el orden importa y puedes repetir nombres. Un set es como una lista de invitados únicos, donde nadie aparece dos veces. Un map es como una agenda de contactos que asocia un nombre a un número de teléfono.

En el código, se crea una lista con ArrayList y un set con TreeSet. Al añadir frutas, la lista guarda todas las apariciones, mientras que el set elimina los duplicados automáticamente. Luego se usa un TreeMap para el stock, donde la clave uva se actualiza de 5 a 9 unidades, mostrando cómo el mapa sobrescribe valores existentes.

Elige la estructura según tu necesidad: si necesitas saber cuántas veces aparece algo, usa un Map. Si solo te interesa si algo existe, un Set es más eficiente porque no almacena duplicados innecesariamente.

```java
List<String> lista = new ArrayList<>();
Set<String> unicos = new TreeSet<>();
for (String f : "uva,kiwi,uva".split(",")) {
  lista.add(f);
  unicos.add(f);
}
System.out.println(lista);
System.out.println(unicos);

Map<String, Integer> stock = new TreeMap<>();
stock.put("uva", 5);
stock.put("kiwi", 2);
stock.put("uva", 9);
System.out.println(stock);
```
> [uva, kiwi, uva]
> [kiwi, uva]
> {kiwi=2, uva=9}

? Quieres saber si un correo ya se registró, entre un millón. ¿Qué usas?
+ Un `Set`: `contains` es inmediato
- Una `List`: `contains` también existe | Existe, pero mira uno por uno.
- Un array ordenado | Funciona, pero hay que mantenerlo ordenado a mano.
= `HashSet` y `HashMap` no guardan ningún orden. `TreeSet` y `TreeMap` ordenan; los `Linked…` respetan el de llegada.

## Contar y agrupar con un Map
A veces necesitas saber cuántas veces aparece cada elemento. Un Map es ideal para esto, ya que puedes usar la palabra como clave y la cantidad como valor. Esto te permite agrupar y contar datos de forma rápida y ordenada.

El código divide un texto en palabras y usa el método merge para sumar 1 a la cuenta de cada palabra. Si la palabra ya existe, suma; si no, la crea. Luego se recorre el mapa con entrySet para imprimir cada palabra y su frecuencia, y se usa getOrDefault para buscar una palabra que no está, devolviendo 0.

Evita usar get directamente si la clave podría no existir, ya que devuelve null y puede causar errores. Usa getOrDefault para tener un valor de respaldo seguro cuando la clave no se encuentra en el mapa.

```java
String texto = "pan miel pan té pan";
Map<String, Integer> veces = new TreeMap<>();
for (String p : texto.split(" ")) {
  veces.merge(p, 1, Integer::sum);
}

for (Map.Entry<String, Integer> e
    : veces.entrySet()) {
  System.out.println(e.getKey() + " " + e.getValue());
}
System.out.println(veces.getOrDefault("sal", 0));
```
> miel 1
> pan 3
> té 1
> 0

? ¿Qué pasa con `int n = veces.get("sal");`?
+ `NullPointerException`: no se puede sacar un `int` de `null`
- `n` vale 0 | Es lo que hace `getOrDefault("sal", 0)`.
- No compila | Compila, porque `get` podría dar un número.
= Es un `null` escondido: la conversión de `Integer` a `int` no se ve en el código.

## Ordenar
Ordenar datos es útil para encontrar cosas rápidamente o mostrarlas de forma lógica. Los tipos básicos como números y textos ya tienen un orden natural, pero tus propias clases necesitan instrucciones específicas sobre cómo comparar sus atributos.

Se define un record Producto con nombre y precio. La lista se ordena primero por precio usando Comparator.comparing, y en caso de empate, por nombre con thenComparing. Luego se reordena en sentido inverso usando reversed, mostrando cómo cambiar la lógica de comparación sin modificar la clase.

Recuerda que el orden natural de los objetos no siempre es el que necesitas. Define siempre un Comparator claro que especifique qué atributo es prioritario y cómo resolver los empates para evitar resultados inesperados.

```java
record Producto(String nombre, double precio) {}

List<Producto> p = new ArrayList<>(List.of(
  new Producto("Té", 8),
  new Producto("Miel", 15),
  new Producto("Café", 8)
));

p.sort(Comparator.comparing(Producto::precio)
  .thenComparing(Producto::nombre));
for (Producto x : p) System.out.println(x.nombre());

p.sort(Comparator.comparing(Producto::precio)
  .reversed());
System.out.println(p.get(0).nombre());
```
> Café
> Té
> Miel
> Miel

? ¿Y si la clase tiene un orden natural, como una fecha?
+ Cumple `Comparable` y escribe `compareTo`
- Hay que ordenar a mano con un `for` | Nunca hace falta.
- Se ordena por el primer campo | Java no adivina qué campo importa.
= `compareTo` devuelve negativo, cero o positivo. `Integer.compare(a, b)` te lo calcula sin sorpresas.

## Tus propias cajas genéricas
Los genéricos son como cajas que puedes etiquetar con el tipo de contenido que aceptan. Esto evita errores al mezclar tipos diferentes y te permite escribir código reutilizable que funciona con cualquier tipo de dato, siempre que cumpla ciertas condiciones.

Se crea una clase Caja genérica que guarda un contenido de tipo T. Al instanciarla como Caja<String>, solo acepta textos. También se define un método mayor que exige que el tipo sea comparable, permitiendo encontrar el elemento más grande en una lista de números o textos sin necesidad de conversiones manuales.

No olvides usar extends Comparable<T> si tu método genérico necesita comparar elementos. Esto garantiza que el tipo de dato que recibas tenga la capacidad de ordenarse, evitando errores en tiempo de ejecución.

```java
class Caja<T> {
  private T contenido;
  void poner(T algo) { contenido = algo; }
  T sacar() { return contenido; }
}

static <T extends Comparable<T>> T mayor(List<T> l) {
  T m = l.get(0);
  for (T x : l) if (x.compareTo(m) > 0) m = x;
  return m;
}

Caja<String> c = new Caja<>();
c.poner("carta");
System.out.println(c.sacar().length());
System.out.println(mayor(List.of(3, 9, 4)));
System.out.println(mayor(List.of("uva", "kiwi")));
```
> 5
> 9
> uva

? ¿Por qué no usar `Object` y listo?
+ Habría que hacer un cast al sacar, y nada impediría poner otra cosa
- `Object` no se puede guardar | Se puede, pero se pierde de qué tipo era.
- Los genéricos son más rápidos | La razón es que los errores se ven al compilar.
= Es la misma idea que en TypeScript: `Caja<T>`.

## Una fila con dos puntas
Un Deque es como una fila donde puedes entrar y salir por ambos extremos. Esto es útil en algoritmos donde necesitas acceder a los elementos más recientes o más antiguos rápidamente, como en pilas o colas de tareas.

El código crea un ArrayDeque y añade nombres por el final y el inicio. Luego se extraen elementos con pollFirst y pollLast, mostrando cómo se vacía la estructura desde ambos lados. Al final, se usa Optional para manejar el caso donde la cola está vacía y pollFirst devuelve null.

Usa Optional cuando un método puede no tener un resultado. Esto te obliga a verificar si el valor existe antes de usarlo, evitando errores de puntero nulo y haciendo tu código más robusto y legible.

```java
Deque<String> fila = new ArrayDeque<>();
fila.addLast("Ana");
fila.addLast("Leo");
fila.addFirst("Eva");

System.out.println(fila.pollFirst());
System.out.println(fila.pollLast());
System.out.println(fila);

fila.clear();
Optional<String> nadie =
  Optional.ofNullable(fila.pollFirst());
System.out.println(nadie.isPresent());
```
> Eva
> Leo
> [Ana]
> false

? Quieres un botón «Deshacer». ¿Qué pareja usas?
+ `addLast` y `pollLast`
- `addLast` y `pollFirst` | Desharía lo primero que hiciste, no lo último.
- `addFirst` y `pollLast` | También es una fila normal: sale lo más antiguo.
= Entrar y salir por el mismo lado es una pila.

## Error típico: equals sin hashCode
En Java, dos objetos pueden ser lógicamente iguales pero tener diferentes códigos de hash. Si no implementas ambos métodos correctamente, las colecciones basadas en hash como HashSet no reconocerán los duplicados, rompiendo su lógica de unicidad.

Se muestra una clase Mala que implementa equals pero no hashCode, lo que causa problemas en conjuntos. Luego se usa un record Buena, que genera automáticamente ambos métodos correctos. Al añadir dos instancias iguales al set, el tamaño sigue siendo 1, demostrando que el hash y la igualdad trabajan juntos.

Siempre que escribas equals, escribe también hashCode. La mejor práctica es usar records para clases de datos simples, ya que Java genera estos métodos de forma correcta y consistente para ti.

```java
class Mala {
  int id;
  Mala(int id) { this.id = id; }
  public boolean equals(Object o) {
    return o instanceof Mala m && m.id == id;
  }
}
record Buena(int id) {}

System.out.println(new Mala(1).equals(new Mala(1)));

Set<Buena> s = new HashSet<>();
s.add(new Buena(1));
s.add(new Buena(1));
System.out.println(s.size());
```
> true
> 1

? Si agregas dos `Mala(1)` a un `HashSet`, ¿cuántas quedan casi siempre?
+ Dos: cada una da un `hashCode` distinto
- Una, porque `equals` dice que son iguales | No llega a preguntarlo: las busca en lugares distintos.
- Ninguna: da un error | No avisa de nada, y por eso cuesta encontrarlo.
= Regla: si dos objetos son iguales, su `hashCode` también. `Objects.hash(id)` lo calcula.
