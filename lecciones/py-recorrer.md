## Una vez por cada elemento
El bucle `for` funciona como una cinta transportadora que entrega cada elemento a la vez al trabajador, que lo llama con el nombre que elijas. Todo lo que está indentado bajo el `for` se repite para cada elemento; lo que está fuera se ejecuta solo una vez al final, como cerrar el espectáculo.

En el ejemplo `for mago in ["alicia", "david"]:` el nombre `mago` recibe primero "alicia" y luego "david". Dentro del bloque se imprimen dos líneas, por lo que aparecen dos veces, y después, fuera del bucle, se imprime "Gracias a todos." una sola vez.

Consejo: no mezcles código dentro y fuera del bloque sin notar la sangría; si una línea que debería estar dentro del `for` queda sin sangría, se ejecutará solo una vez y el resultado será inesperado.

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
La sangría es la forma en que Python reconoce qué instrucciones pertenecen al bucle. Si omites la sangría justo después de los dos puntos, el intérprete lanza un error de sintaxis. Si una línea dentro del bucle no lleva sangría, Python la trata como fuera del bucle, lo que puede producir resultados lógicos incorrectos.

En el código `for precio in [5, 8]:` la variable `total` se incrementa y se muestra en cada iteración porque ambas líneas están sangradas. Después del bucle, `print("final", total)` está sin sangría y se ejecuta una sola vez, mostrando el total acumulado.

Error típico: olvidar sangrar la segunda línea dentro del bucle; Python no marcará error, pero esa línea se ejecutará solo al final, alterando la lógica del programa.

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
`range(desde, hasta)` genera una secuencia de enteros empezando en `desde` y terminando antes de `hasta`. Es como contar con los dedos sin incluir el último número. El tercer argumento indica el salto entre valores. `list()` convierte esa secuencia en una lista visible.

En el ejemplo `for n in range(1, 4):` se imprimen 1, 2 y 3 porque 4 no se incluye. Luego `list(range(2, 11, 2))` produce los pares entre 2 y 10, y `list(range(3))` genera 0, 1 y 2, demostrando el valor por defecto de inicio en 0.

Truco: si necesitas que el último número aparezca, pon `hasta+1`. También recuerda que `range` no crea una lista completa en memoria, lo que lo hace eficiente para bucles grandes.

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
Para acumular resultados se suele crear una lista vacía antes del bucle y usar `append` en cada iteración, como una caja donde vas depositando cada nuevo elemento. Para números, funciones como `min`, `max` y `sum` ya calculan los valores agregados.

En el código `cuadrados = []` se inicializa la lista. Cada vuelta del `for n in range(1, 6):` agrega `n ** 2` a la lista. Al final, `print(cuadrados)` muestra `[1, 4, 9, 16, 25]`, y `min`, `max` y `sum` devuelven 1, 25 y 55 respectivamente.

Consejo: no olvidar inicializar la lista fuera del bucle; si la creas dentro, se reiniciará en cada iteración y nunca acumularás los valores.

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
`enumerate()` es como una etiqueta numerada que se pega a cada elemento de una secuencia, devolviendo tanto el índice como el valor. `zip()` junta dos (o más) secuencias y avanza en paralelo, deteniéndose cuando la más corta se agota.

En el ejemplo, `enumerate(dias, start=1)` produce pares (1, "lun") y (2, "mar"), que se imprimen. Luego `zip(dias, horas)` combina "lun" con 8 y "mar" con 6, generando las líneas "lun: 8 h" y "mar: 6 h".

Error frecuente: asumir que `zip` recorre todas las listas aunque tengan longitudes distintas; se detendrá en la más corta, dejando datos de la lista más larga sin procesar.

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
