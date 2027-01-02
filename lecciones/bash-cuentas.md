## Cuentas con enteros
`$(( ))` calcula: `+`, `-`, `*`, `/`, `%` (el resto) y `**` (potencia). Dentro, las variables van sin `$`. Solo hay enteros: 7 / 2 da 3.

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
`((n++))` suma 1, `((n += 5))` suma 5. Con los dobles paréntesis, sin `$` delante, se cambia la variable y no se escribe nada.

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
La división y el resto juntos separan una cantidad en partes: horas y minutos, cajas y sueltos. `printf '%02d'` completa con un cero hasta dos cifras.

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
Bash no los tiene, así que se le pide a `awk`. `-v` le pasa una variable. El resultado se guarda con `$(...)`, como el de cualquier orden.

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
