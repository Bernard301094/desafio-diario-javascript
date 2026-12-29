"use strict";
/* Sugerencias de Java. Sabe de qué tipo es cada cosa siguiendo lo que hay escrito: variables,
   parámetros, records, lo que devuelve cada método y lo que recibe una lambda. No compila el
   programa: cuando no está seguro, no inventa. Lo que ofrece sale de JAVA_REFERENCE (referencia.js)
   y de las listas de aquí. */

// Lo que se pide al tipo y no a un objeto: List.of(…), Integer.parseInt(…).
const JAVA_STATIC = Object.fromEntries(`
String
valueOf(algo):String|Lo convierte en texto.
join(separador, lista):String|Une varios textos con algo en el medio.
format(formato, datos):String|Arma un texto: %d, %s, %.2f.
Integer
parseInt(texto):int|De texto a número. Si no es un número, lanza NumberFormatException.
valueOf(n):Integer|Lo convierte en Integer.
compare(a, b):int|Negativo, cero o positivo: sirve para ordenar.
toString(n):String|El número como texto.
toBinaryString(n):String|En binario.
MAX_VALUE:int|El entero más grande.
MIN_VALUE:int|El entero más pequeño.
Double
parseDouble(texto):double|De texto a número con decimales.
compare(a, b):int|Negativo, cero o positivo: sirve para ordenar.
Long
parseLong(texto):long|De texto a número grande.
compare(a, b):int|Negativo, cero o positivo: sirve para ordenar.
StandardOpenOption
CREATE|Crea el archivo si no existe.
APPEND|Agrega al final, sin borrar lo que hay.
TRUNCATE_EXISTING|Lo vacía antes de escribir.
Character
isDigit(letra):boolean|Si es una cifra.
isLetter(letra):boolean|Si es una letra.
isUpperCase(letra):boolean|Si está en mayúscula.
toUpperCase(letra):char|En mayúscula.
toLowerCase(letra):char|En minúscula.
getNumericValue(letra):int|El valor de una cifra: '7' da 7.
List
of(elementos):List<$1>|Una lista que no se puede cambiar.
copyOf(lista):$0|Una copia que no se puede cambiar.
Set
of(elementos):Set<$1>|Un conjunto que no se puede cambiar.
Map
of(clave, valor):Map<$1,$2>|Un mapa que no se puede cambiar.
entry(clave, valor):Entry<$1,$2>|Un par de clave y valor.
Entry|El tipo de cada par: Map.Entry<Clave, Valor>.
Stream
of(elementos):Stream<$1>|Un stream con esos elementos.
iterate(inicio, siguiente):Stream<$1>|Cada elemento sale del anterior. Ponle un limit.
IntStream
range(desde, hasta):IntStream|De desde a hasta, sin incluir hasta.
rangeClosed(desde, hasta):IntStream|De desde a hasta, incluido.
Optional
of(valor):Optional<$1>|Con ese valor, que no puede ser null.
ofNullable(valor):Optional<$1>|Vacío si el valor es null.
empty():Optional|Sin nada dentro.
Objects
equals(a, b):boolean|Compara sin fallar con null.
hash(datos):int|Un número a partir de varios datos.
requireNonNull(valor):$1|Lanza un error si es null.
LocalDate
now():LocalDate|Hoy.
of(año, mes, día):LocalDate|Esa fecha.
parse(texto):LocalDate|De un texto como "2027-03-15".
Duration
ofSeconds(n):Duration|Esa cantidad de segundos.
ofMillis(n):Duration|Esa cantidad de milisegundos.
between(inicio, fin):Duration|Cuánto pasó entre los dos.
Executors
newFixedThreadPool(n):ExecutorService|Un equipo con esa cantidad de hilos.
newVirtualThreadPerTaskExecutor():ExecutorService|Un hilo liviano por tarea.
Collections
sort(lista)|La ordena.
reverse(lista)|La da vuelta.
shuffle(lista)|La mezcla.
max(lista):$e|El mayor.
min(lista):$e|El menor.
unmodifiableList(lista):$0|La misma, de solo lectura.
Thread
sleep(ms)|Pausa este hilo.
startVirtualThread(tarea):Thread|Arranca un hilo liviano.
`.trim().split(/\n(?=[A-Z]\w*\n)/).map(block => {
  const [type, ...rows] = block.split("\n");
  return [type, rows.map(javaRow)];
}));
// "nombre(datos):Tipo|explicación" → { label, call, bare, detail, doc, gives }
function javaRow(row) {
  const [, name, args, gives, doc] = /^(\w+)(\([^)]*\))?(?::([^|]+))?\|(.*)$/.exec(row);
  return { label: name, call: !!args, bare: args === "()", detail: name + (args || ""), doc, gives };
}
const JAVA_EXTRA = {
  Entry: ["getKey():K|La clave.", "getValue():V|El valor."],
  LocalDate: ["plusDays(n):LocalDate|Otra fecha, n días después.", "minusDays(n):LocalDate|Otra fecha, n días antes.", "plusMonths(n):LocalDate|Otra fecha, n meses después.", "isBefore(otra):boolean|Si es anterior.", "isAfter(otra):boolean|Si es posterior.", "getYear():int|El año.", "getMonthValue():int|El mes, de 1 a 12.", "getDayOfMonth():int|El día del mes.", "getDayOfWeek():DayOfWeek|El día de la semana."],
  Deque: ["push(elemento)|Lo pone arriba de la pila.", "pop():T|Quita y devuelve el de arriba.", "peek():T|Mira el próximo sin quitarlo.", "addLast(elemento)|Lo agrega al final.", "addFirst(elemento)|Lo agrega al principio.", "pollFirst():T|Quita el primero, o da null.", "pollLast():T|Quita el último, o da null.", "peekFirst():T|Mira el primero.", "peekLast():T|Mira el último.", "size():int|Cuántos hay.", "isEmpty():boolean|Si no tiene nada.", "poll():T|Quita y devuelve el primero, o null.", "removeFirst():T|Quita el primero. Si no hay, lanza un error.", "removeLast():T|Quita el último. Si no hay, lanza un error.", "contains(elemento):boolean|Si está.", "remove(elemento):boolean|Quita uno igual a ese.", "clear()|Lo deja vacío."],
  Queue: ["add(elemento)|Lo pone al final de la fila.", "offer(elemento):boolean|Lo pone al final, si hay lugar.", "poll():T|Quita y devuelve el primero, o null.", "peek():T|Mira el primero sin quitarlo.", "size():int|Cuántos hay.", "isEmpty():boolean|Si no tiene nada."],
  AtomicInteger: ["incrementAndGet():int|Suma 1 y devuelve el resultado.", "addAndGet(n):int|Suma y devuelve el resultado.", "get():int|El valor de ahora.", "set(n)|Lo cambia."],
  Exception: ["getMessage():String|El mensaje del error.", "getCause():Exception|El error que lo causó.", "printStackTrace()|Imprime el camino hasta el error."],
  Function: ["apply(dato)|Ejecuta la función.", "andThen(otra)|Una función que hace las dos, en orden."],
  Predicate: ["test(dato):boolean|Si lo cumple.", "negate():Predicate|El contrario.", "and(otro):Predicate|Si cumple los dos.", "or(otro):Predicate|Si cumple alguno."],
  Future: ["get():T|Espera el resultado y lo devuelve.", "isDone():boolean|Si ya terminó.", "cancel(siCorre):boolean|Pide que se detenga."],
  Iterator: ["hasNext():boolean|Si queda otro.", "next():T|El próximo.", "remove()|Quita el último que dio."],
  Comparable: ["compareTo(otro):int|Negativo, cero o positivo, según cuál va primero."],
  Number: ["intValue():int|Como entero.", "doubleValue():double|Con decimales.", "longValue():long|Como entero grande."],
  Supplier: ["get():T|Pide un valor."],
  Consumer: ["accept(dato)|Le entrega un dato."],
  Runnable: ["run()|Ejecuta la tarea."],
  List: ["getFirst():T|El primero.", "getLast():T|El último.", "subList(desde, hasta):List<T>|Una parte. hasta no se incluye.", "reversed():List<T>|Vista en orden contrario."],
  Set: ["addAll(otra):boolean|Agrega todos.", "containsAll(otra):boolean|Si están todos.", "retainAll(otra):boolean|Deja solo los que también están en la otra.", "forEach(accion)|Hace algo con cada uno."],
  Map: ["containsValue(valor):boolean|Si alguna clave tiene ese valor.", "putIfAbsent(clave, valor):V|Lo pone solo si la clave no estaba."],
  Stream: ["boxed():Stream<Integer>|De números simples a objetos.", "mapToObj(cambio):Stream|De números a otra cosa.", "mapToDouble(cambio):DoubleStream|A números con decimales.", "noneMatch(condicion):boolean|Si ninguno la cumple.", "takeWhile(condicion):Stream<T>|Los primeros, mientras se cumpla.", "peek(accion):Stream<T>|Mira cada uno al pasar."],
  Optional: ["filter(condicion):Optional<T>|Lo deja solo si la cumple.", "orElseGet(crear):T|El valor, o el que se crea en ese momento.", "getAsInt():int|El número."],
  String: ["lines():Stream<String>|Un stream con sus líneas.", "trim():String|Sin espacios a los lados.", "lastIndexOf(parte):int|Dónde aparece por última vez, o -1.", "replaceAll(patron, por):String|Reemplaza con una expresión regular.", "matches(patron):boolean|Si todo el texto cumple el patrón."]
};
for (const [type, rows] of Object.entries(JAVA_EXTRA)) (JAVA_REFERENCE[type] ??= []).push(...rows.map(javaRow).filter(r => !JAVA_REFERENCE[type].some(o => o.label === r.label)));
Object.assign(JAVA_SAME, { ArrayDeque: "Deque", PriorityQueue: "Queue", BiFunction: "Function", UnaryOperator: "Function", RuntimeException: "Exception", IllegalArgumentException: "Exception", IllegalStateException: "Exception", IOException: "Exception", Throwable: "Exception", Error: "Exception", CopyOnWriteArrayList: "List", OptionalInt: "Optional", OptionalDouble: "Optional", Iterable: "List", Runnable: "Runnable" });

