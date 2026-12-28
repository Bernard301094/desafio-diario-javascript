## Un instante en el tiempo
`Date` guarda un instante: los milisegundos desde el 1 de enero de 1970. De ahí saca el año, el mes, el día y la hora.

Cuidado con una rareza: los meses empiezan en 0 y los días, en 1.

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
No hace falta saber cuántos días tiene cada mes. Si te pasas, `Date` avanza al siguiente, y también cambia de año.

`setDate` modifica la fecha que tienes. Si necesitas la original, crea una copia: `new Date(f)`.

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
Al restar dos fechas obtienes milisegundos. Divide por los que tiene un día.

Haz la cuenta en UTC, la hora de referencia mundial. En la hora local, un día de cambio de horario dura 23 o 25 horas y la división no da exacta.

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
Para mostrar una fecha, `toLocaleDateString` la escribe en el idioma que elijas. No armes el texto a mano.

Para guardarla o enviarla, `toISOString`: siempre el mismo formato, en UTC, y ordenado como texto queda en orden de fecha.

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
`new Date("2027-05-09")` es la medianoche en UTC. En América todavía es el día 8, y eso es lo que se ve.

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
