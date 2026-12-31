## Primitivos y objetos
Imagina que un tipo primitivo es una caja pequeña que contiene directamente el valor, como un número o una letra. No hay intermediarios. En cambio, un objeto es como una dirección postal: la variable no guarda el contenido, sino la ubicación donde se encuentra ese contenido en la memoria.

En el ejemplo, `unidades` guarda el número 12 directamente en la memoria. `poblacion` usa el sufijo `L` para indicar que es un `long`, permitiendo números más grandes. Al sumar 1 a la variable `letra`, Java la convierte temporalmente a un número, por lo que `letra + 1` imprime un valor numérico, mientras que el cast `(char)` lo devuelve a la letra siguiente.

Recuerda que los tipos primitivos no pueden ser `null`. Si necesitas representar la ausencia de un valor para un número, usa un objeto como `Integer` o define un valor especial como -1, dependiendo del contexto de tu aplicación.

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
Cuando divides dos enteros, Java asume que solo necesitas la parte entera, ignorando los decimales sin avisarte. Es como repartir 7 caramelos entre 2 personas: cada una recibe 3 y uno sobra, pero el resultado de la división es solo 3. Para ver los decimales, uno de los operandos debe ser decimal.

Ves que `7 / 2` imprime 3, pero `7 / 2.0` imprime 3.5 porque `2.0` es un `double`. En el cálculo de porcentajes, `aciertos / total` da 0 (entero), por lo que el resultado final es 0. Al usar `100.0 * aciertos / total`, la operación se convierte en decimal desde el inicio, dando el 75.0 correcto.

Siempre verifica si necesitas decimales antes de dividir. Un error común es calcular porcentajes o promedios usando solo enteros, lo que resulta en ceros o valores truncados inesperados. Usa un literal decimal como `1.0` o `100.0` para forzar la precisión.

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
Convertir un número pequeño a uno grande es automático y seguro, como poner una moneda en una alcancía grande. Pero al hacer lo contrario, como meter una alcancía en una moneda, se pierden datos. Java te obliga a pedirlo explícitamente con un cast `(int)` para que seas consciente de esa pérdida de información.

Al asignar `entero` a `decimal`, el 9 se convierte en 9.0 automáticamente. Sin embargo, al hacer `(int) precio` con 9.99, Java corta los decimales y deja solo 9, no redondea. Por eso, `Math.round(precio)` es la herramienta correcta si necesitas el entero más cercano, devolviendo 10.

No uses un cast simple si esperas que el número se redondee al valor más cercano. El cast simplemente elimina la parte decimal. Para redondear, utiliza métodos de la clase `Math` como `round`, `ceil` o `floor`, que están diseñados para manejar la precisión numérica de forma predecible.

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
Cada tipo de número tiene un espacio fijo en la memoria, lo que le da un límite máximo. Si intentas guardar un número mayor, no hay error visible; el valor simplemente 'da la vuelta' y se vuelve negativo. Es como un odómetro de coche que vuelve a cero tras 999999.

Al sumar 1 a `Integer.MAX_VALUE`, el resultado se desborda y se vuelve negativo. Sin embargo, al sumar `1L`, se convierte a `long` automáticamente, que tiene un rango mucho mayor, y el resultado es correcto. Además, `0.1 + 0.2` no da 0.3 exacto debido a cómo se almacenan los decimales en binario, mientras que `BigDecimal` lo maneja con precisión exacta.

Para dinero o cantidades críticas, evita `double` y usa `BigDecimal` o enteros en centavos. Si trabajas con cantidades muy grandes, considera usar `long` en lugar de `int` para prevenir desbordamientos silenciosos que corrompan tus datos sin que lo notes.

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
La clase `Math` es tu caja de herramientas para operaciones numéricas comunes. `min` y `max` te ayudan a limitar valores dentro de un rango, como un semáforo que no permite pasar de cierto límite. `ceil` y `floor` redondean hacia arriba o abajo, respectivamente, pero siempre devuelven un decimal.

En el código, `Math.min(carga, 100)` limita la carga a 100 aunque sea 130. `Math.max(-5, 0)` asegura que el resultado no sea negativo. Al usar `Math.ceil(25 / 4.0)`, el resultado es 7.0, y el cast `(int)` lo convierte a 7. Finalmente, `Math.abs(4 - 10)` quita el signo negativo, devolviendo 6.

Recuerda que `ceil` y `floor` devuelven `double`, así que debes convertirlos a `int` si necesitas un entero. Un error común es olvidar este cast, lo que causará un error de compilación si intentas asignar el resultado directamente a una variable entera.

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
Una variable de objeto puede estar vacía, es decir, no apuntar a ningún objeto en la memoria. Ese estado se llama `null`. Es como tener una dirección postal escrita en un papel, pero no haber escrito ninguna casa en esa dirección. Si intentas visitar esa casa, el programa se detiene con un error.

En el ejemplo, `nombre` es `null`. La primera parte verifica con `if (nombre != null)` antes de usar `length()`, mostrando 'Sin nombre' si está vacío. El bloque `try-catch` demuestra cómo capturar el `NullPointerException` si olvidas esa verificación, impidiendo que el programa se crashee bruscamente.

Siempre verifica si un objeto es `null` antes de llamar a sus métodos. Los tipos primitivos como `int` nunca son `null`, pero los objetos como `String` sí. Usar `try-catch` es útil, pero es mejor prevenir el error comprobando el valor antes de usarlo.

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
