## Primitivos y objetos
Hay ocho tipos primitivos, en minúscula. Los que más vas a usar: `int`, `long`, `double`, `boolean` y `char`. Guardan el valor directamente.

Todo lo demás son objetos, como `String`. La variable no guarda el objeto, sino cómo llegar a él.

```java
int unidades = 12;
long poblacion = 8_000_000_000L;
double peso = 1.5;
char letra = 'A';

System.out.println(poblacion);
System.out.println(letra + 1);
System.out.println((char) (letra + 1));
```
> 8000000000
> 66
> B

?? ¿Por qué `letra + 1` da 66?
+ Un `char` es un número por dentro, y la suma da un `int`
- Porque suma los textos | Las comillas simples no son un texto: son una sola letra.
- Es un error de Java | Es la regla: al operar, `char` pasa a `int`.
= `'A'` es un `char` y `"A"` es un `String`. No son intercambiables.

## La división que corta
Entre dos `int`, la división da un `int`: los decimales se pierden, sin avisar. Alcanza con que uno sea `double` para que el resultado tenga decimales.

`%` da el resto.

```java
System.out.println(7 / 2);
System.out.println(7 / 2.0);
System.out.println(7 % 2);

int aciertos = 3, total = 4;
System.out.println(aciertos / total * 100);
System.out.println(100.0 * aciertos / total);
```
> 3
> 3.5
> 1
> 0
> 75.0

? ¿Qué imprime?
```java
double mitad = 5 / 2;
System.out.println(mitad);
```
+ `2.0`
- `2.5` | La división ya se hizo entre enteros cuando se guarda.
- `2` | Un `double` siempre muestra el decimal.
= El tipo de la variable no cambia la cuenta: primero se divide y después se guarda.

## Pasar de un tipo a otro
De uno pequeño a uno grande es automático: un `int` entra en un `double`. Al revés se pueden perder datos, y Java exige que lo pidas con un cast: `(int)`.

Un cast no redondea: corta.

```java
int entero = 9;
double decimal = entero;
System.out.println(decimal);

double precio = 9.99;
int cortado = (int) precio;
long redondeado = Math.round(precio);
System.out.println(cortado + " " + redondeado);
```
> 9.0
> 9 10

? ¿Por qué `int n = 3.7;` no compila?
+ Se perdería el `.7`, y Java quiere que lo decidas tú
- Porque falta comillas | Los números no llevan comillas.
- Porque `3.7` es un `float` | Es un `double`. Para `float` se escribe `3.7f`.
= El mensaje es «possible lossy conversion»: posible pérdida de datos.

## Los números tienen un límite
Un `int` llega a 2147483647. Si te pasas, da la vuelta y queda negativo, sin ningún error. Para cantidades grandes usa `long`.

Y `double` guarda aproximaciones: para dinero se usa `BigDecimal`, o centavos en un `long`.

```java
int maximo = Integer.MAX_VALUE;
System.out.println(maximo + 1);
System.out.println(maximo + 1L);

System.out.println(0.1 + 0.2);
System.out.println(new BigDecimal("0.1")
  .add(new BigDecimal("0.2")));
```
> -2147483648
> 2147483648
> 0.30000000000000004
> 0.3

?? ¿Por qué el segundo resultado sí es correcto?
+ `1L` es `long`, y toda la suma pasa a ser `long`
- Porque Java lo corrigió | No corrige nada: cambió el tipo de la cuenta.
- Porque usa decimales | `long` es entero, solo que con más lugar.
= `Math.addExact(a, b)` suma igual, pero lanza un error si se pasa del límite.

## Redondear y comparar con Math
`Math.min` y `Math.max` comparan dos números. `Math.ceil` y `Math.floor` redondean, pero devuelven un `double`: para guardarlo en un `int` hay que convertirlo. `Math.abs` quita el signo.

Con los dos primeros se pone un límite: `Math.min(valor, 100)` nunca pasa de 100.

```java
int carga = 130;
System.out.println(Math.min(carga, 100));
System.out.println(Math.max(-5, 0));
System.out.println((int) Math.ceil(25 / 4.0));
System.out.println(Math.abs(4 - 10));
```
> 100
> 0
> 7
> 6

? Quieres que `n` nunca baje de 0. ¿Qué escribes?
+ `Math.max(n, 0)`
- `Math.min(n, 0)` | Daría 0 con cualquier número positivo.
- `Math.abs(n)` | Un -5 se volvería 5, no 0.
= Para un mínimo se usa `max`, y para un máximo, `min`.

## Error típico: null
Una variable de objeto puede no apuntar a nada: vale `null`. Si le pides algo, el programa se detiene con `NullPointerException`, el error más famoso de Java.

Los primitivos nunca son `null`: siempre tienen un valor.

```java
String nombre = null;

if (nombre != null) {
  System.out.println(nombre.length());
} else {
  System.out.println("Sin nombre");
}

try {
  System.out.println(nombre.length());
} catch (NullPointerException e) {
  System.out.println("No apunta a nada");
}
```
> Sin nombre
> No apunta a nada

? ¿Cuál de estas variables puede valer `null`?
+ `Integer cantidad`
- `int cantidad` | Es un primitivo: vale un número.
- `boolean listo` | Es un primitivo: `true` o `false`.
= `Integer` es la versión objeto de `int`. Sirve cuando «no hay dato» es una respuesta posible.
