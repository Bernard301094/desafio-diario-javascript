## Un texto no cambia
Los métodos de `String` nunca modifican el texto: devuelven otro. Si no guardas el resultado, se pierde.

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
`==` pregunta si las dos variables llegan al mismo objeto. Para saber si dicen lo mismo, `equals`.

A veces `==` parece funcionar, porque Java reutiliza los textos escritos en el código. Con uno que llega de afuera, falla.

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
`formatted` y `String.format` completan un modelo: `%s` un texto, `%d` un entero, `%.2f` un número con dos decimales. `printf` hace lo mismo e imprime.

Entre `"""` va un texto de varias líneas.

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
Como un `String` no cambia, sumar dentro de un bucle crea un texto nuevo en cada vuelta. Con miles, se nota.

`StringBuilder` sí cambia: se le agrega y al final se pide el texto.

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
`split` parte un texto en un array. `replace` cambia todas las veces que aparece algo. `charAt` da una letra, que es un `char`, y `substring` da un trozo. `startsWith` y `endsWith` miran las puntas.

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
`Integer.parseInt` convierte un texto en número, y falla si tiene cualquier otra cosa: un espacio, una letra o nada.

Lo que llega de una persona o de un archivo siempre puede venir mal.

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
