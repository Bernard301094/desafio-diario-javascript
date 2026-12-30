## Tres formas de guardar
`List` guarda en orden y acepta repetidos. `Set`, sin repetidos. `Map`, un valor por cada clave.

Elegir bien ahorra código: con un `Set` no tienes que preguntar si ya estaba.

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
`get` devuelve `null` si la clave no está. `getOrDefault` da otro valor, y `merge` suma a lo que haya.

Para recorrer clave y valor, `entrySet`.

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
`sort` necesita saber cómo comparar. Los números y los textos ya tienen un orden. Para tus clases, le das un `Comparator`: por qué dato, y qué hacer si empatan.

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
`<T>` es un tipo que se decide al usarla. `Caja<String>` solo acepta textos, y al sacar uno ya es un `String`, sin cast.

Con `<T extends Comparable<T>>` exiges que se puedan comparar.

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
Un `Deque` es una fila a la que se entra y se sale por los dos lados: `addLast` y `addFirst` agregan, `pollFirst` y `pollLast` sacan. Si está vacía, `poll` devuelve `null`.

Cuando un método puede no tener nada que devolver, `Optional.ofNullable` guarda el valor en una caja, y si es `null`, la deja vacía.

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
`HashSet` y `HashMap` buscan primero por `hashCode` y después con `equals`. Si escribes uno y olvidas el otro, dos objetos iguales quedan como distintos.

Un `record` trae los dos bien hechos.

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
