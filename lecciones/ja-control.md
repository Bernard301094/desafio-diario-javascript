## Repetir contando
El `for` de siempre: empezar, hasta cuándo, y qué hacer después de cada vuelta. La variable existe solo dentro del bucle.

`break` sale y `continue` pasa a la vuelta siguiente.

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
`&&` es «y», `||` es «o», `!` es «no». Se evalúan de izquierda a derecha y se detienen en cuanto se sabe el resultado.

Eso permite protegerse: primero se pregunta si no es `null`, y solo después se usa.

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
El `switch` moderno usa flechas y puede dar un valor. Cada caso acepta varias opciones, y si faltan casos, no compila.

Si un caso necesita varias líneas, van entre llaves y terminan en `yield`.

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
Para pasar por todos los elementos, el `for` corto no usa posiciones: «por cada precio de precios».

`do … while` hace la primera vuelta antes de preguntar.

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
Con `<=` y el tamaño, la última vuelta pide una posición que no existe. Java se detiene con `ArrayIndexOutOfBoundsException` y dice cuál pediste.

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
