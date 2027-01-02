## Sacar un dato
Muchos programas responden en JSON. `jq` lo lee: `.nombre` es una propiedad y `.` es todo, con buen formato. Con `-r`, los textos salen sin comillas.

```bash proyecto
echo '{"nombre":"Ana","edad":23}' > ana.json
jq '.nombre' ana.json
jq -r '.nombre' ana.json
jq '.' ana.json
```
> "Ana"
> Ana
> {
>   "nombre": "Ana",
>   "edad": 23
> }

? ¿Para qué sirve `-r`?
+ Para que un texto salga sin comillas
- Para recorrer carpetas | Eso es en `grep`: cada comando tiene sus letras.
- Para dar la vuelta a la lista | Eso es `reverse`, dentro del filtro.
= Así puedes guardarlo en una variable o pasarlo a otro comando.

## Recorrer una lista
`.[]` abre una lista y da cada elemento. Con `|`, dentro de las comillas, sigues con lo que salió. `.[0]` es el primero y `length`, cuántos hay.

```bash proyecto
cat > pedidos.json <<'FIN'
[{"id":1,"total":30,"pago":true},
 {"id":2,"total":12,"pago":false},
 {"id":3,"total":45,"pago":true}]
FIN
jq 'length' pedidos.json
jq '.[] | .total' pedidos.json
jq -c '.[0]' pedidos.json
```
> 3
> 30
> 12
> 45
> {"id":1,"total":30,"pago":true}

?? ¿Qué da `jq '.[1].id' pedidos.json`?
+ `2`
- `1` | Las posiciones empiezan en 0: `.[1]` es el segundo.
- Un error: falta `.[]` | Con un número se elige uno, sin abrir toda la lista.
= `.[1]` es el segundo pedido y `.id`, su número.

## Filtrar y sumar
`select` deja pasar los que cumplen. `map` aplica algo a cada uno y devuelve una lista, y `add` la suma. De una lista vacía da `null`: con `// 0` eliges qué poner en ese caso. Un texto con `\(...)` mezcla valores.

```bash proyecto
echo '[{"n":"té","v":3},{"n":"pan","v":5}]' \
  > v.json
jq -r '.[] | select(.v > 4) | .n' v.json
jq 'map(.v) | add' v.json
jq 'map(select(.v > 9).v) | add // 0' v.json
jq -r '.[] | "\(.n): \(.v)"' v.json
```
> pan
> 8
> 0
> té: 3
> pan: 5

? ¿Qué imprime?
```bash proyecto
echo '[1,5,9]' | jq 'map(select(. > 3)) | length'
```
+ `2`
- `3` | `select` deja fuera el 1.
- `14` | `length` cuenta; para sumar está `add`.
= Quedan 5 y 9: son dos.
