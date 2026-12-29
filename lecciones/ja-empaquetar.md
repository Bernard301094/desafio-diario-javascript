## Cada clase en su carpeta
Un paquete es una carpeta con apellido. La primera línea del archivo dice en cuál está, y tiene que coincidir con la carpeta. Se escribe al revés que una dirección web, para que no se repita entre empresas.

Desde otro paquete se usa con `import`, y solo lo que es `public`.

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
`javac` deja los `.class` en otra carpeta con `-d`, así no se mezclan con tu código. Para ejecutar se indica dónde están, con `-cp`, y el nombre completo de la clase.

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
Un `.jar` es un `.zip` con los `.class`. Dentro lleva un archivo, el manifiesto, que dice cuál es la clase principal. Así alguien lo ejecuta sin saber nada de tu proyecto.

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
Una librería también es un `.jar`. Bajarlas a mano, con las que cada una necesita, se vuelve imposible. Lo hacen Maven o Gradle: anotas cuáles quieres y ellos las traen.

Es lo que en JavaScript hace npm con `package.json`.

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
JUnit es la librería de tests más usada en Java. Cada método con `@Test` es un test, y `assertEquals` compara primero lo esperado y después lo que dio.

Aquí tienes la misma idea sin librerías, para ver qué hace.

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
Tu programa lee `datos/precios.csv` y funciona. En el `.jar` falla: esa ruta era de tu computadora.

Lo que va con el programa se pone entre los recursos y se pide a la clase, no al disco.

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
