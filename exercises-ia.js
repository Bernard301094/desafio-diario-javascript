"use strict";
/* Ejercicios creados con IA, verificados por scripts/ia/comprobar.mjs y aprobados
   en un pull request. Los escribe scripts/ia/proponer.mjs: los nuevos van siempre
   al final. Entre los corchetes solo puede haber JSON. Además de los campos de
   exercises.js tienen origen: "ia" y errores: respuestas equivocadas frecuentes,
   { test, obtenido, pregunta }, que la app reconoce sin conexión (ver tutor.js). */

EXERCISES.push(...[
{
 "id": "puntuacion-del-jugador",
 "title": "Puntuación del jugador",
 "topic": "Objetos",
 "difficulty": "Fácil",
 "fn": "puntuacionJugador",
 "since": "2027-01-18",
 "origen": "ia",
 "description": "Escribe puntuacionJugador(jugador) que reciba un objeto con propiedades ataque, defensa y magia. Devuelve la suma de esas propiedades, usando 0 como valor por defecto cuando alguna no exista. Si el objeto está vacío devuelve 0. No debes modificar el objeto original.",
 "example": "puntuacionJugador({ ataque: 5, defensa: 3, magia: 2 }) // 10\npuntuacionJugador({ ataque: 7 })                       // 7",
 "starter": "function puntuacionJugador(jugador) {\n  // Tu código aquí\n}\n",
 "hints": [
  "Accede a cada propiedad y usa el operador || para sustituir undefined por 0.",
  "Inicializa una variable total en 0 y ve acumulando cada valor.",
  "Al final devuelve total. Si el objeto no tiene ninguna propiedad, total seguirá valiendo 0."
 ],
 "explanation": "Se suman las tres posibles propiedades, sustituyendo undefined por 0, por lo que siempre se devuelve la suma correcta o 0. Complejidad O(1).",
 "solution": "function puntuacionJugador(jugador) {\n  let total = 0;\n  total += jugador.ataque || 0;\n  total += jugador.defensa || 0;\n  total += jugador.magia || 0;\n  return total;\n}",
 "rules": [
  {
   "type": "no-mutate",
   "message": "No modifiques los datos recibidos."
  }
 ],
 "tests": [
  {
   "args": [
    {
     "ataque": 5,
     "defensa": 3,
     "magia": 2
    }
   ],
   "expected": 10
  },
  {
   "args": [
    {
     "ataque": 7
    }
   ],
   "expected": 7
  },
  {
   "args": [
    {
     "defensa": 4,
     "magia": 6
    }
   ],
   "expected": 10
  },
  {
   "args": [
    {}
   ],
   "expected": 0
  },
  {
   "args": [
    {
     "ataque": 0,
     "defensa": 0,
     "magia": 0
    }
   ],
   "expected": 0
  }
 ],
 "errores": [
  {
   "test": 1,
   "obtenido": "NaN",
   "pregunta": "¿Qué ocurre si alguna propiedad falta en el objeto?"
  }
 ]
},
{
 "id": "consumo-multiplo-maximo",
 "title": "Consumo múltiplo máximo",
 "topic": "Matemática",
 "difficulty": "Fácil",
 "fn": "consumoMultiploMaximo",
 "since": "2027-01-18",
 "origen": "ia",
 "description": "Escribe consumoMultiploMaximo(consumos, base) que reciba un array de números y un entero positivo. Devuelve el mayor valor del array que sea múltiplo de base. Si el array está vacío o ningún elemento es múltiplo, devuelve 0.",
 "example": "consumoMultiploMaximo([10, 15, 20, 25], 5) // 25\nconsumoMultiploMaximo([7, 11, 13], 2)      // 0",
 "starter": "function consumoMultiploMaximo(consumos, base) {\n  // Tu código aquí\n}\n",
 "hints": [
  "Recorre el arreglo y verifica si cada número es divisible por base con el operador %.",
  "Si es múltiplo y mayor que el máximo encontrado, actualiza la variable que guarda el mejor valor.",
  "Al final devuelve el máximo o 0 si no hubo ninguno."
 ],
 "explanation": "Se revisa cada consumo; %==0 indica múltiplo y se mantiene el mayor encontrado. Si ninguno cumple, la variable queda 0. Complejidad O(n).",
 "solution": "function consumoMultiploMaximo(consumos, base) {\n  let max = 0;\n  for (let i = 0; i < consumos.length; i++) {\n    const v = consumos[i];\n    if (v % base === 0 && v > max) max = v;\n  }\n  return max;\n}",
 "tests": [
  {
   "args": [
    [
     10,
     15,
     20,
     25
    ],
    5
   ],
   "expected": 25
  },
  {
   "args": [
    [
     7,
     11,
     13
    ],
    2
   ],
   "expected": 0
  },
  {
   "args": [
    [],
    3
   ],
   "expected": 0
  },
  {
   "args": [
    [
     12,
     24,
     36
    ],
    12
   ],
   "expected": 36
  },
  {
   "args": [
    [
     8,
     16,
     24,
     32
    ],
    8
   ],
   "expected": 32
  }
 ],
 "errores": [
  {
   "test": 0,
   "obtenido": "0",
   "pregunta": "¿Por qué el condicional no está comprobando que v sea múltiplo de base?"
  }
 ]
},
{
 "id": "pronostico-con-emojis",
 "title": "Pronóstico con emojis",
 "topic": "Arrays y métodos",
 "difficulty": "Fácil",
 "fn": "pronosticoConEmojis",
 "since": "2027-01-18",
 "origen": "ia",
 "description": "Escribe pronosticoConEmojis(temperaturas) que devuelva un array donde cada número se convierta en una cadena \"X°C\" y añada \"☀️\" si la temperatura es mayor o igual a 25, o \"❄️\" si es menor. Si la lista está vacía, retorna [] sin errores.",
 "example": "pronosticoConEmojis([30, 22, 25, 18]) // [\"30°C☀️\", \"22°C❄️\", \"25°C☀️\", \"18°C❄️\"]\npronosticoConEmojis([])               // []",
 "starter": "function pronosticoConEmojis(temperaturas) {\n  // Tu código aquí\n}\n",
 "hints": [
  "Usa map para transformar cada número en texto con la unidad y el emoji correspondiente.",
  "Decide con una condición ternaria qué emoji agregar según la temperatura.",
  "El resultado es un nuevo array, no modifica el original."
 ],
 "explanation": "Map recorre cada temperatura y construye la cadena con \"°C\" y el emoji adecuado, creando un nuevo array. Complejidad O(n).",
 "solution": "function pronosticoConEmojis(temperaturas) {\n  return temperaturas.map(t => t + \"°C\" + (t >= 25 ? \"☀️\" : \"❄️\"));\n}",
 "tests": [
  {
   "args": [
    [
     30,
     22,
     25,
     18
    ]
   ],
   "expected": [
    "30°C☀️",
    "22°C❄️",
    "25°C☀️",
    "18°C❄️"
   ]
  },
  {
   "args": [
    []
   ],
   "expected": []
  },
  {
   "args": [
    [
     0
    ]
   ],
   "expected": [
    "0°C❄️"
   ]
  },
  {
   "args": [
    [
     25
    ]
   ],
   "expected": [
    "25°C☀️"
   ]
  },
  {
   "args": [
    [
     24,
     26
    ]
   ],
   "expected": [
    "24°C❄️",
    "26°C☀️"
   ]
  }
 ],
 "errores": [
  {
   "test": 0,
   "obtenido": "[\"30°C☀️\", \"22°C☀️\", \"25°C☀️\", \"18°C☀️\"]",
   "pregunta": "¿Qué ocurre con las temperaturas menores a 25?"
  },
  {
   "test": 0,
   "obtenido": "[\"30°C☀️\", \"22°C❄️\", \"25°C❄️\", \"18°C❄️\"]",
   "pregunta": "¿Cómo afecta el caso exacto 25°C?"
  }
 ]
}
]);
