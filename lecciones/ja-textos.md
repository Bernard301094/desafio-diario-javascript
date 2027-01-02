## Un texto no cambia
Imagina que un libro de papel no se puede rasgar; cada vez que lo editas, en vez de cambiar la hoja, sacas una copia nueva con la modificación. Lo mismo ocurre con `String`: sus métodos nunca alteran el valor interno, solo devuelven otro. Por eso, si llamas a `strip()` sin asignar el resultado, el texto original sigue con los espacios.

En el ejemplo, `nombre` se inicializa con " Ana Torres ". La primera llamada `nombre.strip();` devuelve la cadena sin espacios, pero como no se guarda, `nombre` sigue igual y se imprime `[ Ana Torres ]`. Después se asigna `nombre = nombre.strip();` y la segunda impresión muestra `[Ana Torres]`. Las siguientes líneas usan `toUpperCase()`, `substring(0,3)` e `indexOf("T")` sobre el valor ya recortado.

Consejo: siempre asigna el resultado de los métodos que modifican el texto, o encadena las llamadas (`nombre = nombre.strip().toUpperCase();`). Un error frecuente es creer que `strip()` cambia la variable en sitio y terminar con datos inesperados.

```java
String nombre = "  Ana Torres ";
nombre.strip();
System.out.println("[" + nombre + "]");

nombre = nombre.strip();
System.out.println("[" + nombre + "]");
System.out.println(nombre.toUpperCase());
System.out.println(nombre.substring(0, 3));
System.out.println(nombre.indexOf("T"));
```
> [  Ana Torres ]
> [Ana Torres]
> ANA TORRES
> Ana
> 4

? ¿Qué imprime?
```java
String s = "hola";
s.toUpperCase();
System.out.println(s);
```
+ `hola`
- `HOLA` | `toUpperCase` devolvió otro texto, y nadie lo guardó.
- Un error | Llamar y no usar el resultado es válido.
= Por eso se encadenan: `texto.strip().toLowerCase()`.

## Comparar textos
Comparar textos es como preguntar si dos personas son la misma persona (==) o si tienen el mismo nombre (equals). El operador `==` verifica si ambas variables apuntan al mismo objeto en memoria; `equals` compara el contenido. Java a veces reutiliza literales, lo que hace que `==` parezca funcionar con cadenas del código.

En el código, `a` se crea con el literal "sol". `b` se construye concatenando "so" y "l", creando un nuevo objeto. La primera impresión `a == b` da `false` porque son objetos distintos. `a.equals(b)` devuelve `true` al comparar el contenido. `"SOL".equalsIgnoreCase(b)` muestra que la comparación puede ser insensible a mayúsculas, y `"ana".compareTo("luis") < 0` indica que "ana" ordena antes que "luis".

Evita usar `==` para comparar textos; siempre usa `equals` o `equalsIgnoreCase`. Un error típico es confiar en la reutilización de literales y luego fallar cuando la cadena proviene de una entrada externa.

```java
String a = "sol";
String b = "so";
b = b + "l";

System.out.println(a == b);
System.out.println(a.equals(b));
System.out.println("SOL".equalsIgnoreCase(b));
System.out.println("ana".compareTo("luis") < 0);
```
> false
> true
> true
> true

? `clave` puede ser `null`. ¿Cuál no falla nunca?
+ `"admin".equals(clave)`
- `clave.equals("admin")` | Si `clave` es `null`, da `NullPointerException`.
- `clave == "admin"` | No falla, pero puede decir que no aunque sean iguales.
= Poner primero el texto que seguro existe evita comprobar `null`.

## Armar textos con formato
Formatear textos es como rellenar una plantilla de carta: los marcadores `%s`, `%d` o `%.2f` indican dónde colocar cada dato. `formatted` y `String.format` sustituyen esos marcadores y devuelven la cadena completa; `printf` hace lo mismo pero escribe directamente en la salida.

El ejemplo crea `linea` con `"%-6s %3d u. $%.2f".formatted("Pan", 12, 4.5)`. `%‑6s` alinea a la izquierda el texto "Pan" en 6 espacios, `%3d` muestra el número 12 con ancho 3 y `%.2f` muestra 4.5 con dos decimales. Luego `printf` imprime un número con ceros a la izquierda y separador de miles. Finalmente, el texto multilínea `json` se escribe entre triple comillas `"""` y se muestra tal cual.

Recuerda que los especificadores deben coincidir con el tipo de dato; usar `%d` con una cadena provocará una excepción. También, al usar `printf`, incluye `\n` o `%n` para saltos de línea, y verifica que la plantilla tenga el mismo número de marcadores que argumentos.

```java
String linea = "%-6s %3d u. $%.2f"
  .formatted("Pan", 12, 4.5);
System.out.println(linea);
System.out.printf("%05d %,d%n", 42, 1500000);

String json = """
  {
    "nombre": "Ana"
  }""";
System.out.println(json);
```
> Pan     12 u. $4.50
> 00042 1,500,000
> {
>   "nombre": "Ana"
> }

