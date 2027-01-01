## Preguntas de sí o no
Una comparación devuelve `True` o `False`. El operador `==` pregunta si dos valores son iguales, mientras que `=` asigna un valor a una variable. El operador `!=` verifica que dos valores sean diferentes.

En el ejemplo se crea la variable `auto` con el valor "Audi". Luego se compara con "audi" (diferente por mayúsculas) y con "audi" en minúsculas usando `lower()`. Finalmente se comprueba que `auto` no sea "bmw".

Evita confundir `=` con `==`; el primero asigna y el segundo compara. Una asignación dentro de una condición suele dar un error lógico.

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
Los operadores `<`, `>`, `<=` y `>=` comparan números y pueden encadenarse, como en `18 <= edad < 65`. El operador `and` exige que ambas condiciones sean verdaderas, `or` basta con una, y `not` invierte el resultado.

El código muestra una edad de 21 años. Se evalúa si es mayor o igual a 18 y menor a 65 con `and`. Luego se usa la sintaxis encadenada. Se prueba `or` con rangos que no incluyen 21 y se invierte la comparación con `not`.

Una práctica común es olvidar que `not` aplica al resultado completo, no solo al operador siguiente. Asegúrate de usar paréntesis cuando sea necesario para clarificar la lógica.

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
El operador `in` verifica si un valor aparece en una lista, cadena o diccionario; `not in` comprueba lo contrario.

Se crea una lista `bloqueados` con dos nombres. Se verifica si `usuario` está en la lista. Si no lo está, se imprime un mensaje personalizado. También se muestra que la subcadena "an" está en la palabra "ana".

Los principiantes a veces confunden `in` con `==`. Recuerda que `in` busca la presencia, no la igualdad exacta de la estructura completa.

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
En un `if`, valores vacíos (lista, cadena, 0, `None`) se consideran falsos; cualquier otro valor es verdadero. Un `bool` almacena directamente `True` o `False`.

El ejemplo crea una lista vacía `pedidos` y una variable booleana `activo`. El primer `if` detecta que la lista está vacía y muestra "no hay pedidos". El segundo `if` muestra "abierto" porque `activo` es `True`.

Evita usar `== True` o `== False` en condicionales; simplemente coloca la variable. Esto hace el código más limpio y evita errores de comparación innecesarios.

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
