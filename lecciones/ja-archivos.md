## Escribir y leer
`Files` y `Path.of` son como una libreta y su dirección: la ruta indica dónde está el papel. Usamos `writeString` para volcar todo el texto de una sola vez, y `readAllLines` para volver a leerlo línea a línea, como si abrieras la libreta y la leyeras página por página. El método lanza `IOException`, así que el programa debe estar preparado para manejar fallos de disco o permisos.

En el ejemplo se crea la ruta `Path ruta = Path.of("notas.txt")`. Con `Files.writeString(ruta, "comprar pan\nllamar a Luis\n")` se escribe el contenido. Luego `Files.exists(ruta)` confirma que el archivo está y `Files.readAllLines(ruta)` devuelve una lista de líneas que se imprimen y se accede a la segunda con `get(1)`.

Consejo: nunca asumas que el archivo existe; siempre verifica con `Files.exists` o captura la excepción. Un error típico es olvidar la barra `\n` al final de cada línea, lo que hace que el último texto quede unido a la siguiente escritura.

```java
Path ruta = Path.of("notas.txt");
Files.writeString(ruta, "comprar pan\nllamar a Luis\n");

System.out.println(Files.exists(ruta));
List<String> lineas = Files.readAllLines(ruta);
System.out.println(lineas.size());
System.out.println(lineas.get(1));
```
> true
> 2
> llamar a Luis

? ¿Qué pasa con lo que ya tenía el archivo?
+ Se reemplaza por lo nuevo
- Se agrega al final | Para agregar hay que pedirlo: `StandardOpenOption.APPEND`.
- Da un error si ya existe | Lo pisa sin preguntar.
= `Files.exists` antes de leer no asegura nada: podrían borrarlo en el medio. Igual hay que atrapar el error.

## Línea por línea
`BufferedReader` actúa como un lector que avanza página por página, evitando cargar todo el libro en memoria. Cada llamada a `readLine` devuelve la siguiente línea o `null` al terminar, lo que permite un bucle sencillo. El `try` con recursos cierra el lector automáticamente, como cerrar la tapa del libro al terminar.

En el código se escribe `ventas.csv` con tres filas. Luego `try (BufferedReader r = Files.newBufferedReader(ruta))` abre el lector. Dentro, `while ((linea = r.readLine()) != null)` recorre cada fila, la separa con `split(";")` y suma el segundo valor convertido a entero. Al final se muestra el total con `System.out.println(total)`.

Error frecuente: olvidar el `try` con recursos y dejar el lector abierto, lo que puede provocar fugas de recursos. También es fácil olvidar convertir la cadena a número; usar `Integer.parseInt` es necesario.

```java
Path ruta = Path.of("ventas.csv");
Files.writeString(ruta, "Ana;50\nLuis;20\nAna;30\n");

int total = 0;
try (BufferedReader r = Files.newBufferedReader(ruta)) {
  String linea;
  while ((linea = r.readLine()) != null) {
    String[] partes = linea.split(";");
    total += Integer.parseInt(partes[1]);
  }
}
System.out.println(total);
```
> 100

?? ¿Qué hace `(linea = r.readLine()) != null`?
+ Lee una línea, la guarda y pregunta si había
- Compara dos líneas seguidas | Hay una sola lectura por vuelta.
- Lee dos líneas por vuelta | El paréntesis se evalúa una vez.
= Es una de las pocas veces en que asignar dentro de una condición está bien visto.

## Leer lo que escribe la persona
`Scanner` es como un entrevistador que pregunta al usuario y recibe respuestas. `nextInt` captura un número entero, mientras que `nextLine` lee el resto de la línea, incluyendo espacios. Cuando el origen es una cadena, el escáner la trata como si fuera la entrada del teclado.

El ejemplo crea `Scanner s = new Scanner("Ana\n30\n1.75\n")`. `nextLine` lee el nombre, `nextInt` la edad y luego se imprime el nombre con la edad incrementada. Después se crea otro escáner con "5\nhola\n"; `nextInt` lee 5, `nextLine` devuelve la cadena vacía que queda después del número, y otro `nextLine` muestra "hola".

Truco: después de `nextInt` siempre llama a `nextLine` para consumir el salto de línea pendiente; de lo contrario la siguiente lectura puede devolver una cadena vacía inesperada.

```java
Scanner s = new Scanner("Ana\n30\n1.75\n");
String nombre = s.nextLine();
int edad = s.nextInt();
System.out.println(nombre + " " + (edad + 1));

Scanner otra = new Scanner("5\nhola\n");
int n = otra.nextInt();
String resto = otra.nextLine();
System.out.println("[" + resto + "]");
System.out.println(otra.nextLine());
```
> Ana 31
> []
> hola

?? ¿Por qué `resto` está vacío?
+ `nextInt` dejó el salto de línea, y `nextLine` leyó solo eso
- Porque «hola» no es un número | `nextLine` acepta cualquier cosa: el problema es qué quedaba.
- Porque el texto se terminó | Quedaba «hola», que salió después.
= Lo más seguro: leer siempre con `nextLine` y convertir con `Integer.parseInt`.

