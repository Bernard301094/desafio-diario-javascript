## Repetir contando
Piensa en el `for` como una cinta de contabilidad: defines dónde empiezas, cuándo te detienes y cómo avanzas. La variable de control solo vive dentro de ese ciclo, lo que mantiene tu espacio de nombres limpio y ordenado.

En el ejemplo, `i` va de 1 a 10. Si `i` es par, `continue` salta a la siguiente iteración sin imprimir. Si `i` supera 7, `break` detiene todo el bucle inmediatamente. Por eso solo verás los impares 1, 3, 5 y 7 antes de la palabra fin.

Evita usar `break` y `continue` sin necesidad, ya que dificultan leer la lógica. Asegúrate de que la condición de parada en el `for` sea clara para no crear bucles infinitos por un error de comparación.

```java
for (int i = 1; i <= 10; i++) {
  if (i % 2 == 0) continue;
  if (i > 7) break;
  System.out.print(i + " ");
}
System.out.println("fin");
```
> 1 3 5 7 fin

? Este bucle, ¿cuántas veces repite? `for (int i = 0; i < 5; i++)`
+ Cinco: con `i` de 0 a 4
- Cinco: con `i` de 1 a 5 | Empieza en 0.
- Seis: con `i` de 0 a 5 | Con `<`, el 5 queda afuera.
= Para recorrer posiciones siempre se empieza en 0 y se usa `<`.

## Una condición con varias partes
Los operadores lógicos `&&` (y), `||` (o) y `!` (no) combinan condiciones. Java evalúa de izquierda a derecha y se detiene en cuanto el resultado es seguro, lo que se llama evaluación de cortocircuito.

Primero se verifica que `nombre` no sea `null`. Solo si es verdad, se llama a `nombre.length()`. Esto evita un error fatal. Luego, se calcula si la tienda está abierta usando `hora >= 9 && hora < 18` y se imprime el estado con el operador ternario.

Siempre coloca la comprobación de `null` antes de usar métodos del objeto. Un error común es confiar en que la variable tiene valor cuando podría estar vacía, causando una `NullPointerException` en tiempo de ejecución.

```java
String nombre = null;
if (nombre != null && nombre.length() > 3) {
  System.out.println("Largo");
} else {
  System.out.println("Corto o vacío");
}

int hora = 14;
boolean abierto = hora >= 9 && hora < 18;
System.out.println(abierto ? "Abierto" : "Cerrado");
```
> Corto o vacío
> Abierto

? ¿Qué pasa si escribes las dos partes al revés?
+ Un `NullPointerException`: usa `nombre` antes de comprobarlo
- Nada, el orden no importa | El orden decide si se llega a la segunda parte.
- No compila | Es válido; el problema aparece al ejecutar.
= Un `&` solo también es válido, pero evalúa siempre las dos partes.

## switch que devuelve
El `switch` moderno en Java es más seguro y expresivo. Usa flechas para asignar valores directamente y exige que cubras todos los casos posibles. Si falta uno, el compilador te lo indicará antes de ejecutar el código.

Aquí, `mes` es 2. El caso `case 2` ejecuta varias líneas: imprime un mensaje y usa `yield` para devolver 28. Los meses 4, 6, 9 y 11 devuelven 30 directamente. El `default` cubre el resto con 31. El resultado final se guarda en `dias`.

No olvides usar `yield` cuando un caso tenga múltiples instrucciones. Si intentas usar `return` dentro de un `switch` que asigna a una variable, el compilador fallará porque espera un valor local para la asignación.

```java
int mes = 2;

int dias = switch (mes) {
  case 4, 6, 9, 11 -> 30;
  case 2 -> {
    System.out.println("¡Febrero!");
    yield 28;
  }
  default -> 31;
};
System.out.println(dias);
```
> ¡Febrero!
> 28

? ¿Qué cambia con el `switch` antiguo, el de `case 2:` con dos puntos?
+ En el antiguo, sin `break` sigue con el caso de abajo
- Nada, solo la forma de escribirlo | La flecha ejecuta solo ese caso.
- El antiguo no acepta textos | Los dos aceptan `String`, números y enums.
= Ese `break` olvidado es un clásico. Con las flechas no puede pasar.

## Recorrer sin contar
El `for-each` es ideal cuando solo necesitas leer los elementos y no su posición. Es más legible que contar índices. Por otro lado, el `do...while` garantiza que el código se ejecute al menos una vez, aunque la condición inicial sea falsa.

El primer bucle suma cada `precio` del arreglo `precios` en `total` sin usar índices. El segundo bloque divide `n` entre 3 y cuenta los `pasos`. Como `n` empieza en 100, la división ocurre primero y luego se verifica si `n` sigue siendo mayor que 0.

Usa `for-each` para iterar sobre colecciones simples. Ten cuidado con `do...while` si la lógica depende de que la condición sea falsa desde el inicio, ya que se ejecutará una iteración extra que quizás no esperabas.

```java
double[] precios = {4.5, 10, 2.25};
double total = 0;
for (double precio : precios) {
  total += precio;
}
System.out.println(total);

int n = 100, pasos = 0;
do {
  n /= 3;
  pasos++;
} while (n > 0);
System.out.println(pasos);
```
> 16.75
> 5

? ¿Cuándo necesitas el `for` con posiciones?
+ Para saber en qué lugar estás, o cambiar los elementos
- Cuando hay más de diez elementos | La cantidad no importa.
- Nunca: el corto hace todo | No te da la posición, y asignar a `precio` no cambia el array.
= Empieza por el corto. Si te falta la posición, cambia.

## Error típico: una vuelta de más
Un error clásico es usar `<=` con la longitud de un arreglo. Los índices empiezan en 0, así que el último índice válido es `length - 1`. Pedir el elemento `length` intenta acceder a una posición inexistente.

En el código, `dias.length` es 3. El bucle con `i <= 3` intenta imprimir `dias[3]`, lo cual no existe. Java lanza una `ArrayIndexOutOfBoundsException`. El bloque `catch` captura este error e imprime el mensaje específico que indica qué índice falló.

Siempre usa `<` en lugar de `<=` al recorrer arreglos con índices. Si necesitas capturar errores, usa `try-catch` solo cuando puedas manejar la excepción de forma útil, no para ocultar fallos lógicos básicos.

```java
String[] dias = {"lun", "mar", "mié"};

try {
  for (int i = 0; i <= dias.length; i++) {
    System.out.println(dias[i]);
  }
} catch (ArrayIndexOutOfBoundsException e) {
  System.out.println(e.getMessage());
}
```
> lun
> mar
> mié
> Index 3 out of bounds for length 3

?? ¿Qué haría JavaScript en esa vuelta de más?
+ Daría `undefined` y seguiría
- El mismo error | JavaScript no se queja al leer una posición que no existe.
- No terminaría nunca | El bucle termina igual, una vuelta después.
= Que Java se detenga es bueno: el error se ve donde ocurre, y no tres funciones más tarde.
