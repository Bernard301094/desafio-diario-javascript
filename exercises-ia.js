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
 "explanation": "Una propiedad que falta vale undefined, y sumar undefined da NaN: un solo dato ausente arruinaría todo el total. Por eso cada una se cambia por 0 antes de sumar.",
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
 "id": "resultados-del-torneo",
 "since": "2027-01-25",
 "origen": "ia",
 "conceptos": [
  "textos-separar",
  "arrays-map"
 ],
 "title": "Resultados del torneo",
 "topic": "Strings",
 "difficulty": "Media",
 "description": "Escribe formatearResultados(texto) que devuelva el texto con partidos reordenados. El texto de entrada contiene resultados separados por comas, cada uno con el formato \"EquipoA GolesA-GolesB EquipoB\". La salida debe usar \"EquipoA vs EquipoB: GolesA-GolesB\" y separar los resultados con punto y coma. Si el texto está vacío o espacios, devuelve \"\". Si un elemento no tiene los tres componentes, devuélvelo sin cambios.",
 "hints": [
  "Separa los resultados con split(',').",
  "Para cada resultado, divide la cadena en partes con split(' ') y reordena usando plantillas de texto.",
  "Une todos los resultados transformados con join('; ')."
 ],
 "explanation": "Primero separas cada partido, luego tomas el equipo local, el marcador y el visitante, los vuelves a colocar en el orden pedido y los unes. Si no hay datos o el formato es incompleto, devuelves lo que recibiste. Así evitas espacios extra y errores de índice.",
 "fn": "formatearResultados",
 "example": "formatearResultados(\"RealMadrid 2-1 Barcelona, Atletico 0-0 Sevilla\") // \"RealMadrid vs Barcelona: 2-1; Atletico vs Sevilla: 0-0\"\nformatearResultados(\"Juventus 3-2 Inter\")                             // \"Juventus vs Inter: 3-2\"",
 "starter": "function formatearResultados(texto) {\n  // Tu código aquí\n}\n",
 "solution": "function formatearResultados(texto) {\n  if (texto.trim() === \"\") return \"\";\n  return texto.split(\",\").map(parte => {\n    let recorte = parte.trim();\n    let partes = recorte.split(\" \");\n    if (partes.length < 3) return recorte;\n    let equipoA = partes[0];\n    let marcador = partes[1];\n    let equipoB = partes.slice(2).join(\" \");\n    return `${equipoA} vs ${equipoB}: ${marcador}`;\n  }).join(\"; \");\n}",
 "tests": [
  {
   "args": [
    "RealMadrid 2-1 Barcelona, Atletico 0-0 Sevilla"
   ],
   "expected": "RealMadrid vs Barcelona: 2-1; Atletico vs Sevilla: 0-0"
  },
  {
   "args": [
    "Juventus 3-2 Inter"
   ],
   "expected": "Juventus vs Inter: 3-2"
  },
  {
   "args": [
    ""
   ],
   "expected": ""
  },
  {
   "args": [
    "   "
   ],
   "expected": ""
  },
  {
   "args": [
    "EquipoX 4-2"
   ],
   "expected": "EquipoX 4-2"
  }
 ],
 "errores": [
  {
   "test": 0,
   "obtenido": "\" RealMadrid vs Barcelona: 2-1 ;   vs 0-0: Atletico\"",
   "pregunta": "¿Por qué aparecen espacios al inicio y antes del punto y coma?"
  },
  {
   "test": 0,
   "obtenido": "[\"RealMadrid 2-1 Barcelona\", \" Atletico 0-0 Sevilla\"]",
   "pregunta": "¿Qué debería cambiarse en cada resultado para que aparezca \"vs\" y \":\"?"
  }
 ]
},
{
 "id": "lista-de-canciones-formateada",
 "since": "2027-01-25",
 "origen": "ia",
 "conceptos": [
  "textos-separar",
  "arrays-map"
 ],
 "title": "Lista de canciones formateada",
 "topic": "Strings",
 "difficulty": "Media",
 "description": "Escribe formatearCanciones(cadena) que devuelva una cadena donde los títulos, separados por comas, se conviertan a formato título (primera letra mayúscula, resto minúscula), eliminen los espacios al inicio y al final de cada título y los unan con \" | \". Si la cadena está vacía o solo contiene espacios, devuelve una cadena vacía. Los títulos vacíos resultantes de comas consecutivas se ignoran.",
 "hints": [
  "Separa la lista con split(\",\").",
  "Recorta cada título con trim() y pon la primera letra en mayúscula y el resto en minúscula.",
  "Une los títulos con join(\" | \")."
 ],
 "explanation": "Primero separamos la cadena en títulos. Cada título se limpia de espacios y se capitaliza usando la primera letra y el resto en minúsculas. Los títulos vacíos se quitan y los resultados se unen con \" | \". Así evitamos espacios extra y comas sin título.",
 "fn": "formatearCanciones",
 "example": "formatearCanciones(\"\")                              // \"\"\nformatearCanciones(\"cancion1,,cancion2, ,cancion3\") // \"Cancion1 | Cancion2 | Cancion3\"",
 "starter": "function formatearCanciones(cadena) {\n  // Tu código aquí\n}\n",
 "solution": "function formatearCanciones(cadena) {\n  if (!cadena) return \"\";\n  return cadena.split(\",\")\n    .map(t => t.trim())\n    .filter(t => t.length > 0)\n    .map(t => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())\n    .join(\" | \");\n}",
 "tests": [
  {
   "args": [
    ""
   ],
   "expected": ""
  },
  {
   "args": [
    "cancion1,,cancion2, ,cancion3"
   ],
   "expected": "Cancion1 | Cancion2 | Cancion3"
  },
  {
   "args": [
    "hola mundo,amOR,   Despacito "
   ],
   "expected": "Hola mundo | Amor | Despacito"
  },
  {
   "args": [
    "   fuego  "
   ],
   "expected": "Fuego"
  },
  {
   "args": [
    "  tHe sUn  ,  moON  "
   ],
   "expected": "The sun | Moon"
  },
  {
   "args": [
    "Rock, Jazz, Pop"
   ],
   "expected": "Rock | Jazz | Pop"
  }
 ],
 "errores": [
  {
   "test": 1,
   "obtenido": "\"Cancion1 |  | Cancion2 |   | Cancion3\"",
   "pregunta": "¿Por qué aparecen espacios al inicio de algunos títulos?"
  },
  {
   "test": 1,
   "obtenido": "\"Cancion1 |  | Cancion2 |  | Cancion3\"",
   "pregunta": "¿Qué sucede cuando hay comas seguidas sin título entre ellas?"
  }
 ]
}
]);