// Qué devuelve cada método. T es el elemento; K y V, la clave y el valor; S, lo mismo que era.
const JAVA_GIVES = Object.fromEntries(`
String|length indexOf compareTo:int|charAt:char|substring toUpperCase toLowerCase strip replace repeat formatted:String|split:String[]|equals equalsIgnoreCase contains startsWith endsWith isEmpty isBlank:boolean|chars:IntStream|toCharArray:char[]
List|get set remove:T|size indexOf:int|contains isEmpty removeIf addAll add:boolean|stream:Stream<T>
Set|add contains remove isEmpty:boolean|size:int|stream:Stream<T>
Map|put get getOrDefault remove merge computeIfAbsent:V|containsKey isEmpty:boolean|keySet:Set<K>|values:List<V>|entrySet:Set<Entry<K,V>>|size:int
Stream|filter sorted distinct limit skip:S|mapToInt:IntStream|toList:List<T>|count:long|anyMatch allMatch:boolean|findFirst max min:Optional<T>|sum:int|average:OptionalDouble
Optional|isPresent isEmpty:boolean|orElse orElseThrow get:T
StringBuilder|append insert reverse deleteCharAt:StringBuilder|length:int|toString:String
Scanner|nextLine:String|nextInt:int|nextDouble:double|hasNextLine hasNextInt:boolean
Comparator|thenComparing reversed:S
Object|toString:String|hashCode:int|equals:boolean
Path|resolve getFileName:Path
Math|max min abs floorMod:int|round:long|floor ceil pow sqrt random:double
Arrays|toString:String|stream:Stream<$e>|copyOf:$0|asList:List<$1>|equals:boolean
Files|readString:String|readAllLines:List<String>|exists:boolean
System|currentTimeMillis nanoTime:long
`.trim().split("\n").map(line => {
  const [type, ...groups] = line.split("|");
  return [type, Object.fromEntries(groups.flatMap(g => { const at = g.lastIndexOf(":"); return g.slice(0, at).split(" ").map(name => [name, g.slice(at + 1)]); }))];
}));