## Guardar objetos
Guardar objetos en texto es como traducir una figura a palabras. JSON es el idioma moderno porque es legible y flexible. En ejemplos simples se puede usar un formato propio, como separar campos con `|`, pero hay que definir cómo convertir de y hacia texto.

En el código se define un `record Tarea(String texto, boolean hecha)` con métodos `aLinea` y `de` que convierten la tarea a una cadena `hecha|texto` y la reconstruyen. Luego se escribe una lista de tareas en `tareas.txt` usando `Files.write` y se leen con `Files.readAllLines`, imprimiendo cada objeto mediante `Tarea.de(l)`.

Evita usar `Serializable` porque depende de la versión de la clase y puede romperse al cambiar atributos. Si decides usar tu propio formato, mantén la lógica de parseo simple y documentada para que futuros cambios no rompan la lectura.

```java
record Tarea(String texto, boolean hecha) {
  String aLinea() { return hecha + "|" + texto; }
  static Tarea de(String linea) {
    String[] p = linea.split("\\|", 2);
    return new Tarea(p[1], Boolean.parseBoolean(p[0]));
  }
}

Path ruta = Path.of("tareas.txt");
List<Tarea> tareas = List.of(
  new Tarea("Contar", true),
  new Tarea("Pan | miel", false));
Files.write(ruta,
  tareas.stream().map(Tarea::aLinea).toList());

for (String l : Files.readAllLines(ruta)) {
  System.out.println(Tarea.de(l));
}
```
> Tarea[texto=Contar, hecha=true]
> Tarea[texto=Pan | miel, hecha=false]

?? ¿Para qué es el `2` en `split`?
+ Corta solo una vez: el texto puede tener más barras
- Devuelve la parte 2 | Devuelve un array con hasta dos partes.
- Salta dos letras | Es la cantidad máxima de partes.
= Un formato casero siempre tiene estos detalles. Por eso conviene JSON.

## Agregar al final y leer lo último
`writeString` sobrescribe por defecto, pero con las opciones `CREATE` y `APPEND` puedes añadir al final sin perder lo anterior, como escribir en la última página de un cuaderno. `Files.exists` verifica si el cuaderno ya está allí, y `subList` permite obtener un fragmento de la lista de líneas.

El ejemplo crea `avisos.txt` y, dentro de un bucle, escribe tres textos usando `Files.writeString(ruta, t + "\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND)`. Después se lee todo con `Files.readAllLines`, se muestra el tamaño, se extrae una sublista desde la segunda línea y se verifica si la segunda línea empieza con "#".

Consejo práctico: siempre incluye `StandardOpenOption.CREATE` cuando uses `APPEND`; si el archivo no existe, la operación fallará. También ten cuidado con los índices de `subList`; el segundo parámetro es exclusivo, así que `subList(1, l.size())` devuelve desde la segunda hasta la última línea.

```java
Path ruta = Path.of("avisos.txt");
for (String t : List.of("uno", "# dos", "tres")) {
  Files.writeString(ruta, t + "\n",
    StandardOpenOption.CREATE,
    StandardOpenOption.APPEND);
}

List<String> l = Files.readAllLines(ruta);
System.out.println(l.size());
System.out.println(l.subList(1, l.size()));
System.out.println(l.get(1).startsWith("#"));
```
> 3
> [# dos, tres]
> true

? Pides las últimas 10 líneas de un archivo que tiene 3. ¿Qué evita el error?
+ `Math.max(0, l.size() - 10)` como principio
- `subList` ya se ocupa | Con un número negativo falla.
- Leer el archivo dos veces | Seguiría teniendo 3 líneas.
= El principio nunca puede ser menor que 0.

## Error típico: la ruta equivocada
Las rutas relativas se interpretan desde el directorio donde se ejecuta el programa, no desde la ubicación del código fuente. Si la carpeta no existe, Java no la crea automáticamente, lo que genera errores al intentar escribir.

En el ejemplo se intenta escribir en `datos/2027/enero.txt` y falla, mostrando "No existe la carpeta". Luego `Files.createDirectories(ruta.getParent())` crea toda la estructura de carpetas y vuelve a escribir, confirmando con `Files.exists` y mostrando el nombre del archivo con `ruta.getFileName()`.

Tip: antes de escribir, usa siempre `Files.createDirectories(ruta.getParent())` para asegurarte de que la ruta exista. No confíes en que la ruta relativa sea la que esperas; imprime `ruta.toAbsolutePath()` para depurar la ubicación real.

```java
Path ruta = Path.of("datos", "2027", "enero.txt");
try {
  Files.writeString(ruta, "x");
} catch (IOException e) {
  System.out.println("No existe la carpeta");
}

Files.createDirectories(ruta.getParent());
Files.writeString(ruta, "x");
System.out.println(Files.exists(ruta));
System.out.println(ruta.getFileName());
```
> No existe la carpeta
> true
> enero.txt

? ¿Por qué `Path.of("datos", "enero.txt")` y no `"datos\\enero.txt"`?
+ Usa el separador que corresponda en cada sistema
- Porque es más corto | Lo importante es que funciona en todos.
- La barra invertida está prohibida | Funciona en Windows y falla en Linux.
= `ruta.toAbsolutePath()` te muestra dónde está buscando de verdad.
