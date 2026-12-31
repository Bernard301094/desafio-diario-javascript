## Un método con tipos
Un método en Java declara qué tipo de dato devuelve y qué parámetros recibe. El tipo precede al nombre: `int doble(int n)`. Si no devuelve nada se escribe `void`.

En el ejemplo, `static int doble(int n)` devuelve el doble de `n`. `static void saludar(String nombre)` imprime un saludo. Ambos se llaman sin crear una instancia de la clase.

Evita confundir `static` con `void`; `static` solo indica que el método pertenece a la clase, no que no devuelve nada.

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
En Java, los argumentos se pasan por valor. Para tipos primitivos, el método recibe una copia; para objetos, copia la referencia, por lo que ambos apuntan al mismo objeto.

El método `cambiar(int n, int[] lista)` asigna 99 a `n` (copia) y cambia el primer elemento de `lista`. Al imprimir, `numero` sigue 1, pero `datos[0]` es 99.

No esperes que cambiar el parámetro primitivo modifique la variable original; solo los objetos pueden ser alterados dentro del método.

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
La sobrecarga permite varios métodos con el mismo nombre pero diferentes firmas. Java elige el método correcto según los tipos y número de argumentos.

Los métodos `area(double lado)` y `area(double base, double altura)` comparten nombre; al llamar con un argumento se usa el primero, con dos el segundo.

No confundir sobrecarga con sobreescritura; la firma debe cambiar en parámetros, no solo en el tipo de retorno.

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
Los parámetros varargs (`int... numeros`) permiten pasar cualquier cantidad de argumentos. Internamente se trata como un array y debe colocarse al final de la lista de parámetros.

El método `suma(int... numeros)` suma todos los valores recibidos. Se llama con `suma()`, `suma(1,2,3)` o `suma(new int[]{10,20})`.

Recuerda que varargs es un array, así que puedes usar índices o bucles foreach, pero no puedes pasar `null` sin crear un array vacío.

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
En Java, las variables locales deben inicializarse antes de usarse. Si existe una ruta de ejecución que no asigna valor, el compilador falla.

El ejemplo muestra `int descuento;` sin inicializar; si `esSocio` es falso, `descuento` no se asigna y el `println` provoca error.

Inicializa siempre las variables locales o proporciona un valor por defecto para evitar errores de compilación.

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