const javaGives = (type, name) => (JAVA_GIVES[type] && Object.hasOwn(JAVA_GIVES[type], name) ? JAVA_GIVES[type][name] : undefined);

const JAVA_DOCS = new Map(`
String|Un texto. Se compara con equals, no con ==.
List|Una lista con orden. Se crea con new ArrayList<>() o List.of(…).
ArrayList|La lista de todos los días: crece sola y se accede por posición.
LinkedList|Una lista rápida para agregar y quitar en las puntas.
Map|Pares de clave y valor. Cada clave aparece una vez.
HashMap|Un mapa rápido, sin orden.
TreeMap|Un mapa con las claves siempre ordenadas.
LinkedHashMap|Un mapa que recuerda en qué orden agregaste.
ConcurrentHashMap|Un mapa que pueden usar varios hilos a la vez.
Set|Una colección sin repetidos.
HashSet|Un conjunto rápido, sin orden.
TreeSet|Un conjunto siempre ordenado.
LinkedHashSet|Un conjunto que recuerda el orden en que agregaste.
Deque|Sirve de pila y de fila: se agrega y se quita por las dos puntas.
ArrayDeque|La pila o la fila que conviene casi siempre.
Queue|Una fila: sale primero el que llegó primero.
PriorityQueue|Una fila en la que sale primero el menor.
Collection|Lo que tienen en común las listas y los conjuntos.
Collections|Ayudas para listas: ordenar, mezclar, dar vuelta.
Stream|Una cadena de pasos sobre una colección: filtrar, transformar, juntar.
IntStream|Un stream de enteros, con sum y average.
Collectors|Cómo juntar un stream: en lista, en texto o agrupado.
Comparator|Dice cuál de dos va primero, para ordenar.
Optional|Un valor que puede no estar.
StringBuilder|Para armar un texto de a partes sin crear uno nuevo cada vez.
Scanner|Lee lo que se escribe, o un texto por partes.
Math|Operaciones con números: max, abs, pow, sqrt.
Integer|Un entero como objeto. Trae parseInt.
Double|Un número con decimales como objeto. Trae parseDouble.
Boolean|Verdadero o falso como objeto.
Character|Una letra como objeto. Trae isDigit e isLetter.
Arrays|Ayudas para arrays: imprimir, ordenar, copiar.
Objects|Ayudas para objetos que pueden ser null.
Files|Leer y escribir archivos.
Path|La ruta de un archivo.
LocalDate|Una fecha sin hora.
Duration|Un tiempo: segundos, minutos.
Thread|Un hilo: algo que corre a la vez que el resto.
Runnable|Una tarea que no recibe ni devuelve nada.
ExecutorService|Un equipo de hilos que se reparte tareas.
Executors|Crea equipos de hilos.
AtomicInteger|Un contador seguro para varios hilos.
System|Lo del programa: la salida, el reloj.
Object|De donde salen todas las clases.
Function|Una función que recibe un dato y devuelve otro.
Predicate|Una pregunta: recibe un dato y devuelve true o false.
Supplier|Da un valor sin recibir nada.
Consumer|Recibe un dato y no devuelve nada.
Exception|Un error que hay que atrapar o declarar con throws.
RuntimeException|Un error que no hace falta declarar.
IllegalArgumentException|Te pasaron un dato que no sirve.
IllegalStateException|No es el momento de llamar a ese método.
abstract|Una clase que no se crea sola, o un método sin cuerpo.
boolean|true o false.
break|Sale del bucle o del switch.
byte|Un entero muy pequeño, de -128 a 127.
case|Un caso del switch.
catch|Qué hacer si hubo un error.
char|Una sola letra, entre comillas simples.
class|Una clase: datos y lo que se puede hacer con ellos.
continue|Pasa a la vuelta siguiente del bucle.
default|El caso para todo lo demás.
do|Repite, y pregunta al final.
double|Un número con decimales.
else|Si no se cumplió lo anterior.
enum|Una lista cerrada de valores.
extends|Hereda de otra clase.
false|Falso.
final|No se puede volver a asignar.
finally|Corre siempre, haya error o no.
float|Decimales con menos precisión que double.
for|Repite, contando o recorriendo.
if|Ejecuta algo solo si se cumple.
implements|Promete tener los métodos de una interfaz.
import|Trae una clase de otro paquete.
instanceof|Pregunta de qué clase es un objeto.
int|Un número entero.
interface|Qué métodos hay que tener, sin decir cómo.
long|Un entero muy grande. Los números llevan L.
new|Crea un objeto.
null|No apunta a nada.
package|En qué paquete está este archivo.
permits|Quiénes pueden implementar una sealed.
private|Solo se ve dentro de la clase.
protected|Se ve en el paquete y en las clases que heredan.
public|Se ve desde cualquier lado.
record|Una clase para guardar datos, con equals y toString ya hechos.
return|Termina el método y devuelve un valor.
sealed|Dice quiénes pueden heredar de ella.
short|Un entero pequeño.
static|Es de la clase, no de cada objeto.
super|La clase de la que hereda.
switch|Elige entre varios valores.
synchronized|Un hilo por vez.
this|Este objeto.
throw|Lanza un error.
throws|Avisa qué errores puede lanzar.
true|Verdadero.
try|Intenta algo que puede fallar.
var|Java deduce el tipo por ti.
void|No devuelve nada.
volatile|Los demás hilos ven el cambio enseguida.
while|Repite mientras se cumpla.
yield|El valor de un caso del switch escrito entre llaves.
`.trim().split("\n").map(line => line.split("|")));
const JAVA_SNIPPETS = [
  ["System.out.println", "System.out.println($);", "Imprime y baja de línea"],
  ["sout", "System.out.println($);", "Imprime y baja de línea"],
  ["main", "public static void main(String[] args) {\n  $\n}", "Por aquí empieza el programa"],
  ["for", "for (String elemento : $) {\n  \n}", "Recorrer una lista"],
  ["fori", "for (int i = 0; i < $; i++) {\n  \n}", "Repetir con un contador"],
  ["if", "if ($) {\n  \n}", "Ejecutar algo solo si se cumple"],
  ["ifelse", "if ($) {\n  \n} else {\n  \n}", "Elegir entre dos caminos"],
  ["while", "while ($) {\n  \n}", "Repetir mientras se cumpla"],
  ["switch", "switch ($) {\n  case 1 -> \n  default -> \n}", "Elegir entre varios valores"],
  ["try", "try {\n  $\n} catch (Exception e) {\n  \n}", "Atrapar un error"],
  ["record", "record $(String nombre) {}", "Una clase para guardar datos"],
  ["class", "class $ {\n  \n}", "Declarar una clase"],
  ["metodo", "static int $() {\n  return 0;\n}", "Declarar un método"]
].map(([label, insert, doc]) => ({ label, insert, doc, kind: "snippet", rank: 5 }));
const JAVA_CLASSES = [...JAVA_DOCS.keys()].filter(k => /^[A-Z]/.test(k));
const JAVA_GENERIC = /^(?:ArrayList|LinkedList|HashMap|TreeMap|LinkedHashMap|ConcurrentHashMap|HashSet|TreeSet|LinkedHashSet|ArrayDeque|PriorityQueue)$/;
const JAVA_BOX = { int: "Integer", long: "Long", double: "Double", boolean: "Boolean", char: "Character" };
// Un tipo escrito, con hasta tres niveles de <>: Map<String, List<Integer>>[]
const JAVA_ANGLE = "<(?:[^<>;=(){}]|<(?:[^<>;=(){}]|<[^<>;=(){}]*>)*>)*>";
const JAVA_T = "[A-Za-z_]\\w*(?:\\.[A-Z]\\w*)?(?:" + JAVA_ANGLE + ")?(?:\\[\\])*";

