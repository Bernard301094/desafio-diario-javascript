## Escribir y leer
`Files` hace en una línea lo más común: escribir un texto y leerlo. `Path.of` arma la ruta.

Todo esto puede fallar, así que lanza `IOException`. Aquí los archivos existen solo mientras corre el ejemplo.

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
Un archivo enorme no entra en la memoria. `BufferedReader` lee de a una línea, y devuelve `null` cuando se termina.

Va en un `try` con paréntesis, para que se cierre.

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
`Scanner` lee del teclado, o de cualquier texto. `nextInt` lee un número; `nextLine`, el resto de la línea.

En la app no hay teclado para el programa, así que aquí lee de un texto. En Termux sería `new Scanner(System.in)`.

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
Para guardar un objeto hay que convertirlo en texto. Lo habitual hoy es JSON, con una librería como Jackson, que también usa Spring.

Java tiene un formato propio, `Serializable`. Se ve en código viejo; evítalo, porque se rompe al cambiar la clase y no es seguro con datos de afuera.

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
`writeString` reemplaza el archivo. Para sumar una línea se le dan dos opciones: `CREATE`, que lo crea si no existe, y `APPEND`, que escribe al final.

`Files.exists` pregunta si está. Y `subList(desde, hasta)` da un trozo de una lista, sin incluir el `hasta`.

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
Una ruta como `"datos/a.txt"` parte de la carpeta desde donde ejecutas, y no de donde está la clase. Si la carpeta no existe, no se crea sola.

Cuando no lo encuentre, imprime la ruta completa: casi siempre es otra.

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
