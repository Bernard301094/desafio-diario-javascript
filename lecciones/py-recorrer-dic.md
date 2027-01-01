## Pares, uno por uno
`items()` da la clave y el valor en cada vuelta. Ponles nombres que digan qué son.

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
`keys()` da las claves. Con `sorted()` salen ordenadas. También sirven para preguntar si alguien está.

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
`values()` da los valores, con repetidos. Un `set` guarda cada cosa una sola vez. También se escribe entre llaves, pero sin los dos puntos. `add()` le agrega uno.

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
Como con las listas, un diccionario se puede armar en una línea: `{clave: valor for ...}`. Sirve para dar vuelta otro o para quedarse con una parte.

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
