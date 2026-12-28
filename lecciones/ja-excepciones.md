## Atrapar un error
Si algo sale mal, Java lanza una excepción: un objeto que cuenta qué pasó. Sube de método en método hasta que alguien la atrapa. Si nadie lo hace, el programa termina.

`finally` corre siempre, haya error o no.

```java
static int dividir(int a, int b) {
  return a / b;
}

try {
  System.out.println(dividir(10, 2));
  System.out.println(dividir(1, 0));
  System.out.println("no llega aquí");
} catch (ArithmeticException e) {
  System.out.println("Error: " + e.getMessage());
} finally {
  System.out.println("Fin");
}
```
> 5
> Error: / by zero
> Fin

? ¿Dónde sigue el programa después del `catch`?
+ Después del `try`, no donde falló
- Vuelve a la línea que falló | Lo que quedaba del `try` se abandona.
- Termina siempre | Termina solo si nadie la atrapa.
= Pon dentro del `try` solo lo que tiene sentido abandonar junto.

## Varios errores posibles
Puede haber un `catch` por tipo. Java usa el primero que coincide, así que van del más específico al más general. Con `|` se atrapan dos juntos.

```java
static String probar(String texto) {
  try {
    int n = Integer.parseInt(texto);
    return "Da " + 100 / n;
  } catch (NumberFormatException e) {
    return "No es un número";
  } catch (RuntimeException e) {
    return "Otro: " + e.getMessage();
  }
}

System.out.println(probar("4"));
System.out.println(probar("x"));
System.out.println(probar("0"));
```
> Da 25
> No es un número
> Otro: / by zero

? ¿Qué pasa si pones primero `catch (Exception e)`?
+ No compila: los de abajo no se usarían nunca
- Gana el más específico, esté donde esté | Gana el primero que coincide.
- Corren todos los que coinciden | Corre uno solo.
= `NumberFormatException` es una `RuntimeException`, que es una `Exception`: es herencia, como la de tus clases.

## Las que hay que declarar
Algunas excepciones no se pueden ignorar: abrir un archivo puede fallar, y el compilador te exige una respuesta. O la atrapas, o avisas con `throws` que tu método puede lanzarla.

Las que heredan de `RuntimeException`, como `NullPointerException`, no lo exigen: son errores del programa y hay que corregirlos.

```java
static String leer(String ruta) throws IOException {
  if (ruta.isBlank()) {
    throw new IOException("Falta la ruta");
  }
  return "contenido";
}

try {
  System.out.println(leer("notas.txt"));
  System.out.println(leer(""));
} catch (IOException e) {
  System.out.println(e.getMessage());
}
```
> contenido
> Falta la ruta

? Llamas a `leer` y no sabes qué hacer si falla. ¿Qué conviene?
+ Poner `throws IOException` y que decida quien te llamó
- Un `catch` vacío, para que compile | El error desaparece, y nadie sabrá por qué falta el contenido.
- Devolver `null` | Quien te llame va a fallar más lejos, sin saber la razón.
= Atrapa donde puedas hacer algo útil: reintentar, avisar o usar otro dato.

## Tus propias excepciones
Una excepción propia dice qué salió mal con palabras del problema, y puede llevar datos. Se lanza con `throw`.

Si nace de otra, pásale la original como causa: así no se pierde la pista.

```java
class SinStock extends RuntimeException {
  final int faltan;
  SinStock(String producto, int faltan) {
    super("Faltan " + faltan + " de " + producto);
    this.faltan = faltan;
  }
}

static void vender(int hay, int pide) {
  if (pide > hay) {
    throw new SinStock("Miel", pide - hay);
  }
}

try {
  vender(3, 10);
} catch (SinStock e) {
  System.out.println(e.getMessage());
  System.out.println("Pedir " + e.faltan);
}
```
> Faltan 7 de Miel
> Pedir 7

? ¿`throw` y `throws` son lo mismo?
+ No: `throw` lanza una; `throws` avisa que podría pasar
- Sí, son dos formas de escribirlo | Una es una acción, la otra es parte de la firma del método.
- `throws` lanza varias a la vez | Nunca se lanza más de una.
= `throw` va adentro del método; `throws`, junto a su nombre.

## Error típico: no cerrar lo que abres
Los archivos y las conexiones hay que cerrarlos, también si algo falla. Declarados entre los paréntesis del `try`, se cierran solos, del último al primero.

Funciona con todo lo que cumpla `AutoCloseable`.

```java
class Conexion implements AutoCloseable {
  final String nombre;
  Conexion(String nombre) {
    this.nombre = nombre;
    System.out.println("abre " + nombre);
  }
  public void close() {
    System.out.println("cierra " + nombre);
  }
}

try (Conexion a = new Conexion("base");
     Conexion b = new Conexion("archivo")) {
  System.out.println("trabaja");
  throw new IllegalStateException("se rompió");
} catch (IllegalStateException e) {
  System.out.println(e.getMessage());
}
```
> abre base
> abre archivo
> trabaja
> cierra archivo
> cierra base
> se rompió

?? ¿Cuándo se cerraron, respecto del `catch`?
+ Antes: cuando llega al `catch`, ya están cerradas
- Después, al final de todo | Se cierran al salir del `try`.
- No se cerraron, porque hubo un error | Para eso existe esta forma: se cierran siempre.
= En código viejo vas a ver `finally { conexion.close(); }`. Hace lo mismo, con más formas de equivocarse.
