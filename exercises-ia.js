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
 "description": "Escribe formatearResultados(texto). El texto trae partidos separados por comas, cada uno como \"EquipoA GolesA-GolesB EquipoB\". Devuelve los partidos como \"EquipoA vs EquipoB: GolesA-GolesB\", separados por \"; \". Si a un partido le falta alguna de las tres partes, déjalo como está, sin espacios a los lados. Si el texto está vacío o solo tiene espacios, devuelve \"\".",
 "hints": [
  "Piensa primero en un solo partido: ¿qué tres partes tiene y en qué orden las quieres?",
  "Separa el texto por las comas y acomoda cada partido por su cuenta. Fíjate en el espacio que queda después de cada coma.",
  "split(\",\") da los partidos. Dentro de map, trim y split(\" \") dan las tres partes. Al final, join(\"; \")."
 ],
 "explanation": "Cada paso hace una sola cosa: separar los partidos, acomodar uno y volver a unirlos. Si no quitas los espacios de los lados, el segundo partido empieza con un hueco y sus partes quedan corridas un lugar.",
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
  },
  {
   "args": [
    "Ana 1-0 Eva, Leo 2-2"
   ],
   "expected": "Ana vs Eva: 1-0; Leo 2-2"
  }
 ],
 "errores": [
  {
   "test": 0,
   "obtenido": "\" RealMadrid vs Barcelona: 2-1 ;   vs 0-0: Atletico\"",
   "pregunta": "En el segundo partido falta el primer equipo y todo quedó corrido. ¿Qué hay justo después de cada coma?"
  },
  {
   "test": 0,
   "obtenido": "[\"RealMadrid 2-1 Barcelona\", \" Atletico 0-0 Sevilla\"]",
   "pregunta": "Devolviste un array con los partidos como venían. ¿El enunciado pide un array o un texto?"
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
 "title": "Lista de canciones",
 "topic": "Strings",
 "difficulty": "Media",
 "description": "Escribe formatearCanciones(cadena). La cadena trae títulos separados por comas. A cada uno quítale los espacios de los lados y déjalo con la primera letra en mayúscula y el resto en minúscula. Los que quedan vacíos no cuentan. Devuelve los títulos unidos con \" | \", o \"\" si no queda ninguno.",
 "hints": [
  "¿Qué hay que hacerle a un solo título? Escribe esos pasos antes de pensar en la lista entera.",
  "Primero separa por las comas, después limpia cada título y, una vez limpios, descarta los vacíos.",
  "split, map con trim, filter, otro map para las mayúsculas y join(\" | \"). En cada título, la primera letra va por un lado y el resto por otro."
 ],
 "explanation": "El orden importa: primero se quitan los espacios y después se descartan los vacíos. Al revés, un título hecho solo de espacios contaría como uno de verdad y dejaría un hueco entre dos barras.",
 "fn": "formatearCanciones",
 "example": "formatearCanciones(\"hola mundo,amOR,   Despacito \")    // \"Hola mundo | Amor | Despacito\"\nformatearCanciones(\"cancion1,,cancion2, ,cancion3\")   // \"Cancion1 | Cancion2 | Cancion3\"",
 "starter": "function formatearCanciones(cadena) {\n  // Tu código aquí\n}\n",
 "solution": "function formatearCanciones(cadena) {\n  if (!cadena) return \"\";\n  return cadena.split(\",\")\n    .map(t => t.trim())\n    .filter(t => t.length > 0)\n    .map(t => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())\n    .join(\" | \");\n}",
 "tests": [
  {
   "args": [
    "hola mundo,amOR,   Despacito "
   ],
   "expected": "Hola mundo | Amor | Despacito"
  },
  {
   "args": [
    "cancion1,,cancion2, ,cancion3"
   ],
   "expected": "Cancion1 | Cancion2 | Cancion3"
  },
  {
   "args": [
    ""
   ],
   "expected": ""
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
   "test": 0,
   "obtenido": "\"Hola mundo | Amor |    despacito \"",
   "pregunta": "El último título conserva sus espacios y no tiene mayúscula. ¿Qué hay que quitarle antes de cambiar la primera letra?"
  },
  {
   "test": 1,
   "obtenido": "\"Cancion1 |  | Cancion2 |  | Cancion3\"",
   "pregunta": "Hay barras sin nada entre ellas. ¿Qué dice el enunciado de los títulos vacíos?"
  }
 ]
},
{
 "id": "quien-compra-mas-despensa",
 "since": "2027-01-25",
 "origen": "ia",
 "conceptos": [
  "sql-having",
  "sql-agrupar",
  "sql-join"
 ],
 "topic": "Resumir",
 "difficulty": "Media",
 "lang": "sql",
 "varianteDe": "sql-clientes-fieles",
 "fn": "",
 "example": "",
 "base": "tienda",
 "ordered": true,
 "starter": "-- Tu consulta aquí\n",
 "title": "Quién compra más despensa",
 "description": "Muestra cuántas unidades de la categoría 'despensa' pidió cada cliente, en dos columnas: `cliente_id` y `unidades`. Solo los que pidieron más de 2. De más unidades a menos y, si empatan, por `cliente_id`. Cuentan todos los pedidos, también los cancelados.",
 "hints": [
  "La cantidad está en una tabla, la categoría en otra y el cliente en otra. ¿Qué columna une cada par?",
  "Une `detalles` con `productos` y con `pedidos`, y quédate solo con la categoría que piden antes de sumar.",
  "`WHERE` para la categoría, `GROUP BY` para juntar por cliente y `HAVING` para el total mayor que 2."
 ],
 "explanation": "Hay dos filtros en momentos distintos. `WHERE` descarta filas antes de sumar, y por eso los cafés no cuentan. `HAVING` mira el total, que solo existe después de agrupar.",
 "columns": [
  "cliente_id",
  "unidades"
 ],
 "solution": "SELECT pe.cliente_id, SUM(d.cantidad) AS unidades\nFROM detalles d\nJOIN productos pr ON pr.id = d.producto_id\nJOIN pedidos pe ON pe.id = d.pedido_id\nWHERE pr.categoria = 'despensa'\nGROUP BY pe.cliente_id\nHAVING SUM(d.cantidad) > 2\nORDER BY unidades DESC, pe.cliente_id;",
 "tests": [
  {
   "text": "Con los datos de la práctica",
   "expected": [
    [
     4,
     5
    ],
    [
     1,
     3
    ],
    [
     2,
     3
    ]
   ]
  },
  {
   "text": "Uno llega a 3 y otro se queda en 2",
   "extra": "INSERT INTO pedidos VALUES (8, 5, '2027-02-28', 'entregado'); INSERT INTO detalles VALUES (8, 4, 2, 15), (4, 5, 2, 4);",
   "expected": [
    [
     4,
     5
    ],
    [
     1,
     3
    ],
    [
     2,
     3
    ],
    [
     3,
     3
    ]
   ]
  }
 ]
},
{
 "id": "pedidos-de-despensa",
 "since": "2027-01-25",
 "origen": "ia",
 "conceptos": [
  "sql-having",
  "sql-agrupar",
  "sql-join"
 ],
 "topic": "Resumir",
 "difficulty": "Media",
 "lang": "sql",
 "varianteDe": "sql-clientes-fieles",
 "fn": "",
 "example": "",
 "base": "tienda",
 "ordered": true,
 "starter": "-- Tu consulta aquí\n",
 "title": "Pedidos con mucha despensa",
 "description": "Muestra el `id` y el `estado` de los pedidos que llevan 3 unidades o más de la categoría 'despensa', sumando todos sus productos de esa categoría. Ordena por `id`.",
 "hints": [
  "Un pedido puede llevar varios productos: ¿qué filas tienes que sumar para saber cuánto lleva de despensa?",
  "Une `pedidos` con `detalles` y con `productos`, y descarta las otras categorías antes de sumar.",
  "Agrupa por pedido y pon la condición sobre la suma en `HAVING`. No hace falta mostrar la suma para usarla."
 ],
 "explanation": "`HAVING` puede usar una suma que no se muestra. Si pusieras la cantidad en `WHERE`, mirarías cada producto por separado, y un pedido con 1 y 2 unidades no aparecería aunque sume 3.",
 "columns": [
  "id",
  "estado"
 ],
 "solution": "SELECT pe.id, pe.estado\nFROM pedidos pe\nJOIN detalles d ON d.pedido_id = pe.id\nJOIN productos pr ON pr.id = d.producto_id\nWHERE pr.categoria = 'despensa'\nGROUP BY pe.id, pe.estado\nHAVING SUM(d.cantidad) >= 3\nORDER BY pe.id;",
 "tests": [
  {
   "text": "Con los datos de la práctica",
   "expected": [
    [
     2,
     "entregado"
    ],
    [
     5,
     "entregado"
    ]
   ]
  },
  {
   "text": "Un pedido que llega a 3 con dos productos",
   "extra": "INSERT INTO detalles VALUES (4, 8, 2, 9);",
   "expected": [
    [
     2,
     "entregado"
    ],
    [
     4,
     "cancelado"
    ],
    [
     5,
     "entregado"
    ]
   ]
  }
 ]
}
]);
