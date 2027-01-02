## Cuentas con enteros
En Bash, la aritmética se realiza dentro de `$(())`. Cuando ves algo como `((cajas * 12))`, la expresión se evalúa y devuelve un número entero. Es útil para contar objetos, calcular precios o dividir cantidades.

En el ejemplo, `cajas=7` y luego `echo $((cajas * 12))` muestra 84, porque 7 por 12 es 84. La línea `echo $((7 / 2)) $((7 % 2))` imprime 3 y 1, porque 7 dividido por 2 da 3 con resto 1. Finalmente, `echo $((2 ** 10))` muestra 1024, la potencia de 2 elevado a 10.

El truco es que dentro de `$(())` no se usa `$` antes de las variables; se escribe simplemente el nombre. Si lo incluyes, Bash intentará expandirlo antes de la evaluación y el resultado será inesperado.

```bash proyecto
cajas=7
echo $((cajas * 12))
echo $((7 / 2)) $((7 % 2))
echo $((2 ** 10))
```
> 84
> 3 1
> 1024

? ¿Qué imprime?
```bash proyecto
echo $((17 / 5)) $((17 % 5))
```
+ `3 2`
- `3.4 2` | En Bash no hay decimales: la parte que sobra se pierde.
- `3 0.4` | `%` da el resto de la división, un entero.
= 17 son 3 veces 5, y sobran 2.

## Cambiar una cuenta
Cuando quieres modificar una variable sin imprimir nada, usas `((n++))` o `((n += 5))`. Estas expresiones aumentan el valor de `n` y no generan salida.

En el código, `n=10` y luego `((n++))` cambia `n` a 11, y `((n += 5))` lo lleva a 16. El `echo "$n"` muestra 16. Luego `total=$((n - 6))` calcula 10 y se imprime.

Un error común es usar `n++` sin los dobles paréntesis; en ese caso Bash trataría de ejecutar un comando llamado `n++` y fallaría.

```bash proyecto
n=10
((n++))
((n += 5))
echo "$n"
total=$((n - 6))
echo "$total"
```
> 16
> 10

? ¿Qué guarda `x=3+4`, sin paréntesis?
+ El texto `3+4`
- El número 7 | Para calcular hace falta `$((3 + 4))`.
- Nada: es un error | Es válido: guarda ese texto.
= En Bash todo es texto, salvo dentro de `(( ))`.

## Minutos en horas
Para convertir minutos en horas y minutos, se usan división y resto juntos. `h=$((minutos / 60))` da cuántas horas completas hay, y `m=$((minutos % 60))` el resto de minutos.

Con `minutos=135`, `h` se convierte en 2 y `m` en 15, por eso `echo "$h h $m min"` muestra `2 h 15 min`. El `printf '%02d:%02d\n' "$h" "$m"` formatea la salida como `02:15`, añadiendo ceros a la izquierda.

El formato `%02d` garantiza que siempre haya dos dígitos, útil para horarios y listas.

```bash proyecto
minutos=135
h=$((minutos / 60))
m=$((minutos % 60))
echo "$h h $m min"
printf '%02d:%02d\n' "$h" "$m"
```
> 2 h 15 min
> 02:15

? ¿Qué imprime?
```bash proyecto
printf '%02d\n' 7
```
+ `07`
- `7` | `%02d` completa con ceros hasta dos cifras.
- `007` | Son dos cifras en total, no dos ceros.
= El 0 es con qué completar y el 2, hasta cuántas cifras.

## Cuando hacen falta decimales
Bash no maneja decimales directamente, por eso se recurre a `awk`. Se pasa la variable con `-v p="$precio"` y dentro de `awk` se multiplica y se formatea con `printf "%.2f"`.

En el ejemplo, `precio=12.5` y `total=$(awk -v p="$precio" 'BEGIN {printf "%.2f", p * 3}')` calcula 37.50. El `echo "Total: $total"` muestra `Total: 37.50`.

Un error frecuente es olvidar el `$(...)` al capturar la salida de `awk`; sin él, la variable quedaría vacía y el resultado no se imprimiría.

```bash proyecto
precio=12.5
total=$(awk -v p="$precio" \
  'BEGIN {printf "%.2f", p * 3}')
echo "Total: $total"
```
> Total: 37.50

? ¿Por qué no sirve `echo $((12.5 * 3))`?
+ Porque `$(( ))` solo acepta enteros
- Porque faltan comillas | Con comillas pasa lo mismo.
- Porque el `*` busca archivos | Dentro de `$(( ))` el `*` multiplica.
= Bash se detiene en el punto: no lo entiende como parte de un número.
