## Ponerle nombre a unas órdenes
Una función agrupa órdenes. Se define con `nombre() { ... }` y se usa como un comando, sin paréntesis. Dentro, `$1` y `$2` son **sus** datos, no los del guion.

```bash proyecto
saludar() {
  echo "Hola, $1"
}
saludar Ana
saludar "Leo Paz"
```
> Hola, Ana
> Hola, Leo Paz

? ¿Cómo llamas a la función `limpiar` con `tmp` como dato?
+ `limpiar tmp`
- `limpiar(tmp)` | Los paréntesis son solo para definirla.
- `limpiar $tmp` | Eso pasa el valor de una variable llamada `tmp`.
= Una función se usa igual que `ls` o `cp`.

## Variables de la función
Sin `local`, una variable cambia también fuera de la función. Con `local` vive solo dentro. Ponlo siempre: evita errores difíciles de encontrar.

```bash proyecto
total=100
suelta() { total=1; }
prolija() { local total=5; echo "$total"; }
prolija
echo "$total"
suelta
echo "$total"
```
> 5
> 100
> 1

?? ¿Por qué `total` termina valiendo 1?
+ Porque `suelta` la cambió: no usa `local`
- Porque `prolija` la cambió | La suya es `local`: la de fuera quedó en 100.
- Porque una función la borra al terminar | No la borra: le dio otro valor.
= Una función prolija no toca nada que no sea suyo.

## Devolver un resultado
Una función devuelve lo que escribe: se guarda con `$(...)`, como el resultado de cualquier orden. Por eso, los mensajes que no son el resultado van a `>&2`.

```bash proyecto
mayor() {
  if (($1 > $2)); then
    echo "$1"
  else
    echo "$2"
  fi
}
m=$(mayor 8 15)
echo "El mayor es $m"
```
> El mayor es 15

? ¿Qué guarda `x=$(f)`?
+ Lo que `f` escribe
- El número que `f` pasa a `return` | Ese queda en `$?`.
- La última variable de `f` | Las variables no salen por ahí.
= `echo` es el resultado; `return`, si salió bien.

## Responder sí o no
`return` da un código de salida: 0 es sí y otro número, no. Así la función se usa en un `if`. Si no pones `return`, queda el código de la última orden.

```bash proyecto
es_csv() { [[ "$1" == *.csv ]]; }
if es_csv datos/ventas.csv; then
  echo "es un CSV"
fi
es_csv notas.txt || echo "no es un CSV"
```
> es un CSV
> no es un CSV

?? ¿Por qué `es_csv` no necesita `return`?
+ Porque devuelve el código de `[[ ]]`, su última orden
- Porque siempre devuelve 0 | Con `notas.txt` devolvió 1.
- Porque escribe el resultado | No escribe nada: solo sale bien o mal.
= Una pregunta de una línea se lee casi como una frase.
