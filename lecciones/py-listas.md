## Varios valores en orden
Una lista va entre corchetes y guarda valores en orden. La primera posición es la 0, y `-1` es la última, sin importar cuántos haya.

```python
frutas = ["pera", "uva", "kiwi"]
print(frutas)
print(frutas[0].title())
print(frutas[-1])
```
> ['pera', 'uva', 'kiwi']
> Pera
> kiwi

? ¿Cómo pides el segundo elemento?
+ `frutas[1]`
- `frutas[2]` | Ese es el tercero: se cuenta desde 0.
- `frutas(1)` | Los paréntesis son para llamar funciones.
= La posición dice cuántos elementos hay antes.

## Cambiar y agregar
Con `lista[i] = valor` cambias un elemento. `append()` agrega al final e `insert(i, valor)`, en la posición que digas, y corre los demás.

```python
motos = ["honda", "yamaha"]
motos[0] = "ducati"
motos.append("suzuki")
motos.insert(0, "vespa")
print(motos)
```
> ['vespa', 'ducati', 'yamaha', 'suzuki']

? ¿Qué imprime?
```python
n = [1, 2]
n.append([3, 4])
print(len(n))
```
+ `3`
- `4` | `append` agrega una sola cosa: aquí, una lista entera.
- `2` | Sí se agregó algo.
= Para sumar los elementos uno por uno está `extend`.

## Quitar elementos
`del lista[i]` borra por posición. `pop()` saca el último y te lo da, o el de la posición que digas. `remove(valor)` borra por valor, solo la primera vez que aparece.

```python
tareas = ["lavar", "leer", "pagar", "leer"]
ultima = tareas.pop()
print(ultima)
tareas.remove("leer")
print(tareas)
del tareas[0]
print(tareas)
```
> leer
> ['lavar', 'pagar']
> ['pagar']

? Quieres sacar un elemento y usarlo después. ¿Qué usas?
+ `pop()`
- `del` | Lo borra, pero no te lo da.
- `remove()` | También lo borra sin devolverlo.
= Regla práctica: si lo vas a usar, `pop`; si no, `del`.

## Ordenar
`sort()` cambia la lista para siempre. `sorted()` te da una copia ordenada y deja la original. Con `reverse=True` van de mayor a menor. `reverse()` no ordena: da vuelta lo que hay.

```python
autos = ["bmw", "audi", "toyota"]
print(sorted(autos))
print(autos)
autos.sort(reverse=True)
print(autos)
autos.reverse()
print(autos)
```
> ['audi', 'bmw', 'toyota']
> ['bmw', 'audi', 'toyota']
> ['toyota', 'bmw', 'audi']
> ['audi', 'bmw', 'toyota']

? ¿Qué imprime?
```python
n = [3, 1, 2]
n = n.sort()
print(n)
```
+ `None`
- `[1, 2, 3]` | `sort()` ordena la lista, pero no devuelve nada, y eso fue lo que guardaste.
- `[3, 1, 2]` | La lista se ordenó, pero `n` ya no la tiene.
= Escribe solo `n.sort()`, o `n = sorted(n)`.

## El largo y el error de posición
`len()` cuenta los elementos. Como se empieza en 0, el último está en `len(lista) - 1`. Pedir una posición que no existe da `IndexError`.

```python
notas = [8, 9, 7]
print(len(notas))
print(notas[len(notas) - 1])
try:
    print(notas[3])
except IndexError as error:
    print(error)
```
> 3
> 7
> list index out of range

? ¿Qué pasa con `[][-1]`?
+ Da `IndexError`: no hay ningún elemento
- Devuelve `None` | Python avisa con un error.
- Devuelve `0` | No inventa valores.
= Antes de pedir el último, comprueba que la lista no esté vacía.

## Ordenar según otra cosa
`key` recibe una función que dice por qué valor ordenar. `len` ordena por largo, y con `lambda` escribes la regla en el momento.

```python
nombres = ["Valentina", "Leo", "Iván"]
print(sorted(nombres, key=len))

pares = [("té", 3), ("pan", 1)]
print(sorted(pares, key=lambda p: p[1]))
```
> ['Leo', 'Iván', 'Valentina']
> [('pan', 1), ('té', 3)]

? ¿Qué hace `sorted(ventas, key=lambda v: -v)` con números?
+ Los ordena de mayor a menor
- Los vuelve negativos | La regla solo sirve para comparar: los valores no cambian.
- Falla | Cualquier número se puede comparar.
= Es otra forma de escribir `reverse=True`.
