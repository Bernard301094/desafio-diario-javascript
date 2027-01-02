## Sacar un dato
En la vida diaria, cuando quieres leer solo una etiqueta de un documento, `jq` actúa como un lector especializado: el punto `.` representa todo el objeto y `.nombre` accede a la propiedad `nombre`. El modificador `-r` elimina las comillas que normalmente rodean los textos, devolviéndolos tal cual. Al ejecutar `jq '.' ana.json`, la salida se muestra con formato legible, lo que facilita la inspección manual.

El ejemplo crea un archivo `ana.json` con dos propiedades. `jq '.nombre' ana.json` devuelve el valor entre comillas, mientras que `jq -r '.nombre' ana.json` lo devuelve sin comillas. Finalmente, `jq '.' ana.json` imprime el objeto completo con indentación, mostrando cómo `jq` puede formatear el JSON para que sea más comprensible.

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
El operador `[]` abre una lista y devuelve cada elemento por separado. Cuando se combina con `|`, puedes encadenar más operaciones sobre cada elemento. Por ejemplo, `jq '.[] | .total' pedidos.json` extrae el campo `total` de cada objeto en la lista. El filtro `. [0]` selecciona el primer elemento, y `length` devuelve el número de elementos en la lista.

El script crea un archivo `pedidos.json` con tres objetos. `jq 'length' pedidos.json` devuelve `3`. Luego, `jq '.[] | .total' pedidos.json` imprime los valores `30`, `12` y `45` en líneas separadas. Finalmente, `jq -c '.[0]' pedidos.json` devuelve el primer objeto en formato compacto, sin saltos de línea, lo que es útil para procesar en scripts.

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
El filtro `select` permite pasar solo los elementos que cumplen una condición, como `.v > 4`. `map` aplica una transformación a cada elemento de una lista y devuelve una nueva lista; al combinarlo con `add`, se suman todos los valores. Si la lista resultante está vacía, `add` devuelve `null`, por eso se usa `// 0` para reemplazarlo por cero. El formato `\(.n): \(.v)` inserta valores dentro de una cadena.

El ejemplo crea `v.json` con dos objetos. `jq -r '.[] | select(.v > 4) | .n' v.json` devuelve `pan`, porque solo ese objeto tiene `v` mayor que 4. `jq 'map(.v) | add' v.json` suma 3 y 5, dando `8`. `jq 'map(select(.v > 9).v) | add // 0' v.json` devuelve `0` porque no hay valores mayores que 9. Finalmente, `jq -r '.[] | "\(.n): \(.v)"' v.json` imprime cada objeto en una línea con su nombre y valor.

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
