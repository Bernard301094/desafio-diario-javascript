## Devolver un resultado
`return` entrega un valor a quien llamó y termina la función. `print` solo muestra: no sirve para seguir calculando.

```python
def nombre_completo(nombre, apellido):
    completo = f"{nombre} {apellido}"
    return completo.title()

musico = nombre_completo("jimi", "hendrix")
print(musico)
print(len(musico))
```
> Jimi Hendrix
> 12

? ¿Qué imprime?
```python
def doble(n):
    print(n * 2)

x = doble(4)
print(x)
```
+ `8, None`
- `8, 8` | La función muestra el 8, pero no lo devuelve.
- `8` | El segundo `print` también se ejecuta.
= Sin `return`, una función devuelve `None`.

## Un dato opcional
Para un dato que a veces no está, dale como valor por defecto un texto vacío y pregunta con `if`.

```python
def nombre(primero, apellido, segundo=""):
    if segundo:
        return f"{primero} {segundo} {apellido}"
    return f"{primero} {apellido}"

print(nombre("Ana", "Ruiz"))
print(nombre("Ana", "Ruiz", "Sol"))
```
> Ana Ruiz
> Ana Sol Ruiz

? ¿Por qué no hace falta un `else`?
+ El primer `return` ya terminó la función
- Python lo agrega | No agrega nada.
- Porque `segundo` siempre tiene algo | Por defecto está vacío.
= Salir temprano evita anidar.

## Devolver varias cosas
Una función puede devolver un diccionario, una lista o varios valores separados por comas, que llegan como una tupla.

```python
def persona(nombre, edad=None):
    datos = {"nombre": nombre}
    if edad:
        datos["edad"] = edad
    return datos

def extremos(numeros):
    return min(numeros), max(numeros)

print(persona("Ana", 27))
menor, mayor = extremos([4, 9, 2])
print(menor, mayor)
```
> {'nombre': 'Ana', 'edad': 27}
> 2 9

? ¿Qué devuelve `return a, b`?
+ Una tupla con los dos
- Solo `a` | Van los dos, juntos.
- Una lista | La coma crea una tupla.
= Se reciben con dos nombres: `x, y = f()`.

## Funciones y listas
Si una función modifica la lista que recibe, el cambio se ve también fuera: es la misma lista. Para evitarlo, pásale una copia con `[:]`.

```python
def imprimir(pendientes, hechos):
    while pendientes:
        hechos.append(pendientes.pop(0))

disenos = ["taza", "llavero"]
listos = []
imprimir(disenos[:], listos)
print(disenos)
print(listos)
```
> ['taza', 'llavero']
> ['taza', 'llavero']

? ¿Y si llamas a `imprimir(disenos, listos)`?
+ `disenos` queda vacía
- No cambia nada | `pop` saca elementos de la lista original.
- Da un error | Es válido, y a veces es lo que buscas.
= Decide si tu función modifica o devuelve algo nuevo, y dilo en su nombre.

## Cada función, una tarea
Divide el trabajo: una función calcula, otra muestra. Así las puedes probar y reutilizar por separado.

```python
def total(carrito):
    return sum(p * n for p, n in carrito)

def recibo(carrito):
    lineas = [f"{n} x {p}" for p, n in carrito]
    lineas.append(f"Total: {total(carrito)}")
    return "\n".join(lineas)

print(recibo([(10, 2), (5, 1)]))
```
> 2 x 10
> 1 x 5
> Total: 25

? ¿Qué señal dice que una función hace demasiado?
+ Necesitas una «y» para explicar qué hace
- Tiene un `return` | Casi todas lo tienen.
- Recibe una lista | El tipo de dato no tiene que ver.
= «Calcula el total y manda el correo» son dos funciones.
