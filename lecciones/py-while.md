## Mientras se cumpla
El bucle `while` funciona como una puerta que se abre mientras la condición sea verdadera; si nunca cambia, la puerta nunca se cierra y el programa se queda atrapado. En el ejemplo, `n = 1` inicia la cuenta y `while n <= 3` mantiene el bucle mientras `n` sea 3 o menos.

El código muestra `print(n)` y luego `n += 1`, que incrementa la variable para que la condición eventualmente sea falsa. Cuando `n` pasa a 4, el bucle termina y se ejecuta `print("listo")`.

Tip: nunca olvides modificar alguna variable dentro del `while`; de lo contrario crearás un bucle infinito que bloquea el programa.

```python
n = 1
while n <= 3:
    print(n)
    n += 1
print("listo")
```
> 1
> 2
> 3
> listo

? Olvidas `n += 1`. ¿Qué pasa?
+ Un bucle infinito
- Da una sola vuelta | La condición sigue siendo verdadera.
- Un error de sintaxis | El programa es válido: el problema es la lógica.
= En una terminal se corta con Ctrl + C. Aquí lo detiene la app.

## Salir cuando la persona quiera
Una *bandera* es una variable booleana que indica si el bucle debe seguir. Aquí `activo = True` abre la puerta y `while activo` la mantiene mientras la bandera sea verdadera.

Dentro del bucle se pide texto con `input`. Si el usuario escribe `salir`, la bandera se pone a `False` y el bucle se cierra; si no, se muestra el texto en mayúsculas con `print(texto.upper())`.

Error común: comparar la entrada sin considerar mayúsculas/minúsculas; usar `texto.lower() == "salir"` evita que `Salir` no sea reconocido.

```python
activo = True
while activo:
    texto = input("Repite: ")
    if texto == "salir":
        activo = False
    else:
        print(texto.upper())
```
< hola
< salir
> Repite: hola
> HOLA
> Repite: salir

? ¿Cuándo conviene una bandera y no una condición directa?
+ Cuando hay varios motivos para terminar
- Siempre: es más rápida | No cambia la velocidad.
- Cuando el bucle es corto | Ahí suele sobrar.
= En un juego: sin vidas, sin tiempo o cerrar la ventana, todos apagan la misma bandera.

## break y continue
`break` corta el bucle en el momento en que se ejecuta, mientras que `continue` salta el resto de la iteración y vuelve al inicio para la siguiente. En el ejemplo, `while True` crea un bucle infinito que solo se detendrá con `break`.

Se incrementa `n` y, si `n` es par (`n % 2 == 0`), `continue` omite el `print` y pasa a la siguiente vuelta; si `n` supera 7, `break` finaliza el bucle. Así se imprimen solo los impares menores que 8: 1,3,5,7.

Cuidado: colocar `break` antes de `continue` o viceversa puede impedir que la lógica se ejecute como esperas; verifica el orden de los condicionales.

```python
n = 0
while True:
    n += 1
    if n % 2 == 0:
        continue
    if n > 7:
        break
    print(n)
```
> 1
> 3
> 5
> 7

? ¿Qué imprime?
```python
for n in range(5):
    if n == 3:
        break
print(n)
```
+ `3`
- `4` | El `break` cortó antes.
- `2` | El 3 ya se había asignado cuando se comprobó.
= `n` conserva el valor que tenía al salir.

## Mover elementos de una lista a otra
Recorrer una lista con `for` mientras la modificas provoca que se salten elementos porque el índice interno avanza. Con `while` y `pop()` puedes extraer y vaciar la lista sin perder datos.

`sin_revisar` contiene tres nombres. Mientras la lista no esté vacía, `actual = sin_revisar.pop()` saca el último elemento, lo muestra y lo agrega a `revisados`. Al final, `revisados` tiene los nombres en el orden en que salieron, al revés que en la lista original.

No uses `for elemento in lista:` y dentro `lista.remove(elemento)`; eso altera la secuencia y puede omitir elementos. Usa siempre `while lista:` con `pop()` para vaciarla de forma segura.

```python
sin_revisar = ["ana", "leo", "eva"]
revisados = []
while sin_revisar:
    actual = sin_revisar.pop()
    print(f"Reviso a {actual}")
    revisados.append(actual)
print(revisados)
```
> Reviso a eva
> Reviso a leo
> Reviso a ana
> ['eva', 'leo', 'ana']

? ¿Por qué quedan en orden inverso?
+ `pop()` saca desde el final
- `append` agrega al principio | Agrega al final.
- `while` recorre al revés | `while` no recorre: repite.
= Con `pop(0)` saldrían en el orden original.

## Borrar todos los que sean iguales
`remove()` elimina solo la primera aparición del valor especificado. Por eso, para borrar todas las coincidencias, hay que repetir la operación mientras el elemento siga presente.

El bucle `while "gato" in mascotas` verifica la existencia de "gato" en la lista; si está, `mascotas.remove("gato")` lo elimina. El proceso se repite hasta que ya no quedan gatos, dejando `['perro', 'pez']`.

Evita usar `for` sobre la lista al mismo tiempo que llamas a `remove`, ya que el recorrido se desincroniza y algunos elementos pueden quedar sin eliminar.

```python
mascotas = ["gato", "perro", "gato", "pez"]
while "gato" in mascotas:
    mascotas.remove("gato")
print(mascotas)
```
> ['perro', 'pez']

? ¿Qué otra forma da lo mismo?
+ `[m for m in mascotas if m != "gato"]`
- `del mascotas["gato"]` | `del` en una lista necesita una posición.
- `mascotas.pop("gato")` | `pop` también pide una posición.
= Crea una lista nueva sin los gatos, y además es más rápida.

## Llenar un diccionario con respuestas
Un diccionario permite asociar claves a valores. Con un `while` y dos `input()` puedes ir pidiendo datos hasta que el usuario decida detenerse, creando una pequeña encuesta.

`respuestas = {}` inicia el diccionario vacío. Cada iteración pide `nombre` y la montaña favorita, los guarda con `respuestas[nombre] = ...`. La variable `seguir` controla si se repite: `seguir = input(...) == "sí"`. Al final, un `for` recorre los pares y los muestra.

Asegúrate de que la condición de salida sea consistente; solo «sí», con tilde y en minúsculas, continúa. Si alguien escribe «Sí» o «si», la encuesta termina. Para aceptar más formas: `input(...).lower() in ("sí", "si")`.

```python
respuestas = {}
seguir = True
while seguir:
    nombre = input("¿Nombre? ")
    respuestas[nombre] = input("¿Qué montaña? ")
    seguir = input("¿Otra persona? ") == "sí"
for nombre, lugar in respuestas.items():
    print(f"{nombre} subiría el {lugar}.")
```
< Ana
< Fitz Roy
< sí
< Leo
< Pico Neblina
< no
> ¿Nombre? Ana
> ¿Qué montaña? Fitz Roy
> ¿Otra persona? sí
> ¿Nombre? Leo
> ¿Qué montaña? Pico Neblina
> ¿Otra persona? no
> Ana subiría el Fitz Roy.
> Leo subiría el Pico Neblina.

? Dos personas se llaman Ana. ¿Qué pasa?
+ La segunda reemplaza a la primera
- Se guardan las dos | Las claves no se repiten.
- Da un error | Cambiar un valor es válido.
= Si puede repetirse, usa una lista de respuestas.
