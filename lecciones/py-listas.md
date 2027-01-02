## Varios valores en orden
Imagina una lista como una fila de cajas numeradas. Cada caja guarda un valor y tiene un número de posición. La primera caja es la 0, no la 1, lo cual es común en programación.

En el código, `frutas` guarda tres elementos. Al imprimir `frutas[0]`, obtienes "pera". Usar `frutas[-1]` te da "kiwi", el último elemento, sin importar la longitud total de la lista.

Recuerda que los índices empiezan en cero. Si intentas acceder a una posición que no existe, Python lanzará un error, así que verifica siempre el tamaño antes de indexar.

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
Puedes editar la lista como si fuera un documento. Cambiar un elemento es como reescribir una palabra. Agregar al final es rápido, mientras que insertar en medio desplaza a los demás hacia atrás.

En `motos`, cambiamos el primer elemento a "ducati". Luego usamos `append` para añadir "suzuki" al final y `insert` para poner "vespa" al inicio, reordenando el resto automáticamente.

No confundas `append` con `insert`. El primero siempre añade al final, mientras que el segundo requiere especificar la posición exacta donde quieres colocar el nuevo elemento.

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
Eliminar elementos es útil para limpiar datos. Puedes borrar por posición o por valor. A veces necesitas recuperar el último elemento antes de eliminarlo, como tomar el plato de arriba de una pila.

En `tareas`, `pop()` extrae "leer" del final y lo guarda en `ultima`. Luego, `remove("leer")` borra la primera aparición restante. Finalmente, `del` elimina el elemento en la posición 0.

Ten cuidado con `remove`: solo borra la primera coincidencia. Si hay duplicados y quieres eliminar todos, necesitarás un bucle o una comprensión de lista.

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
Ordenar ayuda a encontrar cosas más rápido. `sort()` modifica la lista original, ideal si no necesitas la versión anterior. `sorted()` crea una copia nueva, dejando la original intacta.

Con `autos`, `sorted()` muestra la lista alfabética sin cambiar `autos`. Luego, `sort(reverse=True)` ordena de mayor a menor permanentemente. `reverse()` simplemente invierte el orden actual.

Elige `sorted()` si quieres comparar la lista original con la ordenada. Usa `sort()` si solo te importa el resultado final y quieres ahorrar memoria.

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
Saber cuántos elementos hay es clave para evitar errores. `len()` te da la cantidad total. Como los índices empiezan en cero, el último siempre está en `len(lista) - 1`.

En `notas`, `len(notas)` devuelve 3. Acceder a `notas[2]` (que es `len(notas) - 1`) da 7. Intentar acceder a `notas[3]` lanza un `IndexError` porque esa posición no existe.

Usa `try...except` cuando la posición venga de fuera, por ejemplo de lo que escribió alguien. Así evitas que tu programa se detenga si pides un elemento fuera de rango.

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
A veces no quieres ordenar por el valor directo, sino por una propiedad. La función `key` te permite decirle a Python qué criterio usar, como la longitud de una palabra.

En `nombres`, `key=len` ordena por cantidad de letras: "Leo" (3), "Iván" (4) y "Valentina" (9). Con `pares`, usamos `lambda` para ordenar según el segundo elemento de cada tupla.

Las `lambda` son funciones anónimas muy útiles para reglas de ordenamiento simples. No las sobrecargues; si la lógica es compleja, define una función separada.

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