// "Map<String, List<Integer>>" → { name: "Map", args: ["String", "List<Integer>"] }
function javaType(text) {
  const at = text.indexOf("<"), name = (at < 0 ? text : text.slice(0, at)).replace(/^.*\./, "").trim();
  return { name, args: at < 0 ? [] : javaSplit(text.slice(at + 1, text.lastIndexOf(">"))).map(a => a.replace(/^\?\s*(?:extends|super)?\s*/, "")) };
}
// Separa por comas, sin contar las que están dentro de otra cosa.
function javaSplit(text) {
  const parts = [""];
  let depth = 0;
  const plain = javaBlank(text);
  for (let i = 0; i < text.length; i++) {
    if (/[([{<]/.test(plain[i])) depth++;
    else if (/[)\]}]/.test(plain[i]) || (plain[i] === ">" && plain[i - 1] !== "-")) depth--;
    if (plain[i] === "," && depth <= 0) parts.push("");
    else parts[parts.length - 1] += text[i];
  }
  return parts.map(p => p.trim()).filter(Boolean);
}
const javaBox = type => JAVA_BOX[type] || type;
const javaElement = type => {
  if (!type) return null;
  if (type.endsWith("[]")) return type.slice(0, -2);
  const { name, args } = javaType(type);
  return name === "IntStream" ? "int" : name === "DoubleStream" ? "double" : args.length === 1 ? args[0] : null;
};
function javaOpen(plain, close) { // dónde se abre el paréntesis que se cierra ahí
  const pair = { ")": "(", "]": "[", "}": "{", ">": "<" }[plain[close]];
  for (let i = close, depth = 0; i >= 0; i--) {
    if (plain[i] === plain[close]) depth++;
    else if (plain[i] === pair && --depth === 0) return i;
  }
  return -1;
}

