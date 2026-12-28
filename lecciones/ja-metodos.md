## Un método con tipos
Un método dice qué recibe y qué devuelve. El tipo va antes del nombre: `int doble(int n)`. Si no devuelve nada, `void`.

`static` significa que se puede llamar sin crear un objeto. Por ahora los nuestros van a ser así.

```java
static int doble(int n) {
  return n * 2;
}

static void saludar(String nombre) {
  System.out.println("Hola, " + nombre);
}

saludar("Ana");
System.out.println(doble(21));
```
> Hola, Ana
> 42

? ¿Qué pasa si `doble` no tiene `return`?
+ No compila: prometió un `int`
- Devuelve 0 | Java no inventa un valor.
- Devuelve `null` | Un `int` no puede ser `null`, y además no compila.
= «missing return statement» también aparece si falta en uno de los caminos de un `if`.

## Lo que se pasa es una copia
Java copia el valor de la variable. Si es un número, el método trabaja con su propia copia. Si es un objeto, se copia el camino para llegar: los dos llegan al mismo objeto.

```java
static void cambiar(int n, int[] lista) {
  n = 99;
  lista[0] = 99;
}

int numero = 1;
int[] datos = {1, 2};
cambiar(numero, datos);
System.out.println(numero);
System.out.println(datos[0]);
```
> 1
> 99

? Un método hace `lista = new int[]{7};` con el array que recibió. ¿Qué ve quien lo llamó?
+ Su array, sin cambios
- El array nuevo, con el 7 | Solo cambió adónde apunta la copia del método.
- Un error | Es válido: reemplaza la variable local.
= Cambiar el contenido se ve desde afuera. Cambiar la variable, no.

## El mismo nombre, distintos datos
Puede haber varios métodos con el mismo nombre si reciben cosas distintas: se llama sobrecarga. Java elige según lo que le pases.

No alcanza con que cambie lo que devuelven.

```java
static double area(double lado) {
  return lado * lado;
}
static double area(double base, double altura) {
  return base * altura;
}

System.out.println(area(3));
System.out.println(area(3, 5));
```
> 9.0
> 15.0

? ¿Se puede agregar `static int area(double lado)`?
+ No: recibe lo mismo que el primero
- Sí, porque devuelve otro tipo | Java no podría saber cuál quieres en `area(3)`.
- Sí, si está más abajo | El orden no importa.
= `System.out.println` es uno de los más sobrecargados: hay una versión por cada tipo.

## Cuántos quieras
Con `int... numeros`, el método acepta cualquier cantidad, y adentro es un array. Va siempre al final.

```java
static int suma(int... numeros) {
  int total = 0;
  for (int n : numeros) total += n;
  return total;
}

System.out.println(suma());
System.out.println(suma(1, 2, 3));
System.out.println(suma(new int[]{10, 20}));
```
> 0
> 6
> 30

?? ¿Cuánto vale `numeros` en `suma()`?
+ Un array vacío
- `null` | Es un array de verdad, sin elementos: por eso el bucle no falla.
- No compila sin datos | Cero también es una cantidad válida.
= `String.format` y `List.of` funcionan así.

## Error típico: variables sin valor
Una variable dentro de un método no tiene valor hasta que se lo das. Si hay algún camino en que podría faltar, no compila.

Las variables viven solo dentro de sus llaves.

```java fijo
int descuento;
if (esSocio) {
  descuento = 10;
}
System.out.println(descuento);
// error: variable descuento might not
// have been initialized
```

? ¿Cuál es la mejor solución?
+ Darle un valor en los dos casos, con un `else` o al crearla
- Quitar el `if` | Entonces todos tendrían descuento.
- Imprimirla dentro de un `try` | No es un error al ejecutar: el programa no compila.
= `int descuento = esSocio ? 10 : 0;` lo dice todo en una línea.
