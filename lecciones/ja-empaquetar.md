## Cada clase en su carpeta
Un paquete es como una carpeta con un nombre que actúa como dirección. La primera línea del archivo, `package com.bernard.tienda;`, indica dónde vive la clase y debe coincidir con la ruta real. Cuando otra clase necesita usarla, lo hace con `import com.bernard.tienda.Producto;` y solo las partes públicas son accesibles.

En el ejemplo, `Producto` se declara dentro de `com.bernard.tienda` y se usa en `Main` que está en `com.bernard`. El import permite referenciar `Producto` sin escribir su ruta completa cada vez.

Evita confundir el nombre del paquete con la carpeta; el paquete debe escribirse en minúsculas y sin espacios, y la carpeta debe reflejar exactamente la jerarquía del paquete.

```java fijo
// src/com/bernard/tienda/Producto.java
package com.bernard.tienda;

public record Producto(String nombre, int precio) {}

// src/com/bernard/Main.java
package com.bernard;

import com.bernard.tienda.Producto;
```

? `Producto` no tiene `public`. ¿Quién puede usarlo?
+ Solo las clases del paquete `com.bernard.tienda`
- Nadie | Las de su propio paquete sí.
- Todo `com.bernard` | Para Java son dos paquetes distintos: que uno empiece como el otro no los relaciona.
= Dejar sin `public` lo que es solo para uso interno te permite cambiarlo sin romper nada.

## Compilar un proyecto
`javac` compila cada archivo Java y coloca los `.class` en la carpeta indicada con `-d`. Al usar `-cp` le dices a `java` dónde buscar esos `.class`. Así mantienes tu código fuente separado de los archivos compilados.

El comando compila `Main.java` y `Producto.java` en la carpeta `build`, luego se ejecuta con `java -cp build com.bernard.Main`.

Un error común es olvidar el `-cp` o usar la ruta incorrecta; asegúrate de que la carpeta `build` contenga los `.class` antes de ejecutar.

```java fijo
// En la terminal:
// javac -d build src/com/bernard/Main.java \
//   src/com/bernard/tienda/Producto.java
//
// java -cp build com.bernard.Main
```

? `java -cp build Main` dice que no encuentra la clase. ¿Por qué?
+ Falta el paquete: se llama `com.bernard.Main`
- Hay que escribir `Main.class` | Sin la extensión: se pide la clase, no el archivo.
- `build` tiene que llamarse `src` | Puede llamarse como quieras, mientras sea la de los `.class`.
= El nombre verdadero de una clase incluye su paquete.

## Todo en un archivo: el JAR
Un JAR es básicamente un ZIP que contiene los `.class` y un manifiesto que indica la clase principal. Con `jar --create --file tienda.jar --main-class com.bernard.Main -C build .` empaquetas todo en `tienda.jar`. Luego `java -jar tienda.jar` lo ejecuta sin necesidad de conocer la estructura interna.

El manifiesto dentro del JAR señala que `com.bernard.Main` es el punto de entrada, por lo que el usuario solo necesita el JAR.

Asegúrate de que el manifiesto esté correcto; si omites `--main-class`, el JAR no sabrá qué clase iniciar y fallará al ejecutarlo.

```java fijo
// jar --create --file tienda.jar \
//   --main-class com.bernard.Main \
//   -C build .
//
// java -jar tienda.jar
```

? ¿Qué necesita la otra persona para usar tu `.jar`?
+ Tener Java instalado, de tu versión o una más nueva
- Tu código fuente | Los `.class` ya están compilados.
- El mismo sistema operativo | El mismo `.jar` corre en Windows, Linux y Mac.
= Si no quieren instalar Java, `jpackage` arma un instalador que lo incluye.

## Usar código de otros
Las librerías externas también son JARs, pero descargarlas manualmente y resolver sus dependencias es tedioso. Maven o Gradle manejan esto automáticamente: declaras las dependencias y ellos descargan los JARs necesarios y los añaden al classpath.