? ¿Qué hace el `6` de `%-6s`?
+ Ocupa al menos 6 lugares, y completa con espacios
- Corta el texto en 6 letras | Para cortar es `%.6s`.
- Lo repite 6 veces | Para eso está `repeat(6)`.
= Con `-` el texto queda a la izquierda; sin él, a la derecha. Sirve para alinear columnas.

## Textos que se arman de a poco
Cuando sumas texto dentro de un bucle, cada iteración crea una nueva cadena, como si copiaras un libro página por página; con miles de repeticiones el consumo de memoria y tiempo crece mucho. `StringBuilder` actúa como un cuaderno donde vas anotando sin crear copias.

En el código, se crea `StringBuilder sb = new StringBuilder();`. El bucle agrega los números del 1 al 5, insertando un guion entre ellos. Después de la iteración, `sb.toString()` devuelve la cadena "1-2-3-4-5" y `sb.reverse()` la invierte, mostrando "5-4-3-2-1". Finalmente, `String.join(", ", List.of("uva", "kiwi"))` concatena los elementos de la lista con coma y espacio.

Tip práctico: usa siempre `StringBuilder` (o `StringBuffer` si necesitas sincronización) cuando construyas textos dentro de bucles o concatenaciones extensas. Un error común es mezclar `+` y `append` en el mismo proceso, lo que vuelve a crear objetos intermedios.

```java
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) {
  if (i > 1) sb.append("-");
  sb.append(i);
}
System.out.println(sb.toString());
System.out.println(sb.reverse());

System.out.println(
  String.join(", ", List.of("uva", "kiwi"))
);
```
> 1-2-3-4-5
> 5-4-3-2-1
> uva, kiwi

? Unes tres textos con `+`, una sola vez. ¿Hace falta un `StringBuilder`?
+ No: así está bien y se lee mejor
- Sí, siempre | Java ya lo resuelve bien. El problema son los bucles.
- Sí, porque son más de dos | La cantidad en una misma línea no importa.
= Si solo necesitas un separador, `String.join` es más claro que cualquier bucle.

## Partir, cambiar y mirar letras
Dividir y transformar una cadena es como cortar una cinta y luego volver a pegarla. `split` separa la cadena en partes usando un delimitador, `replace` sustituye todas las ocurrencias, `charAt` extrae una letra y `substring` devuelve un fragmento. `startsWith` y `endsWith` inspeccionan los extremos.

El ejemplo parte la frase "pan con miel" con `split(" ")`, obteniendo las palabras "pan", "con", "miel"; luego, para cada palabra, imprime su primer carácter con `charAt(0)`. Después, `replace(" ", "")` elimina los espacios, `substring(4)` devuelve "con miel", y `startsWith("pan")` confirma que la frase comienza con "pan".

Cuidado al usar `split`: el delimitador es una expresión regular, así que caracteres especiales deben escaparse. También, `charAt` lanza `StringIndexOutOfBoundsException` si el índice está fuera del rango; verifica siempre la longitud antes de acceder.

```java
String frase = "pan con miel";

for (String p : frase.split(" ")) {
  System.out.println(p.charAt(0));
}
System.out.println(frase.replace(" ", ""));
System.out.println(frase.substring(4));
System.out.println(frase.startsWith("pan"));
```
> p
> c
> m
> panconmiel
> con miel
> true

? ¿Qué imprime?
```java
String[] p = "a,b,c".split(",");
System.out.println(p.length);
```
+ `3`
- `5` | Las comas no quedan en el array.
- `2` | Hay dos comas, y por eso tres partes.
= Corta en cada coma y la tira.

## Error típico: confiar en lo que se escribió
Convertir texto a número es como intentar leer un número escrito a mano; si hay cualquier error, la conversión falla. `Integer.parseInt` lanza `NumberFormatException` cuando la cadena no representa un entero válido.

En la función `leer`, se intenta convertir `texto.strip()` a entero. Si la cadena contiene solo espacios, letras o está vacía, el `catch` captura la excepción y devuelve -1. Las pruebas muestran que " 42 " se convierte correctamente a 42, mientras que "4 2" y la cadena vacía devuelven -1.

Siempre valida o limpia la entrada antes de convertirla. Un error típico es confiar en que la entrada está bien formateada; usar `try/catch` o expresiones regulares para verificar el formato evita que tu programa se caiga inesperadamente.

```java
static int leer(String texto) {
  try {
    return Integer.parseInt(texto.strip());
  } catch (NumberFormatException e) {
    return -1;
  }
}

System.out.println(leer(" 42 "));
System.out.println(leer("4 2"));
System.out.println(leer(""));
```
> 42
> -1
> -1

? ¿Qué problema tiene devolver `-1` cuando está mal?
+ Quien la usa puede confundirlo con un número de verdad
- `-1` no es un `int` | Lo es, y ese es el problema.
- Ninguno: es lo habitual | Se ve mucho, pero esconde el error.
= Es mejor dejar que el error salga, o devolver un `OptionalInt`, que obliga a preguntar si hay algo.
