## Ponerle nombre a unas órdenes
Una función agrupa varias órdenes bajo un mismo nombre, parecido a una mini‑herramienta que tú mismo construyes. Cuando la llamas, Bash ejecuta todo lo que está dentro, y los parámetros `$1`, `$2`… son los datos que le pasas en esa llamada, no los del script principal.

En el ejemplo se define `saludar() { echo "Hola, $1"; }`. Al ejecutar `saludar Ana` Bash sustituye `$1` por `Ana` y muestra `Hola, Ana`. La segunda llamada, `saludar "Leo Paz"`, pasa una cadena con espacio como único argumento, por eso el mensaje es `Hola, Leo Paz`.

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
Sin `local`, una variable creada o modificada dentro de la función sigue existiendo fuera de ella, lo que puede alterar el estado global del script sin que lo notes. `local` confina la variable al ámbito de la función, como si fuera una caja privada que desaparece al terminar.

En el código, `total=100` está en el ámbito global. La función `prolija()` declara `local total=5` y muestra `5`; después, `echo "$total"` sigue imprimiendo `100` porque la variable global no cambió. Luego `suelta()` asigna `total=1` sin `local`, y la variable global pasa a `1`, que se refleja en la última salida.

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
Una función devuelve lo que escribe en su salida estándar; ese texto puede capturarse con la sintaxis `$(…)`. Por eso, si la función imprime algo que no es el resultado deseado, conviene enviarlo a `stderr` con `>&2` para no mezclarlo con el valor retornado.

En el ejemplo, `mayor()` compara dos números y escribe el mayor con `echo`. La llamada `m=$(mayor 8 15)` captura ese texto (`15`) en la variable `m`. Finalmente `echo "El mayor es $m"` muestra `El mayor es 15`, demostrando que el valor retornado proviene de la salida de la función.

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
`return` no devuelve datos, sino un código de salida numérico: `0` indica éxito (sí) y cualquier otro número indica fallo (no). Este código permite usar la función dentro de una condición `if` o con operadores `&&` y `||`. Si no usas `return`, Bash toma el código de la última orden ejecutada dentro de la función.

En el fragmento, `es_csv()` evalúa si el argumento termina en `.csv`. Cuando se llama `es_csv datos/ventas.csv` dentro de un `if`, la condición es verdadera y se imprime `es un CSV`. La segunda llamada `es_csv notas.txt || echo "no es un CSV"` falla (código distinto de 0) y ejecuta el `echo` del lado derecho, mostrando `no es un CSV`.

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