El archivo `build.gradle.kts` muestra cómo incluir `gson` y `junit-jupiter`, y cómo especificar la clase principal para la aplicación.

Un error frecuente es olvidar declarar la dependencia de test (`testImplementation`); sin ella, los tests no se compilarán ni ejecutarán.

```java fijo
// build.gradle.kts
// plugins { application }
//
// repositories { mavenCentral() }
//
// dependencies {
//   implementation("com.google.code.gson:gson:2.11.0")
//   testImplementation("org.junit.jupiter:junit-jupiter:5.11.0")
// }
//
// application { mainClass = "com.bernard.Main" }
```

? ¿Qué diferencia hay entre `implementation` y `testImplementation`?
+ La segunda solo se usa en los tests y no viaja con tu programa
- La segunda es una versión de prueba | Es la misma librería: cambia para qué la usas.
- La primera se descarga y la segunda no | Las dos se descargan.
= Son `dependencies` y `devDependencies` de npm.

## Probar con JUnit
JUnit permite escribir tests con `@Test` y usar `assertEquals` para comparar valores. El ejemplo muestra una implementación simple de `assertEquals` y un método `probar` que ejecuta cada test y muestra el resultado.

El test `probar("diez por ciento", () -> assertEquals(90, conDescuento(100)))` verifica que el descuento se aplique correctamente.

Los principiantes suelen confundir el orden de los parámetros de `assertEquals`; recuerda que el primero es el valor esperado y el segundo el obtenido.

```java
static void assertEquals(Object espero, Object da) {
  if (!Objects.equals(espero, da)) {
    throw new AssertionError(
      "esperaba " + espero + " y dio " + da);
  }
}
static void probar(String nombre, Runnable test) {
  try {
    test.run();
    System.out.println("✓ " + nombre);
  } catch (Throwable e) {
    System.out.println("✗ " + nombre + ": "
      + e.getMessage());
  }
}
static int conDescuento(int precio) {
  return precio * 90 / 100;
}

probar("diez por ciento",
  () -> assertEquals(90, conDescuento(100)));
probar("cero",
  () -> assertEquals(1, conDescuento(0)));
```
> ✓ diez por ciento
> ✗ cero: esperaba 1 y dio 0

?? ¿Por qué un test que falla no corta a los demás?
+ `probar` atrapa el error de cada uno
- Porque `assertEquals` no lanza nada | Sí lanza: así avisa que no coincide.
- Porque van en hilos distintos | Van uno detrás del otro, en el mismo hilo.
= En JUnit pasa lo mismo: ves de una vez todo lo que está roto.

## Error típico: los archivos que no viajan
Cuando empaquetas tu aplicación, los archivos de datos deben incluirse como recursos dentro del JAR. Se accede a ellos con `Main.class.getResourceAsStream("/precios.csv")` en lugar de una ruta de disco.

El código verifica que el recurso exista y lee su contenido; si no se encuentra, lanza una excepción clara.

Un error típico es usar rutas relativas al disco (`datos/precios.csv`), lo que funciona en desarrollo pero falla en el JAR. Usa siempre `getResourceAsStream` para recursos empaquetados.

```java fijo
try (InputStream entrada = Main.class
       .getResourceAsStream("/precios.csv")) {
  if (entrada == null) {
    throw new IllegalStateException(
      "Falta precios.csv en el jar");
  }
  String texto = new String(
    entrada.readAllBytes(), UTF_8);
}
```

? ¿Dónde guardas lo que escribe la persona mientras usa el programa?
+ En una carpeta suya, fuera del `.jar`
- Dentro del `.jar` | Está cerrado: el programa no puede cambiarlo mientras corre.
- Junto al código fuente | Quien usa el programa no lo tiene.
= Dentro va lo que viene con el programa; fuera, lo que cambia. La carpeta de la persona es `System.getProperty("user.home")`.
