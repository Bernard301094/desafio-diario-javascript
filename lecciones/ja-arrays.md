## Arrays: tamaño fijo
Un array es como una fila de cajas numeradas donde metes objetos del mismo tipo. Una vez que decides cuántas cajas hay, no puedes agregar más ni quitarlas; su tamaño es inamovible. Por eso, solo úsalos cuando sepas con certeza cuántos elementos necesitas.

En el código, `ventas` se crea con espacio para tres enteros. Al asignar `ventas[0] = 5` y `ventas[2] = 8`, el índice 1 queda vacío y toma el valor por defecto, que es 0. La propiedad `length` indica cuántos espacios tiene, sin usar paréntesis. El array `dias` se inicializa directamente con dos cadenas, y `dias[1]` recupera el segundo elemento, que es "mar".

Recuerda que los arrays no tienen métodos para añadir o borrar elementos. Si intentas acceder a un índice que no existe, el programa fallará. Para mostrar el contenido completo de un array de forma legible, usa siempre `Arrays.toString()`, ya que imprimirlo directamente mostrará solo la dirección de memoria.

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
Una lista es como una lista de la compra que puedes extender cuando quieras. A diferencia del array, no necesitas saber de antemano cuántos elementos tendrá. Es ideal para datos que van llegando o cambiando, como tareas pendientes o mensajes de chat.

Aquí se declara `tareas` como `List<String>` pero se crea con `ArrayList`. Usamos `add` para insertar elementos al final y `add(0, "Abrir")` para meter uno al principio, desplazando los demás. El método `size()` devuelve la cantidad actual, y `get(1)` recupera el segundo elemento. Al usar `remove("Contar")`, se borra esa cadena específica, no la posición.

No confundas `List` con `ArrayList`. `List` es la interfaz (el contrato de lo que puede hacer) y `ArrayList` es la implementación concreta. Al declarar la variable como `List`, tu código es más flexible porque podrías cambiar la implementación interna sin alterar el resto del programa.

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
Java trata los números primitivos como cajas especiales cuando los metes en listas. Este proceso se llama autoboxing: convierte un `int` en un objeto `Integer` para guardarlo, y lo desboxea al sacarlo. Casi siempre es transparente, pero hay un truco peligroso al borrar elementos.

En el ejemplo, `n` contiene 5, 1 y 9. Al llamar `n.remove(1)`, Java interpreta que quieres borrar el elemento en la posición 1, que es el número 1, dejando la lista como [5, 9]. Si luego llamas `n.remove(Integer.valueOf(9))`, ahora sí borras el valor 9. Al final, el bucle `for` suma los elementos restantes, dando un total de 5.

El error más común es usar `remove(indice)` cuando en realidad quieres borrar un valor específico. Para borrar un valor numérico, debes pasar el objeto `Integer` o usar `removeIf`. Si no lo haces, borrarás la posición equivocada y tu lógica de datos se romperá silenciosamente.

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
A veces necesitas una lista que nadie pueda modificar, como una configuración del sistema o una lista de constantes. `List.of` crea estas listas inmutables de forma muy eficiente. Si alguien intenta cambiarla, el programa se detiene con un error claro.

El código crea `fija` con dos frutas. Al intentar `fija.add("kiwi")`, se lanza una excepción que capturamos para mostrar un mensaje. Luego, copiamos esa lista inmutable a una nueva `ArrayList` llamada `libre`. Ahora sí podemos agregar "kiwi" y usar `Collections.sort` para ordenar alfabéticamente, mostrando uva, pera y kiwi ordenados.

Si necesitas trabajar con datos que no deben cambiar, usa `List.of`. Si luego necesitas modificarlos, no intentes editar la lista original; crea una copia nueva en un `ArrayList`. Esto protege tus datos originales de cambios accidentales y hace tu código más predecible.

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
Imagina que estás contando personas en una fila y de repente sacas a una del medio. El conteo se desordena y no sabes quién sigue. En Java, si quitas elementos mientras recorres una lista con un bucle `for`, el sistema detecta la inconsistencia y lanza una excepción para protegerte.

El ejemplo intenta borrar los ceros de `stock` dentro de un bucle `for`. Al borrar el primer cero, la lista cambia de tamaño y el bucle pierde su referencia, provocando la excepción. La solución correcta está abajo: `stock.removeIf(s -> s == 0)`. Este método revisa cada elemento y borra los que cumplen la condición sin romper la estructura de la lista.

Nunca uses `remove` dentro de un bucle `for` corto sobre una lista. Siempre que necesites filtrar o borrar elementos basándos en su valor, usa `removeIf` con una expresión lambda. Es más seguro, más legible y evita errores de ejecución difíciles de depurar.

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
