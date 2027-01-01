## Mientras se cumpla
`for` repite una vez por elemento. `while` repite mientras la condición sea verdadera. Algo tiene que cambiar en cada vuelta, o no termina nunca.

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
Un programa puede seguir hasta que alguien escriba una palabra, como «salir». Una variable que dice si hay que seguir se llama *bandera*.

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
`break` sale del bucle en el acto. `continue` salta al principio de la siguiente vuelta. Los dos sirven en `for` y en `while`.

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
No modifiques una lista mientras la recorres con `for`: se salta elementos. Con `while` y `pop()` la vacías sin problemas.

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
`remove()` borra solo el primero. Repítelo mientras el valor siga en la lista.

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
Un `while`, dos `input()` y un diccionario: con eso ya tienes una encuesta.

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
