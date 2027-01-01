## Pares, uno por uno
`items()` devuelve tanto la clave como el valor en cada iteración, como si abrieras una caja que contiene dos cosas. Así puedes trabajar con ambos simultáneamente sin buscar por separado.

En el ejemplo se define `capitales` con dos pares clave‑valor. El bucle `for pais, capital in capitales.items():` asigna a `pais` la clave y a `capital` el valor, y luego se imprime `f"{pais}: {capital}"`. El resultado muestra cada país seguido de su capital.

Recuerda siempre usar nombres descriptivos para las variables del bucle; evitar nombres genéricos como `k` o `v` cuando el contexto lo permite hace el código más legible.

```python
capitales = {"Perú": "Lima", "Chile": "Santiago"}
for pais, capital in capitales.items():
    print(f"{pais}: {capital}")
```
> Perú: Lima
> Chile: Santiago

? ¿Qué recorre `for x in capitales:`?
+ Las claves
- Los valores | Para eso está `values()`.
- Los pares | Para eso está `items()`.
= Es lo mismo que `for x in capitales.keys():`.

## Solo las claves, en orden
`keys()` entrega solo las claves del diccionario; combinarlas con `sorted()` las ordena alfabéticamente, como organizar libros por título antes de leerlos.

En el código `votos` contiene tres pares. El bucle `for nombre in sorted(votos.keys()):` recorre las claves ordenadas y las imprime con `title()`. Después, `if "eva" not in votos:` verifica la ausencia de la clave y muestra `Falta Eva`.

Un error frecuente es olvidar que `sorted()` devuelve una lista nueva; no modifica el diccionario original. Usa siempre la lista devuelta para la iteración ordenada.

```python
votos = {"sol": "b", "ana": "a", "leo": "b"}
for nombre in sorted(votos.keys()):
    print(nombre.title())
if "eva" not in votos:
    print("Falta Eva")
```
> Ana
> Leo
> Sol
> Falta Eva

? ¿En qué orden recorre un diccionario si no usas `sorted()`?
+ En el que se agregaron las claves
- Alfabético | Solo si tú lo ordenas.
- Al azar | Era así en versiones muy viejas.
= Desde Python 3.7, el orden de llegada está garantizado.

## Los valores, sin repetir
`values()` devuelve solo los valores, pero pueden repetirse. Un `set` elimina duplicados porque solo guarda cada elemento una vez, como una caja sin copias.

El ejemplo imprime primero `list(votos.values())`, que muestra `['b', 'a', 'b']`. Luego `sorted(set(votos.values()))` convierte los valores a un set (`{'a','b'}`) y los ordena, resultando `['a', 'b']`. Finalmente, `letras = {"a", "b", "a"}` crea un set con `a` y `b`; `letras.add("z")` añade `z` y `len(letras)` da `3`.

Al crear un set con llaves, no uses los dos puntos `:`; eso define un diccionario. También, `add()` es el método correcto para insertar un nuevo elemento, no `append()`.

```python
votos = {"sol": "b", "ana": "a", "leo": "b"}
print(list(votos.values()))
print(sorted(set(votos.values())))
letras = {"a", "b", "a"}
letras.add("z")
print(len(letras))
```
> ['b', 'a', 'b']
> ['a', 'b']
> 3

? ¿Qué es `{}`?
+ Un diccionario vacío
- Un set vacío | Ese se escribe `set()`.
- Una lista vacía | Esa es `[]`.
= Un set no tiene orden: por eso aquí se usa `sorted()`.

## Crear uno en una línea
Los diccionarios pueden construirse en una sola línea usando una comprensión: `{clave: valor for ...}`. Es útil para filtrar o transformar datos rápidamente.

En el fragmento `precios` se filtran los ítems cuyo valor supera 2 con `{k: v for k, v in precios.items() if v > 2}` y se imprime `{'té': 3, 'café': 5}`. Luego, `{p: len(p) for p in ["sol", "luna"]}` crea un diccionario que asocia cada palabra con su longitud, mostrando `{'sol': 3, 'luna': 4}`.

Un error típico es olvidar los dos puntos `:` entre clave y valor dentro de la comprensión; sin él Python lanzará un error de sintaxis. Asegúrate siempre de incluir `:` y de usar `for` antes de cualquier condición `if`.

```python
precios = {"té": 3, "café": 5, "pan": 1}
caros = {k: v for k, v in precios.items() if v > 2}
print(caros)
largos = {p: len(p) for p in ["sol", "luna"]}
print(largos)
```
> {'té': 3, 'café': 5}
> {'sol': 3, 'luna': 4}

? ¿Qué imprime?
```python
d = {"a": 1, "b": 2}
print({v: k for k, v in d.items()})
```
+ `{1: 'a', 2: 'b'}`
- `{'a': 1, 'b': 2}` | Antes de los dos puntos va `v`: se dieron vuelta.
- `[1, 2]` | Las llaves con dos puntos crean un diccionario.
= Si dos claves tenían el mismo valor, al darlo vuelta queda solo la última.