// Lo que hay antes de un punto, por partes: lista.stream().filter(…) → lista, stream(), filter(…)
function javaChain(code) {
  const plain = javaBlank(code), chain = [];
  let end = code.length;
  while (true) {
    while (/\s/.test(plain[end - 1] || "")) end--;
    const last = plain[end - 1], part = { index: 0 };
    if (last === undefined) return null;
    while (plain[end - 1] === "]") { part.index++; end = javaOpen(plain, end - 1); if (end < 0) return null; }
    if (plain[end - 1] === '"' || plain[end - 1] === "_") {
      const text = /("""[^]*?"""|"(?:[^"\\\n]|\\.)*")$/.exec(code.slice(0, end));
      if (text) { chain.unshift({ ...part, literal: "String" }); return chain; }
    }
    if (plain[end - 1] === ")") {
      const open = javaOpen(plain, end - 1);
      if (open < 0) return null;
      part.args = code.slice(open + 1, end - 1);
      end = open;
      if (plain[end - 1] === ">") { const less = javaOpen(plain, end - 1); if (less > 0) { part.generic = code.slice(less, end); end = less; } }
    }
    const name = /[\p{L}_$][\p{L}\p{N}_$]*$/u.exec(plain.slice(0, end));
    if (!name) { if (part.args === undefined) return null; chain.unshift({ ...part, group: true }); return chain; }
    part.name = name[0];
    end -= name[0].length;
    while (/\s/.test(plain[end - 1] || "")) end--;
    if (/\bnew$/.test(plain.slice(0, end))) part.created = true;
    chain.unshift(part);
    if (plain[end - 1] !== ".") return chain;
    end--;
  }
}

