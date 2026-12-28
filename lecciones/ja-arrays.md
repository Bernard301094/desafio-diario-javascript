## Arrays: tamaño fijo
Un array guarda varios valores del mismo tipo. Al crearlo se decide cuántos, y ya no cambia. `length` va sin paréntesis.

Si no le das valores, empieza con ceros, `false` o `null`.

```java
int[] ventas = new int[3];
ventas[0] = 5;
ventas[2] = 8;

String[] dias = {"lun", "mar"};
System.out.println(ventas.length);
System.out.println(ventas[1]);
System.out.println(Arrays.toString(ventas));
System.out.println(dias[1]);
```
> 3
> 0
> [5, 0, 8]
> mar

? ¿Qué se ve si imprimes el array sin `Arrays.toString`?
+ Algo como `[I@1b6d3586`
- `[5, 0, 8]` | Un array no sabe mostrarse solo.
- Un error | Imprime, pero no lo que quieres.
= Lo mismo pasa al comparar: `==` dice si son el mismo array. Para el contenido, `Arrays.equals`.

## Listas: crecen
Cuando no sabes cuántos van a ser, usa `ArrayList`. Entre `< >` va qué guarda: solo clases, así que para números es `Integer`.

Se declara como `List` y se crea como `ArrayList`: después vas a ver por qué.

```java
List<String> tareas = new ArrayList<>();
tareas.add("Contar");
tareas.add("Ordenar");
tareas.add(0, "Abrir");

System.out.println(tareas);
System.out.println(tareas.size());
System.out.println(tareas.get(1));
tareas.remove("Contar");
System.out.println(tareas.contains("Contar"));
```
> [Abrir, Contar, Ordenar]
> 3
> Contar
> false

? ¿Cómo se pide el primer elemento de una lista?
+ `lista.get(0)`
- `lista[0]` | Los corchetes son solo para arrays.
- `lista.first` | No es una propiedad. Desde Java 21 existe `lista.getFirst()`.
= Array: `length` y `[i]`. Lista: `size()` y `get(i)`. Texto: `length()` y `charAt(i)`. Al principio se mezclan.

## Números dentro de una lista
Java convierte solo entre `int` e `Integer`: lo guarda en una caja y lo saca. Casi nunca se nota.

Se nota al quitar: `remove(1)` quita la posición 1, y no el número 1.

```java
List<Integer> n = new ArrayList<>(
  List.of(5, 1, 9)
);
n.remove(1);
System.out.println(n);
n.remove(Integer.valueOf(9));
System.out.println(n);

int suma = 0;
for (int x : n) suma += x;
System.out.println(suma);
```
> [5, 9]
> [5]
> 5

?? ¿Qué quitó el primer `remove`?
+ El 1, porque estaba en la posición 1
- El 1, porque es el valor que le pediste | Coincidió. Con un `int`, siempre es la posición.
- El 5 | Está en la posición 0.
= Con `Integer.valueOf(9)` le pasas un objeto, y busca ese valor.

## Listas que no cambian
`List.of` crea una lista fija: sirve para datos que no van a cambiar. Si intentas agregar algo, da un error al ejecutar.

Para tener una que sí cambie, se copia en un `ArrayList`.

```java
List<String> fija = List.of("uva", "pera");
try {
  fija.add("kiwi");
} catch (UnsupportedOperationException e) {
  System.out.println("No se puede");
}

List<String> libre = new ArrayList<>(fija);
libre.add("kiwi");
Collections.sort(libre);
System.out.println(libre);
```
> No se puede
> [kiwi, pera, uva]

? Un método tuyo devuelve la lista interna de productos. ¿Cómo evitas que otros la cambien?
+ Devuelvo `List.copyOf(productos)`
- Aviso en un comentario | Tarde o temprano alguien no lo lee.
- La declaro `final` | `final` impide cambiar la variable por otra lista, no lo que tiene adentro.
= `List.copyOf` da una copia fija: quien intente cambiarla se entera enseguida.

## Error típico: quitar mientras recorres
Si quitas elementos dentro de un `for` corto, la lista se da cuenta y lanza `ConcurrentModificationException`.

Para quitar los que cumplen algo está `removeIf`.

```java
List<Integer> stock = new ArrayList<>(
  List.of(0, 5, 0, 3)
);
try {
  for (Integer s : stock) {
    if (s == 0) stock.remove(s);
  }
} catch (ConcurrentModificationException e) {
  System.out.println("La cambiaste al recorrerla");
}

stock.removeIf(s -> s == 0);
System.out.println(stock);
```
> La cambiaste al recorrerla
> [5, 3]

? ¿Por qué Java no lo permite?
+ Al quitar uno, los demás cambian de lugar y se saltaría alguno
- Porque ocupa demasiada memoria | No tiene que ver con la memoria.
- Porque las listas son fijas | `ArrayList` sí cambia; el problema es hacerlo durante el recorrido.
= Es el mismo error que en JavaScript con `splice`. Allí nadie te avisa.
