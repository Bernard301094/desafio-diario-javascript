"use strict";
/* Ejercicios de Python 3 ejecutados 100% offline con MicroPython WASM (python.js). */

EXERCISES.push(...[
  {
    id: "py-saludo", title: "Saludo con f-string", topic: "Python", difficulty: "Fácil", lang: "python", fn: "saludar", example: "saludar('Ana', 3) # 'Hola Ana, llevas 3 días'",
    conceptos: ["textos-limpiar", "operadores"],
    description: "Escribe una función `saludar(nombre, dias)` en Python que devuelva `'Hola <nombre>, llevas <dias> días'` (o `'1 día'` en singular si `dias == 1`). Usa una f-string.",
    starter: "def saludar(nombre, dias):\n  # Tu código aquí\n  pass\n",
    hints: [
      "Las f-strings empiezan con f antes de las comillas: f\"Hola {nombre}...\".",
      "Usa una expresión condicional para la unidad: \"día\" if dias == 1 else \"días\".",
      "Devuelve el texto con return."
    ],
    explanation: "Las f-strings interpolan variables y expresiones directamente entre llaves { }, siendo más claras y rápidas que concatenar con +.",
    solution: "def saludar(nombre, dias):\n  unidad = 'día' if dias == 1 else 'días'\n  return f'Hola {nombre}, llevas {dias} {unidad}'\n",
    tests: [
      { args: ["Ana", 3], expected: "Hola Ana, llevas 3 días" },
      { args: ["Luis", 1], expected: "Hola Luis, llevas 1 día" },
      { args: ["Sofía", 0], expected: "Hola Sofía, llevas 0 días" }
    ]
  },
  {
    id: "py-pares-cuadrados", title: "Cuadrados de pares (comprehension)", topic: "Python", difficulty: "Fácil", lang: "python", fn: "cuadrados_pares", example: "cuadrados_pares([1, 2, 3, 4]) # [4, 16]",
    conceptos: ["arrays-filter", "arrays-map"],
    description: "Escribe `cuadrados_pares(numeros)` que devuelva una lista con el cuadrado (`n ** 2`) de cada número par, conservando el orden original.",
    starter: "def cuadrados_pares(numeros):\n  # Tu código aquí\n  pass\n",
    hints: [
      "Un número es par cuando n % 2 == 0.",
      "Una list comprehension permite filtrar y transformar en una línea: [expr for n in numeros if condicion].",
      "Usa n * n o n ** 2 para el cuadrado."
    ],
    explanation: "Las list comprehensions combinan filtrado y transformación en una sintaxis muy expresiva y típica de Python.",
    solution: "def cuadrados_pares(numeros):\n  return [n ** 2 for n in numeros if n % 2 == 0]\n",
    tests: [
      { args: [[1, 2, 3, 4, 5]], expected: [4, 16] },
      { args: [[0, -2, 3]], expected: [0, 4] },
      { args: [[1, 3, 5]], expected: [] }
    ]
  },
  {
    id: "py-palindromo", title: "Palíndromo con reversed()", topic: "Python", difficulty: "Fácil", lang: "python", fn: "es_palindromo", example: "es_palindromo('Anita lava la tina') # True",
    conceptos: ["textos-limpiar", "textos-recorrer"],
    description: "Escribe `es_palindromo(texto)` que devuelva `True` si el texto se lee igual al derecho y al revés ignorando espacios y mayúsculas, y `False` en caso contrario.",
    starter: "def es_palindromo(texto):\n  # Tu código aquí\n  pass\n",
    hints: [
      "Limpia el texto con texto.lower().replace(' ', '').",
      "En Python puedes invertir una cadena uniendo reversed(limpio) con ''.join(...).",
      "Compara limpio == ''.join(reversed(limpio))."
    ],
    explanation: "reversed() recorre cualquier secuencia desde el final sin crear copias intermedias; combinado con ''.join() construye la cadena invertida en una línea.",
    solution: "def es_palindromo(texto):\n  limpio = texto.lower().replace(' ', '')\n  return limpio == ''.join(reversed(limpio))\n",
    tests: [
      { args: ["Anita lava la tina"], expected: true },
      { args: ["Reconocer"], expected: true },
      { args: ["Python"], expected: false }
    ]
  },
  {
    id: "py-frecuencias", title: "Contar palabras con diccionario", topic: "Python", difficulty: "Fácil", lang: "python", fn: "contar_palabras", example: "contar_palabras('sol luna sol') # {'sol': 2, 'luna': 1}",
    conceptos: ["objetos-contar", "textos-separar"],
    description: "Escribe `contar_palabras(frase)` que devuelva un diccionario con cuántas veces aparece cada palabra en minúsculas (separadas por espacios).",
    starter: "def contar_palabras(frase):\n  # Tu código aquí\n  pass\n",
    hints: [
      "frase.lower().split() separa por uno o más espacios e ignora vacíos automáticamente.",
      "Inicializa cuenta = {} y recorre cada palabra.",
      "Usa cuenta[p] = cuenta.get(p, 0) + 1 para acumular sin KeyError."
    ],
    explanation: "dict.get(clave, 0) devuelve 0 si la palabra todavía no existe en el diccionario, evitando comprobaciones manuales.",
    solution: "def contar_palabras(frase):\n  cuenta = {}\n  for p in frase.lower().split():\n    cuenta[p] = cuenta.get(p, 0) + 1\n  return cuenta\n",
    tests: [
      { args: ["Sol luna sol"], expected: { sol: 2, luna: 1 } },
      { args: ["  uno   dos uno "], expected: { uno: 2, dos: 1 } },
      { args: [""], expected: {} }
    ]
  },
  {
    id: "py-sin-repetidos", title: "Quitar duplicados manteniendo orden", topic: "Python", difficulty: "Fácil", lang: "python", fn: "unicos", example: "unicos([3, 1, 3, 2, 1]) # [3, 1, 2]",
    conceptos: ["set", "bucles"],
    description: "Escribe `unicos(lista)` que devuelva una nueva lista sin elementos repetidos conservando la primera aparición de cada elemento.",
    starter: "def unicos(lista):\n  # Tu código aquí\n  pass\n",
    hints: [
      "Convertir directamente a list(set(lista)) puede alterar el orden.",
      "Usa un set() auxiliar llamados vistos para recordar lo que ya agregaste en O(1).",
      "Si el elemento no está en vistos, agrégalo a vistos y a resultado."
    ],
    explanation: "Combinar un set para búsquedas rápidas con una lista para el resultado logra O(n) manteniendo el orden exacto.",
    solution: "def unicos(lista):\n  vistos = set()\n  out = []\n  for x in lista:\n    if x not in vistos:\n      vistos.add(x)\n      out.append(x)\n  return out\n",
    tests: [
      { args: [[3, 1, 3, 2, 1]], expected: [3, 1, 2] },
      { args: [["a", "b", "a", "c"]], expected: ["a", "b", "c"] },
      { args: [[]], expected: [] }
    ]
  },
  {
    id: "py-agrupar", title: "Agrupar por inicial", topic: "Python", difficulty: "Media", lang: "python", fn: "agrupar_por_inicial", example: "agrupar_por_inicial(['Ana', 'Alberto', 'Beto']) # {'a': ['Ana', 'Alberto'], 'b': ['Beto']}",
    conceptos: ["objetos-agrupar", "bucles"],
    description: "Escribe `agrupar_por_inicial(nombres)` que devuelva un diccionario donde cada clave sea la primera letra en minúscula y su valor sea la lista de nombres que empiezan con esa letra.",
    starter: "def agrupar_por_inicial(nombres):\n  # Tu código aquí\n  pass\n",
    hints: [
      "Ignora cadenas vacías si aparece alguna.",
      "Obtiene la clave con clave = nombre[0].lower().",
      "Usa grupos.setdefault(clave, []).append(nombre)."
    ],
    explanation: "setdefault(clave, []) crea la lista vacía la primera vez que aparece una inicial y devuelve esa lista lista para hacer append.",
    solution: "def agrupar_por_inicial(nombres):\n  grupos = {}\n  for nombre in nombres:\n    if not nombre:\n      continue\n    k = nombre[0].lower()\n    grupos.setdefault(k, []).append(nombre)\n  return grupos\n",
    tests: [
      { args: [["Ana", "Alberto", "Beto"]], expected: { a: ["Ana", "Alberto"], b: ["Beto"] } },
      { args: [["casa", "Cama", "dado"]], expected: { c: ["casa", "Cama"], d: ["dado"] } },
      { args: [[]], expected: {} }
    ]
  },
  {
    id: "py-top-alumnos", title: "Ordenar con lambda", topic: "Python", difficulty: "Media", lang: "python", fn: "mejores", example: "mejores([{'nombre':'Ana','nota':9},{'nombre':'Luis','nota':7}], 1) # ['Ana']",
    conceptos: ["arrays-sort", "arrays-map"],
    description: "Escribe `mejores(alumnos, n)` que reciba una lista de diccionarios `{'nombre': ..., 'nota': ...}` y devuelva los nombres de los `n` con mayor nota (de mayor a menor; en empate, por nombre alfabético).",
    starter: "def mejores(alumnos, n):\n  # Tu código aquí\n  pass\n",
    hints: [
      "Usa sorted(alumnos, key=lambda a: (-a['nota'], a['nombre'])) para ordenar por nota descendente y nombre ascendente.",
      "Recorta los primeros n con slicing [:n].",
      "Extrae solo el nombre con [a['nombre'] for a in ...]."
    ],
    explanation: "Devolver una tupla (-nota, nombre) en key permite combinar criterios descendentes y ascendentes en una sola pasada de sorted().",
    solution: "def mejores(alumnos, n):\n  ordenados = sorted(alumnos, key=lambda a: (-a['nota'], a['nombre']))\n  return [a['nombre'] for a in ordenados[:n]]\n",
    tests: [
      { args: [[{ nombre: "Luis", nota: 7 }, { nombre: "Ana", nota: 9 }, { nombre: "Beto", nota: 9 }], 2], expected: ["Ana", "Beto"] },
      { args: [[{ nombre: "Eva", nota: 10 }, { nombre: "Sol", nota: 8 }], 1], expected: ["Eva"] },
      { args: [[], 3], expected: [] }
    ]
  },
  {
    id: "py-division-segura", title: "Manejo de excepciones", topic: "Python", difficulty: "Fácil", lang: "python", fn: "dividir_seguro", example: "dividir_seguro('10', '2') # 5.0",
    conceptos: ["atrapar-errores", "condiciones"],
    description: "Escribe `dividir_seguro(a, b)` que convierta `a` y `b` a `float`, devuelva `round(a / b, 2)` y capture `ZeroDivisionError` o `ValueError` devolviendo `None` en ambos casos.",
    starter: "def dividir_seguro(a, b):\n  # Tu código aquí\n  pass\n",
    hints: [
      "Envuelve la conversión y división dentro de un bloque try: ... except (ValueError, ZeroDivisionError):.",
      "Convierte ambos argumentos con float(a) y float(b).",
      "Si ocurre cualquiera de esas excepciones, devuelve None."
    ],
    explanation: "En Python es idiomático intentar la operación y capturar las excepciones específicas (EAFP) en lugar de hacer múltiples validaciones previas.",
    solution: "def dividir_seguro(a, b):\n  try:\n    return round(float(a) / float(b), 2)\n  except (ValueError, ZeroDivisionError, TypeError):\n    return None\n",
    tests: [
      { args: ["10", "4"], expected: 2.5 },
      { args: [10, 0], expected: null },
      { args: ["hola", 2], expected: null }
    ]
  },
  {
    id: "py-clase-cuenta", title: "Clase CuentaBancaria", topic: "Python", difficulty: "Media", lang: "python", fn: "", example: "",
    conceptos: ["clases", "condiciones"],
    description: "Define una clase `Cuenta` con `__init__(self, saldo=0)`, método `depositar(self, monto)` (suma si `monto > 0`) y `retirar(self, monto)` (resta solo si `0 < monto <= self.saldo` y devuelve `True`, si no devuelve `False`).",
    starter: "class Cuenta:\n  def __init__(self, saldo=0):\n    # Tu código aquí\n    pass\n",
    hints: [
      "Guarda el atributo de instancia en self.saldo = saldo.",
      "En depositar, verifica if monto > 0: self.saldo += monto.",
      "En retirar, comprueba if 0 < monto <= self.saldo: para restar y devolver True."
    ],
    explanation: "En Python el primer parámetro self representa la instancia actual y __init__ inicializa sus atributos.",
    solution: "class Cuenta:\n  def __init__(self, saldo=0):\n    self.saldo = saldo\n  def depositar(self, monto):\n    if monto > 0:\n      self.saldo += monto\n  def retirar(self, monto):\n    if 0 < monto <= self.saldo:\n      self.saldo -= monto\n      return True\n    return False\n",
    tests: [
      { text: "Depositar suma al saldo inicial", run: "c = Cuenta(100)\nc.depositar(50)\nprint(c.saldo)", expected: "150" },
      { text: "Retirar dentro del saldo descuenta y devuelve True", run: "c = Cuenta(100)\nok = c.retirar(40)\nprint(ok, c.saldo)", expected: "True 60" },
      { text: "Retirar más del saldo no descuenta y devuelve False", run: "c = Cuenta(30)\nok = c.retirar(50)\nprint(ok, c.saldo)", expected: "False 30" }
    ]
  },
  {
    id: "py-dos-sumas", title: "Par que suma objetivo", topic: "Python", difficulty: "Difícil", lang: "python", fn: "dos_sumas", example: "dos_sumas([2, 7, 11, 15], 9) # [0, 1]",
    conceptos: ["buscar", "objetos-contar"],
    description: "Escribe `dos_sumas(nums, objetivo)` que devuelva los índices `[i, j]` de los dos números que suman `objetivo` (o `[]` si no existe). Intenta resolverlo en una sola pasada usando un diccionario.",
    starter: "def dos_sumas(nums, objetivo):\n  # Tu código aquí\n  pass\n",
    hints: [
      "Usa enumerate(nums) para obtener índice y valor a la vez.",
      "Para cada número n, busca falta = objetivo - n en un diccionario vistos.",
      "Si falta está en vistos, devuelve [vistos[falta], i]; si no, guarda vistos[n] = i."
    ],
    explanation: "Guardar cada número visto con su índice reduce la búsqueda de O(n²) a O(n) con una sola pasada.",
    solution: "def dos_sumas(nums, objetivo):\n  vistos = {}\n  for i, n in enumerate(nums):\n    falta = objetivo - n\n    if falta in vistos:\n      return [vistos[falta], i]\n    vistos[n] = i\n  return []\n",
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[1, 2, 3], 10], expected: [] }
    ]
  }
]);
