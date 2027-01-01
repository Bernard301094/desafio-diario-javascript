## Preguntas de sí o no
Una comparación da `True` o `False`. `==` pregunta si son iguales; `=` guarda un valor. `!=` pregunta si son distintos.

```python
auto = "Audi"
print(auto == "audi")
print(auto.lower() == "audi")
print(auto != "bmw")
```
> False
> True
> True

? ¿Por qué `"Audi" == "audi"` da falso?
+ Las mayúsculas cuentan
- Falta un signo igual | `==` es correcto para comparar.
- Los textos no se comparan | Sí, letra por letra.
= Si no te importan las mayúsculas, compara las dos en minúsculas.

## Comparar números y juntar condiciones
`<`, `>`, `<=` y `>=` comparan números, y se pueden encadenar: `18 <= edad < 65`. `and` pide que se cumplan las dos; `or`, al menos una; `not` da lo contrario.

```python
edad = 21
print(edad >= 18 and edad < 65)
print(18 <= edad < 65)
print(edad < 12 or edad > 80)
print(not edad == 21)
```
> True
> True
> False
> False

? ¿Qué imprime?
```python
a, b = 22, 18
print(a >= 21 and b >= 21)
```
+ `False`
- `True` | `b` no llega a 21, y `and` pide las dos.
- `22` | El resultado de comparar es `True` o `False`.
= Con `or` habría dado `True`.

## ¿Está en la lista?
`in` pregunta si un valor está en una lista, un texto o un diccionario. `not in`, si no está.

```python
bloqueados = ["leo", "eva"]
usuario = "sol"
print(usuario in bloqueados)
if usuario not in bloqueados:
    print(f"{usuario.title()}, puedes comentar")
print("an" in "ana")
```
> False
> Sol, puedes comentar
> True

? ¿Cuál se lee mejor?
+ `if usuario not in bloqueados:`
- `if not usuario in bloqueados:` | Funciona, pero se lee al revés.
- `if usuario in bloqueados == False:` | Además, Python lo entiende de otra forma.
= `not in` es un solo operador.

## Lo vacío es falso
En un `if`, una lista vacía, un texto vacío, el 0 y `None` valen como falso. Lo demás vale como verdadero. Un `bool` guarda directamente `True` o `False`.

```python
pedidos = []
activo = True
if pedidos:
    print("hay pedidos")
else:
    print("no hay pedidos")
if activo:
    print("abierto")
```
> no hay pedidos
> abierto

? ¿Qué imprime?
```python
print(bool("0"))
```
+ `True`
- `False` | Es un texto con una letra, no está vacío.
- `0` | `bool()` da `True` o `False`.
= Solo el texto vacío, `""`, es falso.
