## Una vez por cada elemento
`for` toma los elementos uno por uno y los guarda en el nombre que elijas. Lo que va con sangría se repite; lo que no, se hace una vez al final.

```python
for mago in ["alicia", "david"]:
    print(f"{mago.title()}, ¡buen truco!")
    print("Espero el próximo.")
print("Gracias a todos.")
```
> Alicia, ¡buen truco!
> Espero el próximo.
> David, ¡buen truco!
> Espero el próximo.
> Gracias a todos.

? ¿Qué imprime?
```python
for n in [1, 2, 3]:
    doble = n * 2
print(doble)
```
+ `6`
- `2` | El `print` está fuera del bucle: se ejecuta al final.
- `2, 4, 6` | Eso pasaría si el `print` tuviera sangría.
= Al terminar, `doble` guarda lo de la última vuelta.

## Errores de sangría
La sangría es parte del programa. Si falta después de los dos puntos, Python avisa. Si olvidas la de una segunda línea no hay error, pero se ejecuta una sola vez: es un error de lógica.

```python
total = 0
for precio in [5, 8]:
    total += precio
    print("parcial", total)
print("final", total)
```
> parcial 5
> parcial 13
> final 13

? Olvidas los dos puntos en `for x in lista`. ¿Qué pasa?
+ Un error de sintaxis, antes de ejecutar nada
- El bucle da una sola vuelta | Ni siquiera llega a empezar.
- Python los agrega | No corrige: avisa.
= Un `SyntaxError` se encuentra antes de ejecutar. Por eso no se imprime nada.

## Series de números
`range(desde, hasta)` da números seguidos y no incluye el último. Un tercer dato es el paso. `list()` los convierte en lista.

```python
for n in range(1, 4):
    print(n)
print(list(range(2, 11, 2)))
print(list(range(3)))
```
> 1
> 2
> 3
> [2, 4, 6, 8, 10]
> [0, 1, 2]

? ¿Cuántas vueltas da `for i in range(5)`?
+ 5: del 0 al 4
- 5: del 1 al 5 | Si no dices dónde empezar, empieza en 0.
- 4 | Del 0 al 4 hay cinco números.
= `range(n)` siempre da `n` vueltas.

## Juntar resultados
El patrón más común: una lista vacía antes del bucle y un `append` en cada vuelta. Para números, `min()`, `max()` y `sum()` ya hacen la cuenta.

```python
cuadrados = []
for n in range(1, 6):
    cuadrados.append(n ** 2)

print(cuadrados)
print(min(cuadrados), max(cuadrados))
print(sum(cuadrados))
```
> [1, 4, 9, 16, 25]
> 1 25
> 55

? Creas la lista vacía dentro del bucle. ¿Qué queda al final?
+ Solo el resultado de la última vuelta
- Todos los resultados | En cada vuelta empieza de nuevo, vacía.
- Nada | La última vuelta sí agrega el suyo.
= Lo que se acumula se crea antes del bucle.

## Con posición, y de a dos
`enumerate()` da la posición y el elemento. `zip()` recorre dos listas a la vez y se detiene en la más corta.

```python
dias = ["lun", "mar"]
horas = [8, 6]
for i, dia in enumerate(dias, start=1):
    print(i, dia)
for dia, h in zip(dias, horas):
    print(f"{dia}: {h} h")
```
> 1 lun
> 2 mar
> lun: 8 h
> mar: 6 h

? ¿Qué escribes en lugar de `for i in range(len(dias))` si necesitas el día?
+ `for i, dia in enumerate(dias)`
- `for i in dias` | Ahí `i` sería el día, no la posición.
- `for dias in i` | Está al revés.
= Te ahorra escribir `dias[i]` en cada línea.
