## Un programa en Java
Piensa en Java como una casa con reglas estrictas: cada pieza debe estar en su lugar. La clase `Main` es el contenedor y el método `main` es la puerta de entrada obligatoria para que el programa arranque.

En el ejemplo, `public class Main` define el contenedor. Dentro, `public static void main` es donde empieza la acción. `System.out.println` imprime el texto "Hola" y el resultado de `2 + 3`, mostrando que Java puede operar con números y cadenas.

No olvides las llaves `{}` para abrir y cerrar bloques de código. Si te faltan, el compilador se quejará inmediatamente. Acepta que hay más sintaxis que en otros lenguajes; es la forma de ser explícito.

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
Imagina que el compilador es un revisor de documentos muy estricto. Antes de que tu programa funcione, lee todo el archivo, corrige errores de lógica básica y genera un archivo `.class` que la máquina virtual puede entender en cualquier sistema.

El comando `javac Main.java` crea el archivo binario `Main.class`. Luego, `java Main` lo ejecuta. Si olvidas un punto y coma `;` o confundes un tipo de dato, el proceso se detiene aquí, sin llegar a la ejecución.

Al principio puede frustrar que el programa no arranque por un pequeño detalle. Pero esto es una ventaja: detectas problemas graves antes de que lleguen a tus usuarios finales.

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
En Java, cada variable es como una caja etiquetada. Si escribes `int`, la caja solo acepta números enteros. Si intentas meter una letra, el sistema rechaza la acción. Esto evita errores confusos en tiempo de ejecución.

Ves `int edad = 30` y `double precio = 9.5`. Al hacer `edad = edad + 1`, la variable actualiza su valor. Al imprimir `nombre + " tiene " + edad`, Java une la cadena de texto con el número automáticamente.

Recuerda que cada instrucción termina con `;`. Un error común es olvidar este símbolo o intentar asignar una cadena a una variable de tipo `int`, lo cual causará un error de compilación.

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
Las decisiones y repeticiones funcionan igual que en otros lenguajes, pero con una regla de oro: la condición de un `if` o `while` debe ser un valor `boolean` puro. No hay valores "casi verdaderos" como en JavaScript.

El bucle `while (cajas > 0)` sigue ejecutándose mientras `cajas` sea mayor que cero. Dentro, `cajas = cajas - 1` reduce el contador. Cuando llega a cero, el bucle termina y el `if (cajas == 0)` imprime "Vacío".

Evita usar `=` en lugar de `==` dentro de las condiciones. El primero asigna un valor, mientras que el segundo compara. Confundirlos es el error más frecuente al empezar a programar en Java.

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
La nomenclatura en Java es una convención estricta. La clase pública debe tener exactamente el mismo nombre que el archivo donde vive. Esto ayuda a los desarrolladores a encontrar el código rápidamente en proyectos grandes.

En `Tienda.java`, la clase se llama `Tienda`. La constante `MAXIMO` usa mayúsculas porque su valor no cambia. El método `cajasLibres` usa minúsculas y devuelve la resta entre `MAXIMO` y el parámetro `usadas`.

Si renombras la clase, debes renombrar el archivo. Si no lo haces, el compilador fallará. Respetar esta estructura desde el inicio te ahorrará dolores de cabeza al trabajar en equipos.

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
