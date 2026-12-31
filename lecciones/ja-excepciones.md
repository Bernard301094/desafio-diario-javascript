## Atrapar un error
Imagina que un error es una bola de nieve que rueda cuesta arriba por los métodos de tu código. Si nadie la detiene, el programa se detiene. La estructura try-catch actúa como una red de seguridad que atrapa esa bola justo antes de que cause daños mayores.

En el ejemplo, el método dividir intenta dividir 1 entre 0. Esto lanza una ArithmeticException. El bloque catch la atrapa e imprime el mensaje de error. Finalmente, el bloque finally siempre se ejecuta, mostrando Fin, garantizando que el programa termine limpiamente.

Un error común es olvidar el bloque finally si necesitas liberar recursos. Recuerda que finally se ejecuta aunque el catch haya resuelto el problema, así que es el lugar ideal para tareas de limpieza o registro de auditoría.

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
A veces un bloque de código puede fallar de varias maneras distintas. Java permite usar varios bloques catch en secuencia. El motor de búsqueda revisa cada uno en orden y ejecuta solo el primero que coincida con el tipo de error lanzado.

En probar, se intenta convertir texto a número. Si el texto es x, lanza NumberFormatException, que es el primer catch. Si el texto es 0, lanza ArithmeticException, que no coincide con el primero, pero sí con el segundo, que es RuntimeException, la clase madre.

Cuidado con el orden. Si pones el catch más general primero, como RuntimeException, atraparás todos los errores y los específicos nunca se ejecutarán. Siempre coloca los tipos más específicos al inicio de la lista.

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
Algunas tareas, como leer archivos, pueden fallar por causas externas. Java obliga al programador a decidir qué hacer con estos errores, llamados checked exceptions. No puedes ignorarlos; debes atraparlos o declarar que tu método podría lanzarlos.

El método leer declara throws IOException. Si la ruta está vacía, lanza una excepción explícitamente. Al llamarlo dentro de un try, el catch de IOException captura el error y muestra el mensaje. Esto fuerza una respuesta consciente frente al fallo del sistema.

No confundas checked exceptions con runtime exceptions. Las de tiempo de ejecución, como NullPointerException, no requieren declaración porque son errores de lógica que deberían corregirse, no condiciones externas que se deban manejar.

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
Crear tus propias excepciones te permite hablar el idioma de tu negocio. En lugar de un error genérico, puedes decir exactamente qué pasó, como falta de stock, e incluir datos útiles para el usuario final o para depurar el problema más adelante.

La clase SinStock hereda de RuntimeException y guarda cuántas unidades faltan. En vender, si la petición supera el stock, se lanza la excepción con el mensaje y la cantidad. El catch accede al campo faltan para saber cuánto más se necesita pedir.

Si tu excepción se genera dentro de otro try-catch, no olvides pasar la excepción original como causa al constructor. Esto preserva el historial completo del error, lo que facilita enormemente la depuración de problemas complejos.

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
Abrir archivos o conexiones consume recursos del sistema que deben liberarse. Si ocurre un error a mitad de la operación, es fácil olvidar cerrarlos. Java ofrece el try-with-resources para cerrar automáticamente cualquier objeto que implemente AutoCloseable.

En el código, se abren dos conexiones dentro de los paréntesis del try. Aunque se lanza un IllegalStateException al final, ambas conexiones se cierran automáticamente al salir del bloque, en orden inverso a su apertura. Esto previene fugas de memoria.

No intentes cerrar manualmente lo que abres dentro de un try-with-resources. El compilador lo hace por ti de forma segura. Asegúrate solo de que tus clases implementen la interfaz AutoCloseable y definan bien el método close para que funcione correctamente.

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