// Las clases, records, interfaces y enums escritos en el código.
function javaOwnTypes(code) {
  const plain = javaBlank(code), types = new Map();
  for (const m of plain.matchAll(/\b(class|record|interface|enum)\s+(\w+)\s*(<[^{(]*>)?\s*(?:\(([^)]*)\))?([^{;]*)\{/g)) {
    const start = m.index + m[0].length;
    let end = start, depth = 1, body = "";
    for (; end < plain.length && depth; end++) {
      if (plain[end] === "{") { if (depth++ === 1) body += "{"; } else if (plain[end] === "}") { if (--depth === 1) body += "}\n"; } else if (depth === 1) body += plain[end];
    }
    const members = [], [, kind, name, , params, heritage] = m;
    if (kind === "record") for (const p of javaSplit(params || "")) { const [, type, label] = new RegExp("^(?:@\\w+\\s+)*(" + JAVA_T + ")\\s+(\\w+)$").exec(p) || []; if (label) members.push({ label, call: true, bare: true, detail: label + "()", gives: type, doc: "Es " + type + "." }); }
    if (kind === "enum") for (const c of body.split(";")[0].replace(/\([^)]*\)|\{\}/g, "").split(",")) if (/^\s*[A-Z]\w*\s*$/.test(c)) members.push({ label: c.trim(), gives: name, fixed: true });
    members.push(...javaMethods(body));
    for (const f of body.replace(/\([^()]*\)/g, "()").matchAll(new RegExp("(?:^|[;{}\\n])\\s*((?:(?:public|private|protected|static|final|volatile)\\s+)*)(" + JAVA_T + ")\\s+(\\w+(?:\\s*,\\s*\\w+)*)\\s*(?=[=;])", "g"))) if (!JAVA_WORDS.has(f[2]) || f[2] === "var") for (const label of f[3].split(/\s*,\s*/)) members.push({ label, gives: f[2], fixed: /static/.test(f[1]), doc: "Es " + f[2] + "." });
    types.set(name, { kind, params: params ?? (new RegExp("(?:^|[;{}\\s])" + name + "\\s*\\(([^()]*)\\)\\s*\\{").exec(body) || [])[1] ?? "", start: m.index, end, members, parents: [...heritage.replace(/\bpermits\b[^]*/, "").matchAll(/\b[A-Z]\w*/g)].map(p => p[0]) });
  }
  return types;
}
function javaMethods(plain) {
  return [...plain.matchAll(new RegExp("((?:(?:public|private|protected|static|final|abstract|default|synchronized)\\s+)*)(?:<[^>]*>+\\s+)?(" + JAVA_T + ")\\s+(\\w+)\\s*\\(([^()]*)\\)\\s*(?=[{;]|throws)", "g"))]
    .filter(m => !/^(?:new|return|else|throw|record|class)$/.test(m[2])).map(([, before, gives, label, params]) => ({ label, call: true, bare: !params.trim(), detail: label + "(" + javaSplit(params).map(p => p.split(/\s+/).at(-1)).join(", ") + ")", gives, params, fixed: /static/.test(before), doc: gives === "void" ? "" : "Devuelve " + gives + "." }));
}

/* De qué tipo es algo, mirando el código hasta el cursor. env guarda lo que ya se sabe de los
   parámetros de una lambda. deep corta los círculos. */
function javaKnower(code, pos) {
  const plain = javaBlank(code), types = javaOwnTypes(code);
  const here = () => [...types.entries()].filter(([, t]) => t.start < pos && t.end >= pos).at(-1);
  function membersOf(type, fixed, depth = 0) { // depth: A extends B extends A no termina nunca
    if (!type) return null;
    if (type === "System.out") return JAVA_REFERENCE[type];
    if (type.endsWith("[]")) return JAVA_REFERENCE.array.map(r => ({ ...r, gives: r.label === "length" ? "int" : type }));
    const { name, args } = javaType(type), own = types.get(name), same = JAVA_SAME[name] || name;
    // Un tipo genérico tiene lo que se le pide: T extends Comparable<T>
    if (/^[A-Z]\w?$/.test(name) && !own) { const limit = new RegExp("<[^(){};]*\\b" + name + "\\s+extends\\s+(" + JAVA_T + ")").exec(plain); return membersOf(limit ? limit[1] : "Object"); }
    if (own) {
      const all = [...own.members, ...own.parents.flatMap(p => (depth > 5 ? [] : membersOf(p, false, depth + 1) || []))];
      if (fixed) return [...all.filter(m => m.fixed), ...(own.kind === "enum" ? [{ label: "values", call: true, bare: true, detail: "values()", gives: name + "[]", doc: "Todos sus valores, en un array." }] : [])];
      const extra = own.kind === "enum" ? [{ label: "name", call: true, bare: true, detail: "name()", gives: "String", doc: "Su nombre como texto." }, { label: "ordinal", call: true, bare: true, detail: "ordinal()", gives: "int", doc: "Su posición, desde 0." }] : [];
      const seen = new Set();
      return [...all.filter(m => !m.fixed), ...extra, ...membersOf("Object")].filter(m => !seen.has(m.label) && seen.add(m.label));
    }
    if (fixed) return [...(JAVA_STATIC[name] || []), ...(/^(?:Math|Arrays|Collectors|Comparator|Files|Path|System)$/.test(name) ? JAVA_REFERENCE[name].map(r => ({ ...r, gives: javaGives(name, r.label) || (name === "Comparator" ? "Comparator" : name === "Path" ? "Path" : undefined) })) : [])].filter((r, i, all) => all.findIndex(o => o.label === r.label) === i);
    if (!JAVA_REFERENCE[same]) return null;
    const fill = gives => gives && gives.replace(/\b[TKVS]\b/g, letter => (letter === "S" ? type : letter === "T" ? javaElement(type) || "Object" : letter === "K" ? args[0] || "Object" : args[1] || "Object"));
    return JAVA_REFERENCE[same].map(r => ({ ...r, gives: fill(r.gives || javaGives(same, r.label)) }));
  }
  function declared(name, env, deep) {
    if (env[name]) return env[name];
    // La declaración más cercana hacia arriba; si no hay, una de más abajo (un campo).
    const found = [...plain.matchAll(new RegExp("(?<![\\w.])(" + JAVA_T + "(?:\\.{3})?)\\s+" + name + "\\b(?=\\s*(?:[=;,):]|$|&&|->))", "g"))].filter(m => !/^(?:return|new|else|case|throw|import|package|instanceof)$/.test(m[1]));
    const best = found.filter(m => m.index < pos).at(-1) || found[0], arrow = lambda(name, env, deep);
    if (arrow && (!best || arrow.at > best.index)) return arrow.type;
    if (!best) return null;
    if (best[1] !== "var") return best[1].replace("...", "[]"); // String... es un array
    const rest = code.slice(best.index + best[0].length), sign = /^\s*([=:])\s*/.exec(rest);
    if (!sign) return null;
    const from = sign[0].length, stop = until(plain.slice(best.index + best[0].length), from, sign[1] === ":" ? ")" : ";");
    const type = typeOf(rest.slice(from, stop), env, deep);
    return sign[1] === ":" ? javaElement(type) : type;
  }
  function until(text, from, mark) {
    for (let i = from, depth = 0; i < text.length; i++) {
      if (text[i] === mark && !depth) return i;
      if (/[([{]/.test(text[i])) depth++;
      else if (/[)\]}]/.test(text[i])) depth--;
    }
    return text.length;
  }
  // x -> … o (a, b) -> …: qué recibe según quién la llama.
  function lambda(name, env, deep) {
    const found = [...plain.slice(0, pos).matchAll(new RegExp("(?:\\(([\\w\\s,]*)\\)|\\b(\\w+))\\s*->", "g"))].filter(m => (m[1] ?? m[2]).split(",").some(p => p.trim() === name)).at(-1);
    if (!found) return null;
    const place = (found[1] ?? found[2]).split(",").findIndex(p => p.trim() === name);
    for (let at = found.index, i = 0; i < 4; i++) { // de la llamada de dentro a la de fuera
      const open = outer(at);
      if (!open) return null;
      const chain = javaChain(code.slice(0, open.dot ?? open.at)), type = open.dot !== undefined && chain && follow(chain, env, deep);
      const { name: kind, args } = type ? javaType(type) : {}, same = JAVA_SAME[kind] || kind;
      if (same === "Map") return { at: found.index, type: args[open.name === "merge" ? 1 : place] || null };
      if (type && /^(?:List|Set|Stream|IntStream|DoubleStream|Optional|Deque|Queue)$/.test(same)) return { at: found.index, type: javaElement(type) };
      if (type && type.endsWith("[]")) return { at: found.index, type: javaElement(type) };
      at = open.at;
    }
    return null;
  }
  // El paréntesis abierto en el que está algo, con el nombre de lo que se llama.
  function outer(at) {
    for (let i = at - 1, depth = 0; i >= 0; i--) {
      if (/[)\]}]/.test(plain[i])) depth++;
      else if (/[([{]/.test(plain[i]) && depth-- === 0) {
        if (plain[i] !== "(") return null;
        const name = /(\.?)\s*(\w+)(?:<[^()]*>)?\s*$/.exec(plain.slice(0, i));
        return { at: i, name: name && name[2], dot: name && name[1] ? name.index : undefined, created: !!name && /\bnew\s*$/.test(plain.slice(0, name.index)) };
      } else if (plain[i] === ";" && !depth) return null;
    }
    return null;
  }
  function typeOf(text, env = {}, deep = 0) {
    text = text.trim();
    if (!text || deep > 12) return null;
    if (/^"/.test(text) && /"$/.test(text)) return "String";
    if (/^'/.test(text)) return "char";
    if (/^-?\d[\d_]*$/.test(text)) return "int";
    if (/^-?\d[\d_]*L$/.test(text)) return "long";
    if (/^-?\d[\d_.]*[dD]?$/.test(text)) return "double";
    if (/^(?:true|false)$/.test(text) || /[^-]>|<=|==|!=|&&|\|\|/.test(javaBlank(text).replace(/<[^()=;]*>/g, ""))) return "boolean";
    const array = /^new\s+([\w<>]+)\s*((?:\[[^\]]*\])+)/.exec(text);
    if (array) return array[1] + "[]".repeat(array[2].split("[").length - 1);
    const flat = javaBlank(text).replace(/\([^]*\)/g, "()");
    if (/\+/.test(flat)) return /"/.test(text) ? "String" : /\./.test(flat.replace(/\w\.\w/g, "")) ? "double" : typeOf(text.split("+")[0], env, deep + 1);
    if (/[*/%-]/.test(flat.replace(/->/g, ""))) return typeOf(text.split(/[*/%-]/)[0], env, deep + 1);
    const chain = javaChain(text);
    return chain && follow(chain, env, deep + 1);
  }
  const peel = (type, times) => { for (let i = 0; i < times && type; i++) type = javaElement(type); return type; };
  // Sigue la cadena parte por parte. Con wanted "class", avisa si lo último es una clase.
  function follow(chain, env = {}, deep = 0, wanted) {
    if (deep > 12) return null;
    let type = null, fixed = false;
    for (const [i, part] of chain.entries()) {
      if (!i) {
        if (part.literal) type = part.literal;
        else if (part.group) type = typeOf(part.args.replace(/^\(\s*([\w<>]+)\s*\)\s*\w+$/, "$1 x"), env, deep + 1) || (/^\(\s*([A-Z][\w<>]*)\s*\)/.exec(part.args) || [])[1] || null;
        else if (part.created) type = part.name + (part.generic && part.generic.length > 2 ? part.generic : "");
        else if (part.name === "this") type = (here() || [])[0] || null;
        else if (part.name === "super") type = here() ? here()[1].parents[0] || "Object" : null;
        else if (part.args !== undefined) type = (javaMethods(plain).find(m => m.label === part.name) || {}).gives || null;
        else {
          type = declared(part.name, env, deep + 1);
          if (!type && /^[A-Z]/.test(part.name)) { type = part.name; fixed = true; }
        }
      } else if (fixed && type === "System" && part.name === "out") { type = "System.out"; fixed = false; continue; }
      else {
        const member = (membersOf(type, fixed) || []).find(m => m.label === part.name);
        const mapped = part.args !== undefined && part.name === "map" && /Stream$|^Optional$/.test(javaType(type || "").name), given = part.args === undefined ? [] : javaSplit(part.args);
        if (mapped) { const to = result(given[0], javaElement(type), env, deep + 1); type = /IntStream|DoubleStream/.test(type) ? type : javaType(type).name + (to ? "<" + javaBox(to) + ">" : ""); }
        else if (part.name === "mapToObj") { const to = result(given[0], javaElement(type), env, deep + 1); type = "Stream" + (to ? "<" + javaBox(to) + ">" : ""); }
        else if (part.name === "collect") {
          const how = /^(?:Collectors\.)?(\w+)\(([^]*)\)$/.exec(part.args.trim()), item = javaElement(type);
          type = !how ? null : how[1] === "toList" ? "List<" + item + ">" : how[1] === "toSet" ? "Set<" + item + ">" : how[1] === "joining" ? "String" : /^(?:groupingBy|partitioningBy)$/.test(how[1]) ? "Map<" + (javaBox(result(javaSplit(how[2])[0], item, env, deep + 1)) || "Object") + "," + (/counting\(/.test(how[2]) ? "Long" : "List<" + item + ">") + ">" : null;
        } else type = member && member.gives ? member.gives.replace(/\$(\d|e)/g, (all, n) => (n === "e" ? javaElement(typeOf(given[0] || "", env, deep + 1)) : n === "0" ? typeOf(given[0] || "", env, deep + 1) : javaBox(typeOf(given[n - 1] || "", env, deep + 1))) || "Object") : null;
        fixed = false;
      }
      type = peel(type, part.index);
      if (!type) return null;
    }
    return wanted === "class" ? { type, fixed } : type;
  }
  // Lo que da una lambda o una referencia: p -> p.nombre(), String::length
  function result(text, item, env, deep) {
    if (!text) return null;
    const ref = /^([\w.]+)::(\w+)$/.exec(text);
    if (ref) return ref[2] === "new" ? ref[1] : ((membersOf(ref[1]) || []).find(m => m.label === ref[2]) || (membersOf(ref[1], true) || []).find(m => m.label === ref[2]) || {}).gives || null;
    const arrow = /^\(?\s*(\w+)\s*\)?\s*->\s*([^{][^]*)$/.exec(text);
    return arrow && item ? typeOf(arrow[2], { ...env, [arrow[1]]: item }, deep) : null;
  }
  return { types, membersOf, follow, outer, here, plain };
}

// Dentro de un texto, un comentario o un número no hay nada que sugerir.
function javaQuiet(code, pos) {
  const here = splitJava(code).find(p => p.at < pos && p.at + p.text.length >= pos);
  return !!here && (/^(?:comment|number)$/.test(here.type) || (here.type === "string" && (pos < here.at + here.text.length || !/^(["'])[^]*\1$/.test(here.text) || here.text.length < 2)));
}
function javaContext(code, pos) {
  if (javaQuiet(code, pos)) return null;
  const typed = /[\p{L}\p{N}_]*$/u.exec(code.slice(0, pos))[0], before = code.slice(0, pos - typed.length), knows = javaKnower(code, pos - typed.length);
  const open = code[pos] === "(";
  const members = rows => rows.map(({ label, call, bare, detail, doc }) => ({ label, kind: call ? "call" : "prop", insert: call && !open ? label + (bare ? "()" : "($)") : label, doc, ...(call && !bare && { detail: detail.slice(label.length) }) }));
  if (/::$/.test(before)) {
    const type = /([\w.]+)::$/.exec(before);
    const rows = type && [...(knows.membersOf(type[1]) || []), ...(knows.membersOf(type[1], true) || [])].filter(r => r.call);
    return rows && rows.length ? { typed, auto: true, options: [...rows.map(r => ({ label: r.label, kind: "call", insert: r.label, doc: r.doc })), { label: "new", kind: "control", insert: "new", doc: "Crea uno con cada dato." }] } : null;
  }
  if (/\.\s*$/.test(before) && !/\d\.$/.test(before)) {
    const chain = javaChain(before.replace(/\.\s*$/, "")), found = chain && knows.follow(chain, {}, 0, "class");
    const rows = found && knows.membersOf(found.type, found.fixed);
    return rows && rows.length ? { typed, auto: true, options: members(rows) } : null;
  }
  if (/^\d/.test(typed) || /\b(?:import|package)\s[\w.]*$/.test(before)) return null;
  if (/@$/.test(before)) return { typed, auto: true, options: optionsFrom(["Override", "FunctionalInterface", "Test", "Deprecated"], "attr") };
  // Se está eligiendo un nombre nuevo: String no|, class Ca|, (int a, int |
  const line = knows.plain.slice(0, pos - typed.length);
  if (/\b(?:class|interface|enum|record)\s+$/.test(line) || new RegExp("(?:^|[;{}(,)]|\\b(?:final|static|public|private|protected))\\s*(?:[A-Z]\\w*(?:<[^;=(){}]*>)?|int|double|boolean|char|long|float|short|byte|var|void)(?:\\[\\])*[ \\t]+$").test(line)) return null;
  const own = [...knows.types.keys()];
  if (/\bnew\s+$/.test(line)) {
    const create = [...own.filter(t => /^(?:class|record)$/.test(knows.types.get(t).kind)).map(t => ({ label: t, kind: "type", insert: open ? t : t + "($)" })), ...JAVA_CLASSES.filter(c => !/^(?:List|Map|Set|Deque|Queue|Collection|Collections|Stream|IntStream|Collectors|Comparator|Optional|Math|String|Integer|Double|Boolean|Character|Arrays|Objects|Files|Path|LocalDate|Duration|Runnable|ExecutorService|Executors|System|Function|Predicate|Supplier|Consumer)$/.test(c)).map(c => ({ label: c, kind: "type", insert: open ? c : c + (JAVA_GENERIC.test(c) ? "<>()" : "($)"), doc: JAVA_DOCS.get(c) }))];
    return { typed, auto: true, options: create };
  }
  // Lo tuyo primero: variables, métodos y clases; después, atajos, palabras y clases de Java.
  const methods = javaMethods(knows.plain).filter(m => m.label !== "main"), seen = new Set(methods.map(m => m.label));
  const names = [...new Set(splitJava(code).filter(p => /^(?:variable|constant)$/.test(p.type) && p.at !== pos - typed.length && p.text.length > (typed ? 0 : 1)).map(p => p.text))].filter(n => !seen.has(n) && seen.add(n));
  return { typed, options: [
    ...names.map(n => ({ label: n, kind: "variable", insert: n, rank: 0 })),
    ...members(methods).map(o => ({ ...o, rank: 1 })),
    ...own.map(t => ({ label: t, kind: "type", insert: t, rank: 2 })),
    ...JAVA_SNIPPETS,
    ...[...JAVA_WORDS, ...JAVA_PRIMITIVES, "true", "false", "null"].filter(w => !/^(?:native|strictfp|transient)$/.test(w)).map(w => ({ label: w, kind: "control", insert: w, doc: JAVA_DOCS.get(w), rank: 10 })),
    ...JAVA_CLASSES.map(c => ({ label: c, kind: "type", insert: c, doc: JAVA_DOCS.get(c), rank: 8 }))
  ] };
}

// Qué datos espera el método en el que está el cursor: { name, parameters, active }
function javaSignature(code, pos) {
  if (javaQuiet(code, pos)) return null;
  const knows = javaKnower(code, pos), call = knows.outer(pos);
  if (!call || !call.name || /^(?:if|for|while|switch|catch|try|println|print)$/.test(call.name)) return null;
  let detail = "";
  if (call.created) { const type = knows.types.get(call.name); detail = type ? "(" + type.params + ")" : ""; }
  else if (call.dot !== undefined) {
    const chain = javaChain(code.slice(0, call.dot)), found = chain && knows.follow(chain, {}, 0, "class");
    detail = ((found && knows.membersOf(found.type, found.fixed) || []).find(m => m.label === call.name) || {}).detail || "";
  } else detail = "(" + ((javaMethods(knows.plain).find(m => m.label === call.name) || {}).params || "") + ")";
  const parameters = javaSplit(detail.slice(detail.indexOf("(") + 1, -1));
  const written = code.slice(call.at + 1, pos);
  return parameters.length ? { name: call.name, parameters, active: Math.max(0, javaSplit(written + " x").length - 1) } : null;
}
