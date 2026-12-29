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
 "id": "deportes-del-torneo",
 "since": "2027-01-25",
 "origen": "ia",
 "conceptos": [
  "sql-distinct",
  "sql-orden"
 ],
 "title": "Deportes del torneo",
 "topic": "Consultas",
 "difficulty": "Fácil",
 "lang": "sql",
 "varianteDe": "sql-ciudades",
 "description": "Muestra los nombres de los deportes diferentes que aparecen en la columna `categoria` de la tabla `productos`, sin repetir, ordenados alfabéticamente y muestra solo los cinco primeros.",
 "hints": [
  "La columna que indica el deporte está en la tabla productos.",
  "Para quitar repeticiones usa una palabra justo después de SELECT.",
  "Después del ORDER BY agrega una cláusula para quedarte con sólo algunas filas."
 ],
 "explanation": "DISTINCT elimina filas con la misma categoría, ORDER BY las pone en orden alfabético y LIMIT 5 devuelve solo las primeras cinco. Sin DISTINCT habría duplicados; sin LIMIT obtendrías todas las categorías.",
 "fn": "",
 "example": "",
 "base": "tienda",
 "ordered": true,
 "starter": "-- Tu consulta aquí\n",
 "solution": "SELECT DISTINCT categoria\nFROM productos\nORDER BY categoria\nLIMIT 5;",
 "tests": [
  {
   "text": "Con los datos de la práctica",
   "expected": [
    [
     "bebidas"
    ],
    [
     "despensa"
    ],
    [
     "panadería"
    ]
   ]
  },
  {
   "text": "Con nuevos productos y categorías",
   "extra": "INSERT INTO productos VALUES (9,'Bola','deportes',10,20),(10,'Red','deportes',5,15),(11,'Raqueta','tenis',30,5);",
   "expected": [
    [
     "bebidas"
    ],
    [
     "deportes"
    ],
    [
     "despensa"
    ],
    [
     "panadería"
    ],
    [
     "tenis"
    ]
   ]
  }
 ],
 "columns": [
  "categoria"
 ]
},
{
 "id": "los-tres-mas-baratos",
 "since": "2027-01-25",
 "origen": "ia",
 "conceptos": [
  "sql-null",
  "sql-orden"
 ],
 "title": "Los tres más baratos",
 "topic": "Filtros",
 "difficulty": "Fácil",
 "lang": "sql",
 "varianteDe": "sql-contactos",
 "description": "Muestra el nombre y el precio de los tres productos más baratos. Si hay empate en el precio, ordénalos por nombre. Nombra la columna de precio como 'costo'.",
 "hints": [
  "Para ver solo unas pocas filas al final, se usa la palabra clave LIMIT.",
  "Si varios productos cuestan lo mismo, el segundo criterio de ordenamiento decide cuál va primero.",
  "La estructura es: seleccionar columnas, ordenar por precio y luego por nombre, y limitar a 3."
 ],
 "explanation": "LIMIT corta la lista después de ordenar. Si no pones el segundo criterio (nombre), el orden entre productos con el mismo precio es incierto y podría cambiar en cada ejecución.",
 "fn": "",
 "example": "",
 "base": "tienda",
 "ordered": true,
 "starter": "-- Tu consulta aquí\n",
 "solution": "SELECT nombre, precio AS costo\nFROM productos\nORDER BY precio ASC, nombre ASC\nLIMIT 3;",
 "tests": [
  {
   "text": "Con los datos de la práctica",
   "expected": [
    [
     "Arroz",
     4
    ],
    [
     "Pan integral",
     5
    ],
    [
     "Galletas",
     6
    ]
   ]
  },
  {
   "text": "Agregando un producto muy barato",
   "extra": "INSERT INTO productos VALUES (9, 'Sal', 'despensa', 1, 50);",
   "expected": [
    [
     "Sal",
     1
    ],
    [
     "Arroz",
     4
    ],
    [
     "Pan integral",
     5
    ]
   ]
  },
  {
   "text": "Empate de precios al inicio",
   "extra": "UPDATE productos SET precio = 5 WHERE id = 5;",
   "expected": [
    [
     "Arroz",
     5
    ],
    [
     "Pan integral",
     5
    ],
    [
     "Galletas",
     6
    ]
   ]
  }
 ],
 "columns": [
  "nombre",
  "costo"
 ]
},
{
 "id": "compras-despensa-mayores-a-2",
 "since": "2027-01-25",
 "origen": "ia",
 "conceptos": [
  "sql-having",
  "sql-agrupar"
 ],
 "title": "Compras despensa mayores a 2",
 "topic": "Resumir",
 "difficulty": "Media",
 "lang": "sql",
 "varianteDe": "sql-clientes-fieles",
 "description": "Muestra `cliente_id` y la suma de `cantidad` de productos de la categoría `despensa` como `total_unidades`. Solo incluye clientes con total mayor a 2. Ordena por `total_unidades` descendente y luego por `cliente_id` ascendente.",
 "hints": [
  "Une `detalles` con `productos` y `pedidos` para acceder al `cliente_id`.",
  "Filtra por categoría `despensa` antes de agrupar.",
  "Usa HAVING para filtrar por la suma y ORDER BY para el orden final."
 ],
 "explanation": "Se filtran los productos de despensa y se agrupan por cliente. HAVING elimina los totales menores o iguales a 2. El ORDER BY garantiza un orden único combinando la suma y el id.",
 "fn": "",
 "example": "",
 "base": "tienda",
 "ordered": true,
 "starter": "-- Tu consulta aquí\n",
 "solution": "SELECT `pedidos`.`cliente_id`,\n       SUM(`detalles`.`cantidad`) AS total_unidades\nFROM `detalles`\nJOIN `productos` ON `detalles`.`producto_id` = `productos`.`id`\nJOIN `pedidos` ON `detalles`.`pedido_id` = `pedidos`.`id`\nWHERE `productos`.`categoria` = 'despensa'\nGROUP BY `pedidos`.`cliente_id`\nHAVING SUM(`detalles`.`cantidad`) > 2\nORDER BY total_unidades DESC, `pedidos`.`cliente_id`",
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
   "text": "Con más pedidos y cancelaciones",
   "extra": "INSERT INTO pedidos VALUES (8,5,'2027-02-28','entregado'); INSERT INTO detalles VALUES (8,4,3,15);",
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
     5,
     3
    ]
   ]
  }
 ],
 "columns": [
  "cliente_id",
  "total_unidades"
 ]
},
{
 "id": "pedidos-con-despensa-abundante",
 "since": "2027-01-25",
 "origen": "ia",
 "conceptos": [
  "sql-having",
  "sql-agrupar"
 ],
 "title": "Pedidos con despensa abundante",
 "topic": "Resumir",
 "difficulty": "Media",
 "lang": "sql",
 "varianteDe": "sql-clientes-fieles",
 "description": "Muestra el `id` y el `estado` de cada pedido que tenga al menos 3 unidades en total de productos de la categoría `despensa`. Ordena por `id` ascendente. Usa `detalles` y `productos` para contar.",
 "hints": [
  "Necesitas unir las tres tablas para saber qué producto compró cada pedido.",
  "Filtrar por categoría de producto antes de agrupar.",
  "Agrupar por pedido y usar HAVING con SUM para verificar la cantidad total."
 ],
 "explanation": "Si no filtras la categoría antes de agrupar, sumarías productos de otras secciones y el conteo sería incorrecto. HAVING filtra después de sumar.",
 "fn": "",
 "example": "",
 "base": "tienda",
 "ordered": true,
 "starter": "-- Tu consulta aquí\n",
 "solution": "SELECT p.id, p.estado\nFROM pedidos p\nJOIN detalles d ON p.id = d.pedido_id\nJOIN productos pr ON d.producto_id = pr.id\nWHERE pr.categoria = 'despensa'\nGROUP BY p.id, p.estado\nHAVING SUM(d.cantidad) >= 3\nORDER BY p.id;",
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
   "text": "Pedido 4 cumple al igualar la suma",
   "extra": "INSERT INTO detalles VALUES (4,8,2,9);",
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
 ],
 "columns": [
  "id",
  "estado"
 ]
}
]);
