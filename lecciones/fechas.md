## Un instante en el tiempo
`Date` almacena un número de milisegundos que marca un punto único en el tiempo, como una foto instantánea de un reloj. Esa foto permite extraer año, mes, día y hora sin cálculos manuales.

El ejemplo crea `f` con `new Date(2027, 0, 15)`. Luego `getFullYear()` devuelve 2027, `getMonth()` devuelve 0 (enero) y `getDate()` devuelve 15. Así vemos cómo se descompone el instante.

Tip: los meses empiezan en 0, así que siempre suma 1 al mostrarlos; olvidar esto hace que parezca que el mes está atrasado.

```js
const f = new Date(2027, 0, 15);

console.log(f.getFullYear());
console.log(f.getMonth());
console.log(f.getDate());
```
> 2027
> 0
> 15

? ¿Qué fecha es `new Date(2027, 11, 1)`?
+ El 1 de diciembre de 2027
- El 1 de noviembre de 2027 | Sería así si los meses empezaran en 1. Empiezan en 0.
- El 11 de enero de 2027 | El orden es año, mes, día.
= El mes 11 es el duodécimo: diciembre.

## Sumar días
Sumar días es sencillo porque `Date` ajusta automáticamente el mes y el año cuando el número de día supera el límite del mes actual.

En el código `f = new Date(2027, 0, 30)` crea el 30 de enero. `f.setDate(f.getDate() + 3)` avanza tres días, pasando al 2 de febrero; luego `getMonth() + 1` muestra 2 y `getDate()` muestra 2.

Error frecuente: modificar la fecha original sin copiarla. Si necesitas conservar la fecha inicial, usa `new Date(f)` antes de llamar a `setDate`.

```js
const f = new Date(2027, 0, 30);
f.setDate(f.getDate() + 3);

console.log(f.getMonth() + 1);
console.log(f.getDate());
```
> 2
> 2

? ¿Qué imprime? El día 0 es el último del mes anterior.
```js
const f = new Date(2028, 2, 0);
console.log(f.getDate());
```
+ `29`
- `28` | 2028 es bisiesto: febrero tiene un día más.
- `31` | El mes 2 es marzo, así que el anterior es febrero.
= Es un truco conocido para saber cuántos días tiene un mes.

## Días entre dos fechas
Restar dos objetos `Date` devuelve la diferencia en milisegundos, lo que permite calcular cuántos días hay entre ellas.

Se define `DIA = 24*60*60*1000`. `Date.UTC(2027,0,1)` y `Date.UTC(2027,0,31)` crean instantes en UTC para el 1 y 31 de enero. La resta `(b-a)/DIA` produce 30, la cantidad exacta de días.

Consejo: siempre usa la versión UTC (`Date.UTC`) para evitar errores de horario de verano; en la zona local un día puede durar 23 o 25 horas y la división no sería exacta.

```js
const DIA = 24 * 60 * 60 * 1000;
const a = Date.UTC(2027, 0, 1);
const b = Date.UTC(2027, 0, 31);

console.log((b - a) / DIA);
```
> 30

? ¿Qué obtienes al restar dos objetos `Date`?
+ Un número de milisegundos
- Otro `Date` | Una diferencia no es un instante: es una duración.
- La cantidad de días | Es la duración en milisegundos. Los días los calculas tú.
= Al restar, cada fecha se convierte en su número de milisegundos.

## Mostrar y guardar
Para presentar una fecha al usuario se usa `toLocaleDateString`, que formatea según el idioma y la zona horaria elegidos, evitando construir la cadena a mano.

El ejemplo crea `f` con `new Date(Date.UTC(2027,4,9))`. `toLocaleDateString("es",{dateStyle:"long",timeZone:"UTC"})` muestra “9 de mayo de 2027”. `toISOString()` devuelve la representación ISO en UTC, útil para almacenar o enviar.

Tip: al guardar usa siempre `toISOString` porque su formato es constante y ordenable; al mostrar, especifica `timeZone` para que el resultado sea el mismo independientemente de la zona del usuario.

```js
const f = new Date(Date.UTC(2027, 4, 9));

console.log(f.toLocaleDateString("es", {
  dateStyle: "long",
  timeZone: "UTC"
}));
console.log(f.toISOString());
```
> 9 de mayo de 2027
> 2027-05-09T00:00:00.000Z

? Tienes una lista de fechas como `"2027-05-09"`. ¿Cómo las ordenas?
+ Con `sort()`, tal como están
- Hay que convertirlas en `Date` | Funciona, pero no hace falta: año, mes y día ya van de mayor a menor peso.
- No se puede, son textos | En este formato el orden del texto y el de las fechas coinciden.
= Por eso conviene ese formato, y no `"9/5/2027"`.

## Error típico: aparece el día anterior
Un error típico ocurre al crear una fecha con la cadena `"2027-05-09"`; JavaScript interpreta esa cadena como medianoche UTC, lo que en zonas occidentales puede mostrarse como el día anterior.

El código crea `f = new Date("2027-05-09")` y luego, mediante la función `ver`, muestra la fecha en UTC y en `America/Sao_Paulo`. En UTC aparece 9/5/2027, pero en Sao Paulo se ve 8/5/2027 porque allí aún no ha pasado la medianoche UTC.

Para evitarlo, especifica la zona al crear la fecha o usa el formato con hora (`"2027-05-09T00:00:00-03:00"`) o bien construye la fecha con los componentes numéricos (`new Date(2027,4,9)`).

```js
const f = new Date("2027-05-09");
const ver = zona => f.toLocaleDateString(
  "es", { timeZone: zona }
);

console.log(ver("UTC"));
console.log(ver("America/Sao_Paulo"));
```
> 9/5/2027
> 8/5/2027

? Tienes que guardar un cumpleaños. ¿Qué es más seguro?
+ El texto `"2027-05-09"`, sin hora
- Un `Date` a la medianoche | Al leerlo en otra zona horaria puede ser el día anterior.
- Los milisegundos desde 1970 | Es un instante exacto, y un cumpleaños es un día, no un instante.
= Si solo importa el día, no guardes una hora que después moleste.
