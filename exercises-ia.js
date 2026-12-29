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
}
]);
