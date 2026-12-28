## Un programa en Java
En Java todo vive dentro de una clase, y el programa empieza por el método `main`. `System.out.println` escribe una línea.

Hay más palabras que en JavaScript, y cada una dice algo. Por ahora alcanza con saber que siempre van.

```java
public class Main {
  public static void main(String[] args) {
    System.out.println("Hola");
    System.out.println(2 + 3);
  }
}
```
> Hola
> 5

? ¿Qué pasa si una clase no tiene `main`?
+ Se puede usar desde otras, pero no ejecutar sola
- No compila | Compila bien: casi ninguna clase de un proyecto tiene `main`.
- Java empieza por la primera línea | Siempre busca `main`, esté donde esté.
= Un programa son muchas clases, y solo una necesita la puerta de entrada.

## Primero se compila
JavaScript se ejecuta tal como lo escribes. Java pasa antes por el compilador, que revisa todo y crea un archivo `.class`. Eso lo ejecuta la JVM, igual en cualquier sistema.

Si hay un error de tipos o falta un `;`, el programa ni empieza. Molesta al principio, pero son errores que nadie va a ver en producción.

```bash fijo
javac Main.java   # revisa y crea Main.class
java Main         # lo ejecuta

# las dos cosas juntas, para un solo archivo:
java Main.java
```

? Escribes mal el nombre de un método que se usa una sola vez al año. ¿Cuándo te enteras?
+ Al compilar, antes de ejecutar nada
- Cuando se use, dentro de un año | Eso pasaría en JavaScript.
- Nunca: Java lo corrige | Te dice la línea, pero lo corriges tú.
= En Termux, Java se instala con `pkg install openjdk-21`.

## Variables con tipo
Al crear una variable dices qué va a guardar. Después no puede guardar otra cosa. Cada instrucción termina en `;`.

Para no repetir lo mismo, los ejemplos muestran solo lo importante: la app agrega la clase y `main`.

```java
int edad = 30;
double precio = 9.5;
boolean activo = true;
String nombre = "Ana";

edad = edad + 1;
System.out.println(nombre + " tiene " + edad);
System.out.println(precio * 2);
```
> Ana tiene 31
> 19.0

?? ¿Qué pasa si agregas `edad = "treinta";`?
+ No compila: `edad` es un `int`
- `edad` pasa a ser un texto | En JavaScript sí. En Java el tipo no cambia nunca.
- Guarda un 0 | No llega a ejecutarse.
= Con `var edad = 30;` Java deduce el tipo, pero lo fija igual: sigue siendo `int`.

## Decidir y repetir
`if`, `else`, `while` y `for` se escriben como en JavaScript. La diferencia: la condición tiene que ser un `boolean`. No hay valores «casi verdaderos».

```java
int cajas = 3;

while (cajas > 0) {
  System.out.println("Quedan " + cajas);
  cajas = cajas - 1;
}

if (cajas == 0) {
  System.out.println("Vacío");
}
```
> Quedan 3
> Quedan 2
> Quedan 1
> Vacío

? ¿Qué pasa con `if (cajas)`, si `cajas` es un `int`?
+ No compila: hay que escribir `if (cajas > 0)`
- Entra si no es cero | Así funciona en JavaScript.
- Entra siempre | No llega a ejecutarse.
= Java prefiere que digas exactamente qué comparas.

## Error típico: el archivo y la clase
La clase pública tiene que llamarse igual que su archivo, con las mismas mayúsculas. `public class Tienda` va en `Tienda.java`.

Los nombres siguen una costumbre que todos respetan: clases en `Mayuscula`, métodos y variables en `minuscula`, constantes en `MAYUSCULAS`.

```java fijo
// Archivo: Tienda.java
public class Tienda {
  static final int MAXIMO = 100;

  static int cajasLibres(int usadas) {
    return MAXIMO - usadas;
  }
}
```

? Ves `Pedido.total(cliente)` en un código que no escribiste. ¿Qué es cada cosa?
+ `Pedido` es una clase; `total`, un método; `cliente`, una variable
- `Pedido` es una variable | Empieza con mayúscula: por costumbre, es una clase.
- No se puede saber | Los nombres lo dicen, si todos siguen la costumbre.
= Java no obliga, pero un nombre que no la sigue confunde a cualquiera.
