"use strict";
/* Ejercicios de SQL. Corren con SQLite (consultas.js) sobre una base de bases.js:
   - base: "tienda" o "deposito". Se crea de nuevo en cada test
   - ordered: true si el enunciado pide un orden
   - columns: los nombres con que se muestra lo esperado
   - tests: { text, expected }, con las filas esperadas. Además pueden llevar
     extra, el SQL que cambia los datos antes de tu código, y check, la consulta que
     mira cómo quedaron si el ejercicio los cambia. Sin check se compara la última
     tabla que devuelve el código. Los nombres de las columnas no se comparan. */

EXERCISES.push(...[
  {
    id: "sql-economicos", title: "Los más económicos", topic: "Consultas", difficulty: "Fácil", base: "tienda", ordered: true,
    columns: ["nombre", "precio"],
    description: "Muestra el nombre y el precio de los productos que cuestan menos de 10, del más barato al más caro. Si dos cuestan lo mismo, por nombre.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Las columnas van en SELECT, la tabla en FROM y la condición en WHERE.",
      "«Menos de 10» no incluye el 10: es el signo <.",
      "ORDER BY acepta dos columnas: la segunda decide los empates."
    ],
    explanation: "El orden en que se escribe es siempre el mismo: SELECT, FROM, WHERE, ORDER BY. Si falta alguna parte, las demás no cambian de lugar.",
    solution: "SELECT nombre, precio\nFROM productos\nWHERE precio < 10\nORDER BY precio, nombre;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Arroz", 4], ["Pan integral", 5], ["Galletas", 6], ["Té verde", 8], ["Chocolate", 9]] },
      { text: "Con empates, y uno de 10 justos", extra: "INSERT INTO productos VALUES (9, 'Avena', 'despensa', 5, 10), (10, 'Jugo', 'bebidas', 10, 5), (11, 'Zumo', 'bebidas', 4, 1);", expected: [["Arroz", 4], ["Zumo", 4], ["Avena", 5], ["Pan integral", 5], ["Galletas", 6], ["Té verde", 8], ["Chocolate", 9]] }
    ]
  },
  {
    id: "sql-valor-stock", title: "Lo que vale el depósito", topic: "Consultas", difficulty: "Fácil", base: "tienda", ordered: true,
    columns: ["nombre", "valor"],
    description: "Muestra los 3 productos con más dinero en stock. Dos columnas: nombre y valor, que es el precio por las unidades que hay. Del mayor al menor.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "En SELECT puedes multiplicar dos columnas.",
      "Con AS le pones nombre al cálculo, y ese nombre sirve también en ORDER BY.",
      "De mayor a menor es DESC, y LIMIT 3 va al final de todo."
    ],
    explanation: "LIMIT corta cuando las filas ya están ordenadas: por eso da los 3 mayores y no tres cualquiera. Sin ORDER BY, la base puede devolverlas en el orden que quiera. En SQL Server sería SELECT TOP 3.",
    solution: "SELECT nombre, precio * stock AS valor\nFROM productos\nORDER BY valor DESC\nLIMIT 3;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Café", 480], ["Arroz", 400], ["Galletas", 360]] },
      { text: "Si llega un producto nuevo muy caro", extra: "INSERT INTO productos VALUES (9, 'Azafrán', 'despensa', 300, 10);", expected: [["Azafrán", 3000], ["Café", 480], ["Arroz", 400]] },
      { text: "Si se agota el primero", extra: "UPDATE productos SET stock = 0 WHERE nombre = 'Café';", expected: [["Arroz", 400], ["Galletas", 360], ["Chocolate", 270]] }
    ]
  },
  {
    id: "sql-ciudades", title: "¿A qué ciudades vendemos?", topic: "Consultas", difficulty: "Fácil", base: "tienda", ordered: true,
    columns: ["ciudad"],
    description: "Muestra las ciudades donde hay clientes, sin repetir y en orden alfabético.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "La ciudad está en la tabla clientes.",
      "Hay una palabra que va justo después de SELECT y quita las filas repetidas.",
      "Es DISTINCT. Después, ORDER BY ciudad."
    ],
    explanation: "DISTINCT compara la fila entera del resultado. Si agregaras el nombre, volverían a salir todas, porque ya no habría dos iguales.",
    solution: "SELECT DISTINCT ciudad\nFROM clientes\nORDER BY ciudad;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Bogotá"], ["Cusco"], ["Lima"], ["Quito"]] },
      { text: "Con otros datos", extra: "INSERT INTO clientes VALUES (7, 'Eva', 'Arequipa', NULL), (8, 'Tomás', 'Quito', NULL);", expected: [["Arequipa"], ["Bogotá"], ["Cusco"], ["Lima"], ["Quito"]] }
    ]
  },
  {
    id: "sql-reponer", title: "Qué hay que reponer", topic: "Filtros", difficulty: "Fácil", base: "tienda",
    columns: ["nombre", "stock"],
    description: "Muestra el nombre y el stock de los productos con menos de 15 unidades que no sean de panadería. En cualquier orden.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Son dos condiciones que se tienen que cumplir a la vez.",
      "«Distinto de» se escribe <>.",
      "stock < 15 AND categoria <> 'panadería'. El texto va entre comillas simples y con su tilde."
    ],
    explanation: "Un producto con 0 unidades también tiene menos de 15. Los casos extremos de una condición son los que conviene revisar primero.",
    solution: "SELECT nombre, stock\nFROM productos\nWHERE stock < 15\n  AND categoria <> 'panadería';",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Té verde", 0], ["Miel", 12], ["Aceite", 8]] },
      { text: "Con 15 justos, y panadería agotada", extra: "UPDATE productos SET stock = 0 WHERE nombre = 'Galletas'; UPDATE productos SET stock = 15 WHERE nombre = 'Aceite';", expected: [["Té verde", 0], ["Miel", 12]] }
    ]
  },
  {
    id: "sql-contactos", title: "A quién le falta el correo", topic: "Filtros", difficulty: "Fácil", base: "tienda", ordered: true,
    columns: ["nombre", "contacto"],
    description: "Muestra el nombre de cada cliente y su contacto: el correo o, si no tiene, el texto 'pedir correo'. Primero los que no tienen y, dentro de cada parte, por nombre.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "COALESCE(a, b) da el primero que no sea NULL.",
      "correo IS NULL vale 1 si no hay correo y 0 si hay: también se puede usar para ordenar.",
      "ORDER BY correo IS NOT NULL, nombre pone primero los que no tienen, porque 0 va antes que 1."
    ],
    explanation: "En ORDER BY puede ir una condición. En SQL Server, que no la acepta ahí, se escribe CASE WHEN correo IS NULL THEN 0 ELSE 1 END.",
    solution: "SELECT nombre, COALESCE(correo, 'pedir correo') AS contacto\nFROM clientes\nORDER BY correo IS NOT NULL, nombre;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Luis Vega", "pedir correo"], ["Raúl Mena", "pedir correo"], ["Ana Torres", "ana@mail.com"], ["Julia Paz", "julia@mail.com"], ["Marta Ríos", "marta@mail.com"], ["Pedro Sosa", "pedro@mail.com"]] },
      { text: "Con otros datos", extra: "INSERT INTO clientes VALUES (7, 'Bea', 'Lima', NULL), (8, 'Aldo', 'Lima', 'aldo@mail.com');", expected: [["Bea", "pedir correo"], ["Luis Vega", "pedir correo"], ["Raúl Mena", "pedir correo"], ["Aldo", "aldo@mail.com"], ["Ana Torres", "ana@mail.com"], ["Julia Paz", "julia@mail.com"], ["Marta Ríos", "marta@mail.com"], ["Pedro Sosa", "pedro@mail.com"]] }
    ]
  },
  {
    id: "sql-por-vencer", title: "Pallets por vencer", topic: "Filtros", difficulty: "Media", base: "deposito", ordered: true,
    columns: ["codigo", "producto", "vence"],
    description: "Muestra código, producto y fecha de vencimiento de los pallets que vencen entre el 1 de febrero y el 31 de marzo de 2027, con los dos días incluidos, y que ya tienen ubicación. Del que vence antes al que vence después.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Las fechas son textos con formato año-mes-día: se comparan entre comillas, '2027-02-01'.",
      "BETWEEN incluye los dos extremos.",
      "Para «tiene ubicación», IS NOT NULL. Compararla con <> '' no es lo mismo."
    ],
    explanation: "El formato año-mes-día es el único en que el orden del texto coincide con el del tiempo. Con día/mes/año, esta consulta daría cualquier cosa.",
    solution: "SELECT codigo, producto, vence\nFROM pallets\nWHERE vence BETWEEN '2027-02-01' AND '2027-03-31'\n  AND ubicacion IS NOT NULL\nORDER BY vence;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P106", "Desengrasante", "2027-02-10"], ["P103", "Shampoo", "2027-03-01"], ["P101", "Detergente", "2027-03-15"]] },
      { text: "Los días extremos, y uno sin ubicación", extra: "INSERT INTO pallets VALUES ('P200','Cera',5,'2027-02-01','C-01'),('P201','Cera',5,'2027-03-31','C-01'),('P202','Cera',5,'2027-04-01','C-01'),('P203','Cera',5,'2027-02-15',NULL);", expected: [["P200", "Cera", "2027-02-01"], ["P106", "Desengrasante", "2027-02-10"], ["P103", "Shampoo", "2027-03-01"], ["P101", "Detergente", "2027-03-15"], ["P201", "Cera", "2027-03-31"]] }
    ]
  },
  {
    id: "sql-oferta", title: "Los de la oferta", topic: "Filtros", difficulty: "Media", base: "tienda",
    columns: ["nombre", "categoria", "precio"],
    description: "Muestra nombre, categoría y precio de los productos que tienen stock y además cumplen al menos una de estas dos. En cualquier orden.\n\n- Su nombre empieza con A.\n- Son de despensa y cuestan menos de 15.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Son tres condiciones, y una vale para todos: que haya stock.",
      "«Empieza con A» es LIKE 'A%'.",
      "AND va antes que OR. Pon entre paréntesis la parte del OR: stock > 0 AND (... OR (... AND ...))."
    ],
    explanation: "Sin los paréntesis de fuera, el stock solo se comprobaría en una de las dos opciones, y aparecerían productos agotados.",
    solution: "SELECT nombre, categoria, precio\nFROM productos\nWHERE stock > 0\n  AND (nombre LIKE 'A%' OR (categoria = 'despensa' AND precio < 15));",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Arroz", "despensa", 4], ["Aceite", "despensa", 20], ["Chocolate", "despensa", 9]] },
      { text: "Con productos agotados", extra: "UPDATE productos SET stock = 0 WHERE nombre IN ('Arroz', 'Aceite');", expected: [["Chocolate", "despensa", 9]] },
      { text: "Con otros que empiezan con A", extra: "INSERT INTO productos VALUES (9, 'Agua', 'bebidas', 2, 10), (10, 'Alfajor', 'panadería', 3, 0), (11, 'Sal', 'despensa', 15, 5);", expected: [["Arroz", "despensa", 4], ["Aceite", "despensa", 20], ["Chocolate", "despensa", 9], ["Agua", "bebidas", 2]] }
    ]
  },
  {
    id: "sql-por-categoria", title: "Resumen por categoría", topic: "Resumir", difficulty: "Fácil", base: "tienda", ordered: true,
    columns: ["categoria", "cuantos", "promedio"],
    description: "Muestra una fila por categoría, en orden alfabético, con tres columnas: categoria, cuantos productos tiene y su precio promedio, redondeado a 2 decimales.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Una fila por categoría es GROUP BY categoria.",
      "COUNT(*) cuenta los productos del grupo y AVG(precio) da el promedio.",
      "Para redondear, envuelve el promedio: ROUND(AVG(precio), 2)."
    ],
    explanation: "En SELECT van la columna por la que agrupas y las funciones que resumen cada grupo. Nada más: ese es el límite de una consulta agrupada.",
    solution: "SELECT categoria, COUNT(*) AS cuantos, ROUND(AVG(precio), 2) AS promedio\nFROM productos\nGROUP BY categoria\nORDER BY categoria;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["bebidas", 2, 10], ["despensa", 4, 12], ["panadería", 2, 5.5]] },
      { text: "Con otros datos", extra: "INSERT INTO productos VALUES (9, 'Pasta', 'despensa', 3.35, 10), (10, 'Vela', 'hogar', 2, 5);", expected: [["bebidas", 2, 10], ["despensa", 5, 10.27], ["hogar", 1, 2], ["panadería", 2, 5.5]] }
    ]
  },
  {
    id: "sql-clientes-fieles", title: "Clientes que vuelven", topic: "Resumir", difficulty: "Media", base: "tienda",
    columns: ["cliente_id", "pedidos"],
    description: "Muestra cliente_id y cuántos pedidos hizo, solo de quienes tienen 2 o más sin contar los cancelados. En cualquier orden.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Hay dos filtros: uno sobre los pedidos y otro sobre el resultado de contar.",
      "Los cancelados se quitan antes de agrupar, con WHERE.",
      "La cantidad se comprueba después de agrupar, con HAVING COUNT(*) >= 2."
    ],
    explanation: "WHERE mira filas y HAVING mira grupos. Si pusieras el estado en HAVING, la base no sabría de cuál pedido del grupo hablas.",
    solution: "SELECT cliente_id, COUNT(*) AS pedidos\nFROM pedidos\nWHERE estado <> 'cancelado'\nGROUP BY cliente_id\nHAVING COUNT(*) >= 2;",
    tests: [
      { text: "Con los datos de la práctica", expected: [[1, 3]] },
      { text: "Con más pedidos y cancelaciones", extra: "INSERT INTO pedidos VALUES (8, 3, '2027-02-20', 'entregado'), (9, 5, '2027-02-21', 'entregado'), (10, 2, '2027-02-22', 'cancelado'), (11, 4, '2027-02-23', 'pendiente');", expected: [[1, 3], [4, 2], [5, 2]] }
    ]
  },
  {
    id: "sql-ventas-mes", title: "Ventas por mes", topic: "Resumir", difficulty: "Media", base: "tienda", ordered: true,
    columns: ["mes", "pedidos", "clientes"],
    description: "Muestra tres columnas por cada mes: mes (como 2027-01), pedidos y clientes, que es cuántos clientes distintos compraron. No cuentes los cancelados. Del mes más viejo al más nuevo.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "El mes son los primeros 7 caracteres de la fecha: SUBSTR(fecha, 1, 7).",
      "Agrupa por ese mismo cálculo.",
      "Un cliente con dos pedidos cuenta una vez: COUNT(DISTINCT cliente_id)."
    ],
    explanation: "Agrupar por un cálculo es lo que convierte una lista de pedidos en un reporte. En SQL Server, FORMAT(fecha, 'yyyy-MM') da ese mismo mes.",
    solution: "SELECT\n  SUBSTR(fecha, 1, 7) AS mes,\n  COUNT(*) AS pedidos,\n  COUNT(DISTINCT cliente_id) AS clientes\nFROM pedidos\nWHERE estado <> 'cancelado'\nGROUP BY SUBSTR(fecha, 1, 7)\nORDER BY mes;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["2027-01", 3, 2], ["2027-02", 3, 3]] },
      { text: "Con pedidos de otro año", extra: "INSERT INTO pedidos VALUES (8, 3, '2026-12-30', 'entregado'), (9, 3, '2026-12-31', 'entregado'), (10, 2, '2026-02-01', 'entregado');", expected: [["2026-02", 1, 1], ["2026-12", 2, 1], ["2027-01", 3, 2], ["2027-02", 3, 3]] }
    ]
  },
  {
    id: "sql-saldo", title: "El saldo de cada pallet", topic: "Resumir", difficulty: "Difícil", base: "deposito", ordered: true,
    columns: ["pallet", "saldo"],
    description: "La tabla movimientos guarda entradas y salidas de cajas. Muestra pallet y saldo: la suma de sus entradas menos la suma de sus salidas. Solo los que tienen saldo mayor que 30, del mayor al menor. Si empatan, por código.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Todas las cajas son positivas: el tipo dice si suman o restan.",
      "CASE elige un valor por fila: CASE WHEN tipo = 'entrada' THEN cajas ELSE -cajas END.",
      "Pon ese CASE dentro de SUM, agrupa por pallet y filtra con HAVING."
    ],
    explanation: "Un CASE dentro de SUM suma con condiciones. Es de lo más usado en reportes: cada columna puede contar algo distinto de las mismas filas.",
    solution: "SELECT\n  pallet,\n  SUM(CASE WHEN tipo = 'entrada' THEN cajas ELSE -cajas END) AS saldo\nFROM movimientos\nGROUP BY pallet\nHAVING SUM(CASE WHEN tipo = 'entrada' THEN cajas ELSE -cajas END) > 30\nORDER BY saldo DESC, pallet;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P102", 60], ["P105", 48], ["P100", 40], ["P103", 36]] },
      { text: "Con más movimientos, y un empate", extra: "INSERT INTO movimientos VALUES (11, 'P104', 'entrada', 36, '2027-02-03'), (12, 'P102', 'salida', 29, '2027-02-04'), (13, 'P100', 'salida', 10, '2027-02-05');", expected: [["P104", 48], ["P105", 48], ["P103", 36], ["P102", 31]] }
    ]
  },
  {
    id: "sql-pedidos-nombre", title: "Pedidos con nombre", topic: "Unir tablas", difficulty: "Fácil", base: "tienda",
    columns: ["id", "nombre", "ciudad"],
    description: "Muestra el id de cada pedido pendiente, el nombre del cliente y su ciudad. En cualquier orden.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "El nombre y la ciudad están en clientes; el pedido guarda cliente_id.",
      "Se unen con JOIN clientes ON clientes.id = pedidos.cliente_id.",
      "Las dos tablas tienen una columna id: di cuál quieres, como pedidos.id."
    ],
    explanation: "JOIN junta cada pedido con su cliente siguiendo la clave. Escribir la tabla delante de la columna evita el error de «ambigua» cuando las dos la tienen.",
    solution: "SELECT p.id, c.nombre, c.ciudad\nFROM pedidos p\nJOIN clientes c ON c.id = p.cliente_id\nWHERE p.estado = 'pendiente';",
    tests: [
      { text: "Con los datos de la práctica", expected: [[6, "Julia Paz", "Quito"], [7, "Ana Torres", "Lima"]] },
      { text: "Con otros datos", extra: "UPDATE pedidos SET estado = 'pendiente' WHERE id IN (2, 4); UPDATE pedidos SET estado = 'entregado' WHERE id = 6;", expected: [[2, "Luis Vega", "Quito"], [4, "Marta Ríos", "Lima"], [7, "Ana Torres", "Lima"]] }
    ]
  },
  {
    id: "sql-nunca-vendidos", title: "Lo que nadie compró", topic: "Unir tablas", difficulty: "Media", base: "tienda",
    columns: ["nombre"],
    description: "Muestra el nombre de los productos que no aparecen en ningún pedido. En cualquier orden.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Un JOIN común deja solo los que sí se vendieron: es justo lo contrario.",
      "LEFT JOIN conserva todos los productos y pone NULL donde no hay detalle.",
      "Después, WHERE con una columna de detalles IS NULL."
    ],
    explanation: "Buscar lo que falta es la mejor razón para un LEFT JOIN. También se puede con NOT EXISTS, que dice lo mismo casi en palabras.",
    solution: "SELECT p.nombre\nFROM productos p\nLEFT JOIN detalles d ON d.producto_id = p.id\nWHERE d.producto_id IS NULL;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Chocolate"]] },
      { text: "Con otros datos", extra: "INSERT INTO productos VALUES (9, 'Avena', 'despensa', 5, 10); INSERT INTO detalles VALUES (6, 8, 1, 9); DELETE FROM detalles WHERE producto_id = 4;", expected: [["Miel"], ["Avena"]] }
    ]
  },
  {
    id: "sql-lugar-libre", title: "Dónde hay lugar", topic: "Unir tablas", difficulty: "Media", base: "deposito", ordered: true,
    columns: ["codigo", "libres"],
    description: "Muestra el código de cada ubicación y cuántos pallets más caben: su capacidad menos los que ya tiene. Solo las que tienen lugar. Primero las que tienen más y, si empatan, por código.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Una ubicación vacía también tiene lugar: necesitas LEFT JOIN desde ubicaciones.",
      "COUNT(p.codigo) da 0 en una ubicación vacía; COUNT(*) daría 1.",
      "La condición es sobre el resultado del grupo: HAVING u.capacidad - COUNT(p.codigo) > 0."
    ],
    explanation: "La tabla que tiene que salir completa va primero. Si empezaras por pallets, las ubicaciones vacías, que son las que más interesan, no aparecerían.",
    solution: "SELECT u.codigo, u.capacidad - COUNT(p.codigo) AS libres\nFROM ubicaciones u\nLEFT JOIN pallets p ON p.ubicacion = u.codigo\nGROUP BY u.codigo, u.capacidad\nHAVING u.capacidad - COUNT(p.codigo) > 0\nORDER BY libres DESC, u.codigo;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["B-02", 2], ["A-02", 1], ["B-01", 1], ["C-01", 1]] },
      { text: "Con ubicaciones que se llenan y se vacían", extra: "UPDATE pallets SET ubicacion = 'C-01' WHERE codigo = 'P104'; UPDATE pallets SET ubicacion = NULL WHERE ubicacion = 'B-01';", expected: [["B-01", 3], ["B-02", 2], ["A-02", 1]] }
    ]
  },
  {
    id: "sql-total-cliente", title: "Cuánto compró cada cliente", topic: "Unir tablas", difficulty: "Difícil", base: "tienda", ordered: true,
    columns: ["nombre", "total"],
    description: "Muestra el nombre de todos los clientes y su total: la suma de cantidad por precio de sus pedidos, con el precio que está en detalles. No cuentes los pedidos cancelados. Quien no compró nada aparece con 0. Del mayor al menor y, si empatan, por nombre.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Tienen que salir todos: empieza por clientes y usa LEFT JOIN las dos veces.",
      "La condición del estado va en el ON del pedido. En WHERE quitaría a quienes no compraron.",
      "SUM de nada es NULL: COALESCE(SUM(d.cantidad * d.precio), 0). Agrupa por c.id y c.nombre."
    ],
    explanation: "El precio sale de detalles y no de productos: un pedido viejo vale lo que se pagó ese día. Con la condición en el ON, el LEFT JOIN sigue siendo LEFT.",
    solution: "SELECT c.nombre, COALESCE(SUM(d.cantidad * d.precio), 0) AS total\nFROM clientes c\nLEFT JOIN pedidos p\n  ON p.cliente_id = c.id AND p.estado <> 'cancelado'\nLEFT JOIN detalles d ON d.pedido_id = p.id\nGROUP BY c.id, c.nombre\nORDER BY total DESC, c.nombre;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Ana Torres", 119], ["Pedro Sosa", 48], ["Luis Vega", 12], ["Julia Paz", 10], ["Marta Ríos", 0], ["Raúl Mena", 0]] },
      { text: "Con dos personas que se llaman igual", extra: "INSERT INTO clientes VALUES (7, 'Ana Torres', 'Cusco', NULL); INSERT INTO pedidos VALUES (8, 7, '2027-02-20', 'entregado'); INSERT INTO detalles VALUES (8, 5, 1, 4);", expected: [["Ana Torres", 119], ["Pedro Sosa", 48], ["Luis Vega", 12], ["Julia Paz", 10], ["Ana Torres", 4], ["Marta Ríos", 0], ["Raúl Mena", 0]] },
      { text: "Si cambia el precio en la lista, no cambia el total", extra: "UPDATE productos SET precio = 99;", expected: [["Ana Torres", 119], ["Pedro Sosa", 48], ["Luis Vega", 12], ["Julia Paz", 10], ["Marta Ríos", 0], ["Raúl Mena", 0]] }
    ]
  },
  {
    id: "sql-alta", title: "Un cliente nuevo", topic: "Cambiar datos", difficulty: "Fácil", base: "tienda",
    columns: ["id", "nombre", "ciudad", "correo"],
    description: "Agrega a Sofía Luna, de Lima, con el correo sofia@mail.com. No escribas el id: que lo asigne la base.",
    starter: "-- Tu código aquí\n",
    hints: [
      "INSERT INTO clientes (columnas) VALUES (valores).",
      "Nombra tres columnas: nombre, ciudad y correo. Los valores van en ese mismo orden.",
      "Los textos, entre comillas simples."
    ],
    explanation: "Si no nombras el id, la base elige el siguiente. Así dos altas a la vez no pelean por el mismo número.",
    solution: "INSERT INTO clientes (nombre, ciudad, correo)\nVALUES ('Sofía Luna', 'Lima', 'sofia@mail.com');",
    tests: [
      { text: "Queda agregada y los demás no cambian", check: "SELECT * FROM clientes ORDER BY id", expected: [[1, "Ana Torres", "Lima", "ana@mail.com"], [2, "Luis Vega", "Quito", null], [3, "Marta Ríos", "Lima", "marta@mail.com"], [4, "Pedro Sosa", "Bogotá", "pedro@mail.com"], [5, "Julia Paz", "Quito", "julia@mail.com"], [6, "Raúl Mena", "Cusco", null], [7, "Sofía Luna", "Lima", "sofia@mail.com"]] },
      { text: "Con otros clientes ya cargados", extra: "INSERT INTO clientes VALUES (20, 'Eva', 'Quito', NULL);", check: "SELECT * FROM clientes ORDER BY id", expected: [[1, "Ana Torres", "Lima", "ana@mail.com"], [2, "Luis Vega", "Quito", null], [3, "Marta Ríos", "Lima", "marta@mail.com"], [4, "Pedro Sosa", "Bogotá", "pedro@mail.com"], [5, "Julia Paz", "Quito", "julia@mail.com"], [6, "Raúl Mena", "Cusco", null], [20, "Eva", "Quito", null], [21, "Sofía Luna", "Lima", "sofia@mail.com"]] }
    ]
  },
  {
    id: "sql-aumento", title: "Subir precios", topic: "Cambiar datos", difficulty: "Fácil", base: "tienda",
    columns: ["nombre", "precio"],
    description: "Sube un 10 % el precio de los productos de despensa que cuestan menos de 15. Los demás no cambian.",
    starter: "-- Tu código aquí\n",
    hints: [
      "Es un UPDATE con SET y WHERE.",
      "El precio nuevo sale del anterior: precio * 1.1.",
      "Antes de cambiar, prueba el WHERE con un SELECT: tienen que salir solo el Arroz y el Chocolate."
    ],
    explanation: "SET parte del precio que cada fila tenía antes del cambio, así que una sola sentencia da un resultado distinto para cada producto. El WHERE es lo que evita aumentar toda la tabla: escríbelo siempre primero en tu cabeza.",
    solution: "UPDATE productos\nSET precio = precio * 1.1\nWHERE categoria = 'despensa'\n  AND precio < 15;",
    tests: [
      { text: "Suben solo los que corresponden", check: "SELECT nombre, precio FROM productos ORDER BY id", expected: [["Café", 12], ["Té verde", 8], ["Pan integral", 5], ["Miel", 15], ["Arroz", 4.4], ["Galletas", 6], ["Aceite", 20], ["Chocolate", 9.9]] },
      { text: "Con otros datos", extra: "INSERT INTO productos VALUES (9, 'Sal', 'despensa', 10, 5), (10, 'Agua', 'bebidas', 2, 5);", check: "SELECT nombre, precio FROM productos ORDER BY id", expected: [["Café", 12], ["Té verde", 8], ["Pan integral", 5], ["Miel", 15], ["Arroz", 4.4], ["Galletas", 6], ["Aceite", 20], ["Chocolate", 9.9], ["Sal", 11], ["Agua", 2]] }
    ]
  },
  {
    id: "sql-cancelados", title: "Borrar los cancelados", topic: "Cambiar datos", difficulty: "Media", base: "tienda",
    columns: ["id", "estado", "detalles", "en_total"],
    description: "Borra los pedidos cancelados y también sus detalles. Lo demás tiene que quedar igual.",
    starter: "-- Tu código aquí\n",
    hints: [
      "La base no deja borrar un pedido que todavía tiene detalles: empieza por ellos.",
      "Los detalles no guardan el estado. Hay que buscar qué pedidos están cancelados.",
      "DELETE FROM detalles WHERE pedido_id IN (SELECT id FROM pedidos WHERE estado = 'cancelado'). Después, los pedidos."
    ],
    explanation: "Una consulta dentro de otra puede dar la lista para un IN. Escribir el 4 a mano funcionaría hoy; con la subconsulta funciona siempre.",
    solution: "DELETE FROM detalles\nWHERE pedido_id IN (\n  SELECT id FROM pedidos WHERE estado = 'cancelado'\n);\n\nDELETE FROM pedidos\nWHERE estado = 'cancelado';",
    tests: [
      { text: "Se va el pedido 4 con su detalle", check: "SELECT p.id, p.estado, COUNT(d.producto_id) AS detalles, (SELECT COUNT(*) FROM detalles) AS en_total FROM pedidos p LEFT JOIN detalles d ON d.pedido_id = p.id GROUP BY p.id, p.estado ORDER BY p.id", expected: [[1, "entregado", 2, 11], [2, "entregado", 1, 11], [3, "entregado", 2, 11], [5, "entregado", 3, 11], [6, "pendiente", 1, 11], [7, "pendiente", 2, 11]] },
      { text: "Con más cancelados", extra: "UPDATE pedidos SET estado = 'cancelado' WHERE id IN (1, 6);", check: "SELECT p.id, p.estado, COUNT(d.producto_id) AS detalles, (SELECT COUNT(*) FROM detalles) AS en_total FROM pedidos p LEFT JOIN detalles d ON d.pedido_id = p.id GROUP BY p.id, p.estado ORDER BY p.id", expected: [[2, "entregado", 1, 8], [3, "entregado", 2, 8], [5, "entregado", 3, 8], [7, "pendiente", 2, 8]] },
      { text: "Sin ninguno cancelado, no borra nada", extra: "UPDATE pedidos SET estado = 'pendiente' WHERE id = 4;", check: "SELECT p.id, p.estado, COUNT(d.producto_id) AS detalles, (SELECT COUNT(*) FROM detalles) AS en_total FROM pedidos p LEFT JOIN detalles d ON d.pedido_id = p.id GROUP BY p.id, p.estado ORDER BY p.id", expected: [[1, "entregado", 2, 12], [2, "entregado", 1, 12], [3, "entregado", 2, 12], [4, "pendiente", 1, 12], [5, "entregado", 3, 12], [6, "pendiente", 1, 12], [7, "pendiente", 2, 12]] }
    ]
  },
  {
    id: "sql-salida", title: "Una salida de mercadería", topic: "Cambiar datos", difficulty: "Media", base: "deposito",
    columns: ["codigo", "cajas", "tipo", "movidas", "fecha"],
    description: "Salen 15 cajas del pallet P102. En una sola transacción: descuéntalas del pallet y agrega el movimiento, de tipo 'salida', con 15 cajas y fecha '2027-02-20'. Confírmala al final.",
    starter: "-- Tu código aquí\n",
    hints: [
      "Son dos sentencias entre BEGIN y COMMIT, cada una con su punto y coma.",
      "Primero UPDATE pallets SET cajas = cajas - 15 con su WHERE.",
      "Después INSERT INTO movimientos (pallet, tipo, cajas, fecha) VALUES (...)."
    ],
    explanation: "Las cajas y el movimiento dicen lo mismo de dos formas. Si se guarda uno sin el otro, el depósito no cierra, y nadie sabrá cuál estaba bien.",
    solution: "BEGIN;\n\nUPDATE pallets\nSET cajas = cajas - 15\nWHERE codigo = 'P102';\n\nINSERT INTO movimientos (pallet, tipo, cajas, fecha)\nVALUES ('P102', 'salida', 15, '2027-02-20');\n\nCOMMIT;",
    tests: [
      { text: "Descuenta y registra", check: "SELECT p.codigo, p.cajas, m.tipo, m.cajas AS movidas, m.fecha FROM pallets p LEFT JOIN movimientos m ON m.pallet = p.codigo AND m.fecha > '2027-02-01' WHERE p.codigo IN ('P102', 'P103') ORDER BY p.codigo", expected: [["P102", 45, "salida", 15, "2027-02-20"], ["P103", 36, null, null, null]] },
      { text: "Con otra cantidad de cajas", extra: "UPDATE pallets SET cajas = 100 WHERE codigo = 'P102';", check: "SELECT p.codigo, p.cajas, m.tipo, m.cajas AS movidas, m.fecha FROM pallets p LEFT JOIN movimientos m ON m.pallet = p.codigo AND m.fecha > '2027-02-01' WHERE p.codigo IN ('P102', 'P103') ORDER BY p.codigo", expected: [["P102", 85, "salida", 15, "2027-02-20"], ["P103", 36, null, null, null]] }
    ]
  },
  {
    id: "sql-sobre-promedio", title: "Más caros que el promedio", topic: "Subconsultas", difficulty: "Fácil", base: "tienda", ordered: true,
    columns: ["nombre", "categoria", "precio"],
    description: "Muestra el nombre, la categoría y el precio de los productos que cuestan más que el promedio de todos los productos. Del más caro al más barato.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "El promedio sale de otra consulta completa, entre paréntesis.",
      "WHERE precio > (SELECT AVG(precio) FROM productos).",
      "Escribir el número a mano no sirve: cambia con cada producto nuevo."
    ],
    explanation: "La subconsulta se calcula en el momento. Por eso la respuesta sigue bien cuando cambian los precios, y un número copiado a mano no.",
    solution: "SELECT nombre, categoria, precio\nFROM productos\nWHERE precio > (SELECT AVG(precio) FROM productos)\nORDER BY precio DESC;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Aceite", "despensa", 20], ["Miel", "despensa", 15], ["Café", "bebidas", 12]] },
      { text: "Si llega un producto muy caro, el promedio sube", extra: "INSERT INTO productos VALUES (9, 'Azafrán', 'despensa', 90, 3);", expected: [["Azafrán", "despensa", 90], ["Aceite", "despensa", 20]] }
    ]
  },
  {
    id: "sql-semaforo", title: "El semáforo de vencimientos", topic: "Subconsultas", difficulty: "Fácil", base: "deposito", ordered: true,
    columns: ["codigo", "vence", "aviso"],
    description: "Muestra el código de cada pallet, su fecha de vencimiento y una columna aviso. Hoy es '2027-03-01'. Del que vence antes al que vence después.\n\n- `vencido` si su fecha ya pasó.\n- `pronto` si vence hoy o en marzo de 2027.\n- `bien` en los demás casos.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "CASE WHEN condición THEN valor ... ELSE valor END.",
      "Se queda con la primera condición que se cumple: empieza por los vencidos.",
      "vence < '2027-03-01' es vencido. Después, vence < '2027-04-01' ya es pronto, porque los anteriores no llegan hasta ahí."
    ],
    explanation: "Como CASE revisa en orden, la segunda condición no necesita repetir que no está vencido. En un sistema real, la fecha de hoy la daría la base.",
    solution: "SELECT\n  codigo,\n  vence,\n  CASE\n    WHEN vence < '2027-03-01' THEN 'vencido'\n    WHEN vence < '2027-04-01' THEN 'pronto'\n    ELSE 'bien'\n  END AS aviso\nFROM pallets\nORDER BY vence;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P106", "2027-02-10", "vencido"], ["P103", "2027-03-01", "pronto"], ["P101", "2027-03-15", "pronto"], ["P100", "2027-06-30", "bien"], ["P105", "2027-09-20", "bien"], ["P104", "2027-12-05", "bien"], ["P102", "2028-01-10", "bien"]] },
      { text: "Con los días justos", extra: "INSERT INTO pallets VALUES ('P200','Cera',5,'2027-02-28',NULL),('P201','Cera',5,'2027-03-31',NULL),('P202','Cera',5,'2027-04-01',NULL);", expected: [["P106", "2027-02-10", "vencido"], ["P200", "2027-02-28", "vencido"], ["P103", "2027-03-01", "pronto"], ["P101", "2027-03-15", "pronto"], ["P201", "2027-03-31", "pronto"], ["P202", "2027-04-01", "bien"], ["P100", "2027-06-30", "bien"], ["P105", "2027-09-20", "bien"], ["P104", "2027-12-05", "bien"], ["P102", "2028-01-10", "bien"]] }
    ]
  },
  {
    id: "sql-vacias", title: "Ubicaciones sin nada", topic: "Subconsultas", difficulty: "Media", base: "deposito",
    columns: ["codigo", "pasillo"],
    description: "Muestra el código y el pasillo de las ubicaciones que no tienen ningún pallet. En cualquier orden. Cuidado: hay pallets sin ubicación.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Con NOT IN, un solo NULL en la lista hace que no salga nada.",
      "NOT EXISTS pregunta fila por fila y no tiene ese problema.",
      "WHERE NOT EXISTS (SELECT 1 FROM pallets p WHERE p.ubicacion = u.codigo)."
    ],
    explanation: "«No sé dónde está el P104» no permite asegurar que un lugar esté vacío: así razona NOT IN. NOT EXISTS solo busca un pallet en ese lugar.",
    solution: "SELECT u.codigo, u.pasillo\nFROM ubicaciones u\nWHERE NOT EXISTS (\n  SELECT 1 FROM pallets p WHERE p.ubicacion = u.codigo\n);",
    tests: [
      { text: "Con los datos de la práctica", expected: [["C-01", "C"]] },
      { text: "Con otros datos", extra: "UPDATE pallets SET ubicacion = NULL WHERE ubicacion = 'A-02'; INSERT INTO ubicaciones VALUES ('D-01', 'D', 4);", expected: [["A-02", "A"], ["C-01", "C"], ["D-01", "D"]] }
    ]
  },
  {
    id: "sql-parte-total", title: "Cuánto pesa cada categoría", topic: "Ventanas", difficulty: "Media", base: "tienda", ordered: true,
    columns: ["categoria", "valor", "parte"],
    description: "Muestra cada categoría, el valor de su stock (la suma de precio por unidades) y qué parte es del total de la tienda, en porcentaje, redondeado a 1 decimal. De mayor a menor valor.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Primero arma un resumen por categoría en un WITH: categoria y SUM(precio * stock) AS valor.",
      "Después, SUM(valor) OVER () da el total sin perder las filas.",
      "El porcentaje es ROUND(100.0 * valor / SUM(valor) OVER (), 1)."
    ],
    explanation: "La ventana suma las filas del resumen, que son una por categoría. En dos pasos se lee fácil: primero agrupar, después comparar con el total.",
    solution: "WITH resumen AS (\n  SELECT categoria, SUM(precio * stock) AS valor\n  FROM productos\n  GROUP BY categoria\n)\nSELECT\n  categoria,\n  valor,\n  ROUND(100.0 * valor / SUM(valor) OVER (), 1) AS parte\nFROM resumen\nORDER BY valor DESC;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["despensa", 1010, 51.1], ["panadería", 485, 24.6], ["bebidas", 480, 24.3]] },
      { text: "Con otros datos", extra: "INSERT INTO productos VALUES (9, 'Vela', 'hogar', 10, 100); UPDATE productos SET stock = 0 WHERE nombre = 'Café';", expected: [["despensa", 1010, 40.5], ["hogar", 1000, 40.1], ["panadería", 485, 19.4], ["bebidas", 0, 0]] }
    ]
  },
  {
    id: "sql-acumulado", title: "El stock día por día", topic: "Ventanas", difficulty: "Media", base: "deposito", ordered: true,
    columns: ["pallet", "fecha", "tipo", "saldo"],
    description: "Muestra los movimientos del pallet P100, P103 y P106 con cuatro columnas: pallet, fecha, tipo y saldo. El saldo es cuántas cajas tiene ese pallet después de cada movimiento: las entradas suman y las salidas restan. Ordena por pallet y, dentro de cada uno, por el id del movimiento.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "CASE WHEN tipo = 'entrada' THEN cajas ELSE -cajas END da la cantidad con su signo.",
      "Para acumular: SUM(...) OVER (ORDER BY id).",
      "Cada pallet lleva su cuenta: agrega PARTITION BY pallet dentro de OVER."
    ],
    explanation: "PARTITION BY hace que la suma empiece de cero en cada pallet, y ORDER BY, que vaya acumulando. Es exactamente el saldo de una cuenta bancaria.",
    solution: "SELECT\n  pallet,\n  fecha,\n  tipo,\n  SUM(CASE WHEN tipo = 'entrada' THEN cajas ELSE -cajas END)\n    OVER (PARTITION BY pallet ORDER BY id) AS saldo\nFROM movimientos\nWHERE pallet IN ('P100', 'P103', 'P106')\nORDER BY pallet, id;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P100", "2027-01-04", "entrada", 50], ["P100", "2027-01-12", "salida", 40], ["P103", "2027-01-11", "entrada", 48], ["P103", "2027-01-20", "salida", 36], ["P106", "2027-01-26", "entrada", 45], ["P106", "2027-02-01", "salida", 30]] },
      { text: "Con dos movimientos el mismo día", extra: "INSERT INTO movimientos VALUES (11, 'P100', 'salida', 5, '2027-02-03'), (12, 'P100', 'entrada', 20, '2027-02-03');", expected: [["P100", "2027-01-04", "entrada", 50], ["P100", "2027-01-12", "salida", 40], ["P100", "2027-02-03", "salida", 35], ["P100", "2027-02-03", "entrada", 55], ["P103", "2027-01-11", "entrada", 48], ["P103", "2027-01-20", "salida", 36], ["P106", "2027-01-26", "entrada", 45], ["P106", "2027-02-01", "salida", 30]] }
    ]
  },
  {
    id: "sql-mas-caro", title: "El más caro de cada categoría", topic: "Ventanas", difficulty: "Difícil", base: "tienda", ordered: true,
    columns: ["categoria", "nombre", "precio"],
    description: "Muestra la categoría, el nombre y el precio del producto más caro de cada categoría. Si hay empate, salen todos los empatados. En orden de categoría y, si empatan, por nombre.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Hace falta un ranking dentro de cada categoría: PARTITION BY categoria ORDER BY precio DESC.",
      "ROW_NUMBER elegiría a uno solo de los empatados. RANK les da a todos el 1.",
      "WHERE no puede usar una ventana: calcula el puesto en un WITH y filtra fuera."
    ],
    explanation: "«El mejor de cada grupo» es una de las preguntas más comunes. MAX da el precio, pero no a quién pertenece; con RANK tienes la fila completa.",
    solution: "WITH puestos AS (\n  SELECT\n    categoria,\n    nombre,\n    precio,\n    RANK() OVER (\n      PARTITION BY categoria\n      ORDER BY precio DESC\n    ) AS puesto\n  FROM productos\n)\nSELECT categoria, nombre, precio\nFROM puestos\nWHERE puesto = 1\nORDER BY categoria, nombre;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["bebidas", "Café", 12], ["despensa", "Aceite", 20], ["panadería", "Galletas", 6]] },
      { text: "Con un empate", extra: "INSERT INTO productos VALUES (9, 'Budín', 'panadería', 6, 5), (10, 'Vela', 'hogar', 3, 5);", expected: [["bebidas", "Café", 12], ["despensa", "Aceite", 20], ["hogar", "Vela", 3], ["panadería", "Budín", 6], ["panadería", "Galletas", 6]] }
    ]
  },
  {
    id: "sql-proveedores", title: "La tabla de proveedores", topic: "Crear tablas", difficulty: "Fácil", base: "tienda",
    columns: ["nombre", "ciudad"],
    description: "Crea la tabla proveedores con estas columnas, en este orden.\n\n- `id`: entero, clave primaria.\n- `nombre`: texto obligatorio, que no se puede repetir.\n- `ciudad`: texto obligatorio.\n- `activo`: entero obligatorio. Si no se da, vale 1.",
    starter: "-- Tu código aquí\n",
    hints: [
      "CREATE TABLE proveedores (columna TIPO reglas, ...).",
      "Obligatorio es NOT NULL y sin repetidos, UNIQUE. Las dos van después del tipo.",
      "El valor por defecto: activo INTEGER NOT NULL DEFAULT 1."
    ],
    explanation: "Cada regla evita un problema que después hay que perseguir: proveedores sin nombre, cargados dos veces o con un estado que nadie puso.",
    solution: "CREATE TABLE proveedores (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL UNIQUE,\n  ciudad TEXT NOT NULL,\n  activo INTEGER NOT NULL DEFAULT 1\n);",
    tests: [
      { text: "Tiene esas columnas", check: "SELECT name, CASE WHEN type LIKE '%INT%' THEN 'entero' ELSE 'texto' END AS tipo, pk FROM pragma_table_info('proveedores')", expected: [["id", "entero", 1], ["nombre", "texto", 0], ["ciudad", "texto", 0], ["activo", "entero", 0]] },
      { text: "Completa el id y el activo", check: "INSERT INTO proveedores (nombre, ciudad) VALUES ('Andes', 'Lima'), ('Sur', 'Cusco'); SELECT * FROM proveedores ORDER BY id", expected: [[1, "Andes", "Lima", 1], [2, "Sur", "Cusco", 1]] },
      { text: "Rechaza lo repetido y lo que falta", check: "INSERT OR IGNORE INTO proveedores (nombre, ciudad) VALUES ('Andes', 'Lima'), ('Andes', 'Quito'), (NULL, 'Lima'), ('Norte', NULL); SELECT nombre, ciudad FROM proveedores", expected: [["Andes", "Lima"]] }
    ]
  },
  {
    id: "sql-compras", title: "Compras a proveedores", topic: "Crear tablas", difficulty: "Media", base: "tienda",
    columns: ["compra_id", "producto_id", "cantidad"],
    description: "Crea las tablas compras y compras_detalle. Las relaciones tienen que estar cuidadas por la base.\n\n- compras: `id` clave primaria y `fecha`, texto obligatorio.\n- compras_detalle: `compra_id` apunta a compras, `producto_id` apunta a productos y `cantidad`, un entero mayor que 0. Las tres son obligatorias, y un producto aparece una sola vez en cada compra.",
    starter: "-- Tu código aquí\n",
    hints: [
      "Crea primero compras: la otra la necesita.",
      "compra_id INTEGER NOT NULL REFERENCES compras(id). Igual para producto_id.",
      "CHECK (cantidad > 0) en la columna y, al final, PRIMARY KEY (compra_id, producto_id)."
    ],
    explanation: "Una clave de dos columnas dice justo lo que hace falta: la pareja no se repite, aunque cada parte sí. Es la forma de toda tabla que une a otras dos.",
    solution: "CREATE TABLE compras (\n  id INTEGER PRIMARY KEY,\n  fecha TEXT NOT NULL\n);\n\nCREATE TABLE compras_detalle (\n  compra_id INTEGER NOT NULL REFERENCES compras(id),\n  producto_id INTEGER NOT NULL REFERENCES productos(id),\n  cantidad INTEGER NOT NULL CHECK (cantidad > 0),\n  PRIMARY KEY (compra_id, producto_id)\n);",
    tests: [
      { text: "Los vínculos apuntan a las tablas correctas", check: "SELECT \"from\" AS columna, \"table\" AS tabla FROM pragma_foreign_key_list('compras_detalle') ORDER BY 1", expected: [["compra_id", "compras"], ["producto_id", "productos"]] },
      { text: "Guarda una compra con dos productos", check: "INSERT INTO compras VALUES (1, '2027-03-01'); INSERT INTO compras_detalle (compra_id, producto_id, cantidad) VALUES (1, 1, 10), (1, 3, 5); SELECT d.compra_id, p.nombre, d.cantidad FROM compras_detalle d JOIN productos p ON p.id = d.producto_id ORDER BY p.id", expected: [[1, "Café", 10], [1, "Pan integral", 5]] },
      { text: "Rechaza repetidos, ceros y vacíos", check: "INSERT INTO compras VALUES (1, '2027-03-01'), (2, '2027-03-02'); INSERT OR IGNORE INTO compras_detalle (compra_id, producto_id, cantidad) VALUES (1, 1, 10), (1, 1, 3), (1, 2, 0), (1, 4, -2), (2, 1, 7), (2, 3, NULL); SELECT compra_id, producto_id, cantidad FROM compras_detalle ORDER BY 1, 2", expected: [[1, 1, 10], [2, 1, 7]] }
    ]
  },
  {
    id: "sql-etiquetas", title: "Etiquetas para imprimir", topic: "Textos y fechas", difficulty: "Fácil", base: "tienda", ordered: true,
    columns: ["etiqueta"],
    description: "Muestra una columna con la etiqueta de cada producto con stock: las tres primeras letras del nombre en mayúsculas, un guion y el id. Por ejemplo, `CAF-1`. Ordena por id.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "SUBSTR(nombre, 1, 3) toma las tres primeras letras.",
      "UPPER va por fuera: UPPER(SUBSTR(...)).",
      "Los trozos se unen con ||, y el número se convierte solo en texto."
    ],
    explanation: "Las funciones se leen de dentro hacia fuera: primero el trozo y después las mayúsculas. En SQL Server se uniría con CONCAT, porque + no acepta mezclar un texto con un número.",
    solution: "SELECT UPPER(SUBSTR(nombre, 1, 3)) || '-' || id AS etiqueta\nFROM productos\nWHERE stock > 0\nORDER BY id;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["CAF-1"], ["PAN-3"], ["MIE-4"], ["ARR-5"], ["GAL-6"], ["ACE-7"], ["CHO-8"]] },
      { text: "Con otros datos", extra: "INSERT INTO productos VALUES (12, 'Sal', 'despensa', 2, 9), (13, 'uva', 'frutas', 3, 9), (14, 'Kiwi', 'frutas', 3, 0);", expected: [["CAF-1"], ["PAN-3"], ["MIE-4"], ["ARR-5"], ["GAL-6"], ["ACE-7"], ["CHO-8"], ["SAL-12"], ["UVA-13"]] }
    ]
  },
  {
    id: "sql-dias-para-vencer", title: "Cuántos días quedan", topic: "Textos y fechas", difficulty: "Media", base: "deposito", ordered: true,
    columns: ["codigo", "producto", "dias"],
    description: "Hoy es '2027-03-01'. Muestra el código, el producto y cuántos días faltan para que venza cada pallet que todavía no venció. Los que vencen hoy cuentan, con 0 días. Primero los más urgentes.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "julianday convierte una fecha en un número de días: restando dos, tienes la diferencia.",
      "CAST(julianday(vence) - julianday('2027-03-01') AS INTEGER) da un entero.",
      "El filtro no necesita la cuenta: WHERE vence >= '2027-03-01'."
    ],
    explanation: "La cuenta va en SELECT y el filtro compara la columna sola: así la base puede usar un índice. En SQL Server sería DATEDIFF(day, '2027-03-01', vence).",
    solution: "SELECT\n  codigo,\n  producto,\n  CAST(julianday(vence) - julianday('2027-03-01') AS INTEGER) AS dias\nFROM pallets\nWHERE vence >= '2027-03-01'\nORDER BY vence;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P103", "Shampoo", 0], ["P101", "Detergente", 14], ["P100", "Detergente", 121], ["P105", "Shampoo", 203], ["P104", "Cera", 279], ["P102", "Cera", 315]] },
      { text: "Con uno que venció ayer y otro mañana", extra: "INSERT INTO pallets VALUES ('P200','Cera',5,'2027-02-28',NULL),('P201','Cera',5,'2027-03-02',NULL);", expected: [["P103", "Shampoo", 0], ["P201", "Cera", 1], ["P101", "Detergente", 14], ["P100", "Detergente", 121], ["P105", "Shampoo", 203], ["P104", "Cera", 279], ["P102", "Cera", 315]] }
    ]
  },
  {
    id: "sql-pais", title: "Una columna más", topic: "Cambiar tablas", difficulty: "Fácil", base: "tienda",
    columns: ["nombre", "pais"],
    description: "Agrega a clientes la columna `pais`, un texto obligatorio que vale 'Perú' si no se dice otra cosa. Después corrige a los clientes de Quito, que son de 'Ecuador', y a los de Bogotá, de 'Colombia'.",
    starter: "-- Tu código aquí\n",
    hints: [
      "ALTER TABLE clientes ADD COLUMN pais TEXT ... con sus dos reglas.",
      "Las filas que ya existen reciben el valor de DEFAULT.",
      "Después, un UPDATE con su WHERE por cada país."
    ],
    explanation: "El DEFAULT resuelve las filas viejas y las que lleguen sin ese dato. Sin él, la base rechazaría una columna obligatoria en una tabla con filas.",
    solution: "ALTER TABLE clientes\nADD COLUMN pais TEXT NOT NULL DEFAULT 'Perú';\n\nUPDATE clientes SET pais = 'Ecuador'\nWHERE ciudad = 'Quito';\n\nUPDATE clientes SET pais = 'Colombia'\nWHERE ciudad = 'Bogotá';",
    tests: [
      { text: "Cada uno con su país", check: "SELECT nombre, pais FROM clientes ORDER BY id", expected: [["Ana Torres", "Perú"], ["Luis Vega", "Ecuador"], ["Marta Ríos", "Perú"], ["Pedro Sosa", "Colombia"], ["Julia Paz", "Ecuador"], ["Raúl Mena", "Perú"]] },
      { text: "Con más clientes", extra: "INSERT INTO clientes VALUES (7,'Eva Sol','Quito',NULL),(8,'Teo Paz','Bogotá',NULL);", check: "SELECT nombre, pais FROM clientes ORDER BY id", expected: [["Ana Torres", "Perú"], ["Luis Vega", "Ecuador"], ["Marta Ríos", "Perú"], ["Pedro Sosa", "Colombia"], ["Julia Paz", "Ecuador"], ["Raúl Mena", "Perú"], ["Eva Sol", "Ecuador"], ["Teo Paz", "Colombia"]] },
      { text: "Uno nuevo recibe el país por defecto", check: "INSERT INTO clientes (nombre, ciudad) VALUES ('Nadia', 'Tacna'); SELECT nombre, pais FROM clientes WHERE nombre = 'Nadia'", expected: [["Nadia", "Perú"]] }
    ]
  },
  {
    id: "sql-separar-categorias", title: "Las categorías, aparte", topic: "Cambiar tablas", difficulty: "Difícil", base: "tienda",
    columns: ["columna", "tabla"],
    description: "La categoría se repite como texto en cada producto. Sepárala:\n\n- Crea la tabla categorias, con `id` clave primaria y `nombre`, texto obligatorio que no se repite.\n- Llénala con las categorías que hay en productos, en orden alfabético.\n- Agrega a productos la columna `categoria_id`, que apunta a categorias, y complétala.",
    starter: "-- Tu código aquí\n",
    hints: [
      "Un INSERT puede tomar sus filas de una consulta: INSERT INTO categorias (nombre) SELECT DISTINCT categoria FROM productos ORDER BY categoria;",
      "ALTER TABLE productos ADD COLUMN categoria_id INTEGER REFERENCES categorias(id);",
      "Para completarla, un UPDATE con una subconsulta: SET categoria_id = (SELECT c.id FROM categorias c WHERE c.nombre = productos.categoria)."
    ],
    explanation: "Es el orden de casi toda migración: crear, copiar y relacionar. La columna vieja se borra al final, cuando ya nadie la usa.",
    solution: "CREATE TABLE categorias (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL UNIQUE\n);\n\nINSERT INTO categorias (nombre)\nSELECT DISTINCT categoria FROM productos\nORDER BY categoria;\n\nALTER TABLE productos\nADD COLUMN categoria_id INTEGER REFERENCES categorias(id);\n\nUPDATE productos\nSET categoria_id = (\n  SELECT c.id FROM categorias c\n  WHERE c.nombre = productos.categoria\n);",
    tests: [
      { text: "Cada producto encuentra su categoría", check: "SELECT p.nombre, c.nombre AS categoria FROM productos p JOIN categorias c ON c.id = p.categoria_id ORDER BY p.id", expected: [["Café", "bebidas"], ["Té verde", "bebidas"], ["Pan integral", "panadería"], ["Miel", "despensa"], ["Arroz", "despensa"], ["Galletas", "panadería"], ["Aceite", "despensa"], ["Chocolate", "despensa"]] },
      { text: "Con una categoría nueva", extra: "INSERT INTO productos VALUES (9, 'Vela', 'hogar', 3, 5);", check: "SELECT p.nombre, c.nombre AS categoria FROM productos p JOIN categorias c ON c.id = p.categoria_id ORDER BY p.id", expected: [["Café", "bebidas"], ["Té verde", "bebidas"], ["Pan integral", "panadería"], ["Miel", "despensa"], ["Arroz", "despensa"], ["Galletas", "panadería"], ["Aceite", "despensa"], ["Chocolate", "despensa"], ["Vela", "hogar"]] },
      { text: "La tabla no tiene repetidas", check: "SELECT id, nombre FROM categorias ORDER BY id", expected: [[1, "bebidas"], [2, "despensa"], [3, "panadería"]] },
      { text: "La columna apunta a categorias", check: "SELECT \"from\" AS columna, \"table\" AS tabla FROM pragma_foreign_key_list('productos')", expected: [["categoria_id", "categorias"]] }
    ]
  },
  {
    id: "sql-favoritos", title: "Los favoritos de cada cliente", topic: "Diseñar", difficulty: "Media", base: "tienda",
    columns: ["columna", "tabla"],
    description: "Un cliente puede tener varios productos favoritos, y un producto puede ser el favorito de varios clientes. Crea la tabla favoritos con `cliente_id` y `producto_id`, los dos obligatorios y cuidados por la base, y `desde`, un texto obligatorio. La misma pareja no se puede repetir. Después guarda, con fecha '2027-03-01', que a Marta Ríos (3) le gustan el Café (1) y la Miel (4).",
    starter: "-- Tu código aquí\n",
    hints: [
      "Muchos con muchos pide una tabla en el medio, con una fila por pareja.",
      "cliente_id INTEGER NOT NULL REFERENCES clientes(id), y lo mismo con producto_id.",
      "La clave son las dos juntas: PRIMARY KEY (cliente_id, producto_id)."
    ],
    explanation: "La clave doble impide marcar dos veces lo mismo, y las referencias, marcar algo que no existe. Los datos de la relación, como la fecha, también van en esta tabla.",
    solution: "CREATE TABLE favoritos (\n  cliente_id INTEGER NOT NULL REFERENCES clientes(id),\n  producto_id INTEGER NOT NULL REFERENCES productos(id),\n  desde TEXT NOT NULL,\n  PRIMARY KEY (cliente_id, producto_id)\n);\n\nINSERT INTO favoritos VALUES\n  (3, 1, '2027-03-01'),\n  (3, 4, '2027-03-01');",
    tests: [
      { text: "Los favoritos de Marta", check: "SELECT c.nombre, p.nombre AS producto, f.desde FROM favoritos f JOIN clientes c ON c.id = f.cliente_id JOIN productos p ON p.id = f.producto_id ORDER BY 1, 2", expected: [["Marta Ríos", "Café", "2027-03-01"], ["Marta Ríos", "Miel", "2027-03-01"]] },
      { text: "No acepta la misma pareja", check: "INSERT OR IGNORE INTO favoritos (cliente_id, producto_id, desde) VALUES (3, 1, '2027-04-01'), (1, 1, '2027-04-01'); SELECT cliente_id, producto_id FROM favoritos ORDER BY 1, 2", expected: [[1, 1], [3, 1], [3, 4]] },
      { text: "Los vínculos están cuidados", check: "SELECT \"from\" AS columna, \"table\" AS tabla FROM pragma_foreign_key_list('favoritos') ORDER BY 1", expected: [["cliente_id", "clientes"], ["producto_id", "productos"]] }
    ]
  },
  {
    id: "sql-agenda", title: "Una sola lista", topic: "Unir de otras formas", difficulty: "Fácil", base: "deposito", ordered: true,
    columns: ["codigo", "motivo"],
    description: "Arma una sola lista con lo que hay que revisar, en dos columnas: el código y el motivo. Entran los pallets sin ubicación, con el motivo 'sin lugar', y los que tienen menos de 25 cajas, con 'pocas cajas'. Si un pallet cumple las dos, sale dos veces. Ordena por código y después por motivo.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Son dos consultas con dos columnas cada una. El motivo es un texto fijo: SELECT codigo, 'sin lugar' FROM ...",
      "UNION ALL pone una debajo de la otra.",
      "El ORDER BY va una sola vez, al final de todo: ORDER BY codigo, motivo."
    ],
    explanation: "Aquí UNION daría lo mismo, porque no hay dos filas iguales. UNION ALL dice la intención: no quiero que se quite nada.",
    solution: "SELECT codigo, 'sin lugar' AS motivo\nFROM pallets\nWHERE ubicacion IS NULL\nUNION ALL\nSELECT codigo, 'pocas cajas'\nFROM pallets\nWHERE cajas < 25\nORDER BY codigo, motivo;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P101", "pocas cajas"], ["P104", "pocas cajas"], ["P104", "sin lugar"]] },
      { text: "Con otros datos", extra: "INSERT INTO pallets VALUES ('P050','Cera',25,'2027-09-01',NULL),('P051','Cera',3,'2027-09-01','C-01');", expected: [["P050", "sin lugar"], ["P051", "pocas cajas"], ["P101", "pocas cajas"], ["P104", "pocas cajas"], ["P104", "sin lugar"]] }
    ]
  },
  {
    id: "sql-mismo-lugar", title: "Pallets que comparten lugar", topic: "Unir de otras formas", difficulty: "Media", base: "deposito", ordered: true,
    columns: ["uno", "otro", "ubicacion"],
    description: "Muestra las parejas de pallets que están en la misma ubicación: los dos códigos y la ubicación. Cada pareja una sola vez, con el código menor primero. Ordena por el primer código y después por el segundo.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Une pallets consigo misma, con dos alias: FROM pallets a JOIN pallets b.",
      "La condición es que coincida la ubicación: b.ubicacion = a.ubicacion.",
      "AND a.codigo < b.codigo evita repetir la pareja y que uno se empareje consigo mismo."
    ],
    explanation: "Los que no tienen ubicación no aparecen: NULL no es igual a NULL. Aquí es justo lo que hace falta.",
    solution: "SELECT a.codigo AS uno, b.codigo AS otro, a.ubicacion\nFROM pallets a\nJOIN pallets b\n  ON b.ubicacion = a.ubicacion\n  AND a.codigo < b.codigo\nORDER BY uno, otro;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["P100", "P101", "A-01"], ["P102", "P103", "B-01"]] },
      { text: "Con tres en el mismo lugar", extra: "INSERT INTO pallets VALUES ('P090','Cera',5,'2027-09-01','B-01'),('P200','Cera',5,'2027-09-01',NULL),('P201','Cera',5,'2027-09-01',NULL);", expected: [["P090", "P102", "B-01"], ["P090", "P103", "B-01"], ["P100", "P101", "A-01"], ["P102", "P103", "B-01"]] }
    ]
  },
  {
    id: "sql-dejaron-de-comprar", title: "Dejaron de comprar", topic: "Unir de otras formas", difficulty: "Media", base: "tienda", ordered: true,
    columns: ["nombre"],
    description: "Muestra el nombre de los clientes que hicieron algún pedido en enero de 2027 y ninguno en febrero de 2027. En orden alfabético.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Son dos listas de cliente_id: los de enero y los de febrero.",
      "EXCEPT deja los que están en la primera y no en la segunda.",
      "Pon esa resta dentro de un IN: WHERE id IN (SELECT ... EXCEPT SELECT ...)."
    ],
    explanation: "También se puede con EXISTS y NOT EXISTS. EXCEPT cuenta la pregunta casi con las mismas palabras: los de enero, menos los de febrero.",
    solution: "SELECT nombre\nFROM clientes\nWHERE id IN (\n  SELECT cliente_id FROM pedidos\n  WHERE fecha >= '2027-01-01' AND fecha < '2027-02-01'\n  EXCEPT\n  SELECT cliente_id FROM pedidos\n  WHERE fecha >= '2027-02-01' AND fecha < '2027-03-01'\n)\nORDER BY nombre;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Luis Vega"]] },
      { text: "Con otros datos", extra: "INSERT INTO pedidos VALUES (8, 6, '2027-01-31', 'entregado'), (9, 2, '2027-02-28', 'entregado'), (10, 6, '2027-03-01', 'entregado'), (11, 5, '2026-12-31', 'entregado');", expected: [["Raúl Mena"]] }
    ]
  },
  {
    id: "sql-vista-saldo", title: "Una vista del depósito", topic: "Vistas y reglas", difficulty: "Media", base: "deposito",
    columns: ["type"],
    description: "Crea la vista ocupacion con una fila por ubicación: `codigo`, `capacidad`, `usados` (cuántos pallets tiene) y `libres`. Las vacías también tienen que salir.",
    starter: "-- Tu código aquí\n",
    hints: [
      "CREATE VIEW ocupacion AS y, a continuación, la consulta.",
      "Para no perder las vacías: LEFT JOIN de ubicaciones a pallets.",
      "COUNT(p.codigo) cuenta 0 en las vacías; COUNT(*) contaría 1."
    ],
    explanation: "Desde ahora, cualquiera pregunta SELECT * FROM ocupacion WHERE libres > 0 sin saber cómo se calcula. Y siempre está al día, porque la vista no guarda nada.",
    solution: "CREATE VIEW ocupacion AS\nSELECT\n  u.codigo,\n  u.capacidad,\n  COUNT(p.codigo) AS usados,\n  u.capacidad - COUNT(p.codigo) AS libres\nFROM ubicaciones u\nLEFT JOIN pallets p ON p.ubicacion = u.codigo\nGROUP BY u.codigo;",
    tests: [
      { text: "Una fila por ubicación", check: "SELECT codigo, capacidad, usados, libres FROM ocupacion ORDER BY codigo", expected: [["A-01", 2, 2, 0], ["A-02", 2, 1, 1], ["B-01", 3, 2, 1], ["B-02", 3, 1, 2], ["C-01", 1, 0, 1]] },
      { text: "Se actualiza sola", check: "UPDATE pallets SET ubicacion = 'C-01' WHERE codigo = 'P104'; SELECT codigo, capacidad, usados, libres FROM ocupacion WHERE codigo = 'C-01'", expected: [["C-01", 1, 1, 0]] },
      { text: "Es una vista, no una tabla", check: "SELECT type FROM sqlite_master WHERE name = 'ocupacion'", expected: [["view"]] }
    ]
  },
  {
    id: "sql-reglas-reserva", title: "Reservas con reglas", topic: "Vistas y reglas", difficulty: "Media", base: "deposito",
    columns: ["columna", "tabla"],
    description: "Crea la tabla reservas y deja que la base cuide sus reglas:\n\n- `id`: clave primaria.\n- `pallet`: obligatorio, apunta al código de pallets.\n- `cajas`: entero obligatorio, entre 1 y 100.\n- `estado`: texto obligatorio, solo 'abierta' o 'cerrada'. Si no se dice, 'abierta'.",
    starter: "-- Tu código aquí\n",
    hints: [
      "CHECK (cajas BETWEEN 1 AND 100) va en la misma columna.",
      "Para una lista de valores: CHECK (estado IN ('abierta', 'cerrada')).",
      "Si pallets usa codigo como clave, la referencia es REFERENCES pallets(codigo)."
    ],
    explanation: "Una lista corta y fija entra en un CHECK. Si las opciones cambian a menudo o tienen datos propios, conviene otra tabla.",
    solution: "CREATE TABLE reservas (\n  id INTEGER PRIMARY KEY,\n  pallet TEXT NOT NULL REFERENCES pallets(codigo),\n  cajas INTEGER NOT NULL CHECK (cajas BETWEEN 1 AND 100),\n  estado TEXT NOT NULL DEFAULT 'abierta'\n    CHECK (estado IN ('abierta', 'cerrada'))\n);",
    tests: [
      { text: "Completa el estado", check: "INSERT INTO reservas (pallet, cajas) VALUES ('P100', 5); SELECT id, pallet, cajas, estado FROM reservas", expected: [[1, "P100", 5, "abierta"]] },
      { text: "Rechaza cantidades imposibles", check: "INSERT OR IGNORE INTO reservas (pallet, cajas) VALUES ('P100', 0); INSERT OR IGNORE INTO reservas (pallet, cajas) VALUES ('P100', 101); INSERT OR IGNORE INTO reservas (pallet, cajas) VALUES ('P100', 100); INSERT OR IGNORE INTO reservas (pallet, cajas) VALUES ('P100', 1); SELECT cajas FROM reservas ORDER BY 1", expected: [[1], [100]] },
      { text: "Rechaza otros estados", check: "INSERT OR IGNORE INTO reservas (pallet, cajas, estado) VALUES ('P100', 5, 'perdida'); INSERT OR IGNORE INTO reservas (pallet, cajas, estado) VALUES ('P101', 5, 'cerrada'); SELECT pallet, estado FROM reservas", expected: [["P101", "cerrada"]] },
      { text: "Apunta a pallets", check: "SELECT \"from\" AS columna, \"table\" AS tabla FROM pragma_foreign_key_list('reservas')", expected: [["pallet", "pallets"]] }
    ]
  },
  {
    id: "sql-mas-que-bebidas", title: "Más caro que cualquier bebida", topic: "Comparar con todos", difficulty: "Media",
    base: "tienda",
    ordered: true,
    columns: ["nombre","precio"],
    description: "Muestra el nombre y el precio de los productos que cuestan más que **todas** las bebidas, del más caro al más barato. Si no hubiera ninguna bebida, muestra todos los productos.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "Costar más que todas es costar más que la más cara.",
      "Una subconsulta con MAX(precio) y WHERE categoria = 'bebidas' da ese precio.",
      "Sin bebidas, MAX da NULL y no queda ninguna fila. COALESCE(…, 0) le pone un valor."
    ],
    explanation: "En SQL Server lo escribirías con > ALL, que ya acepta la lista vacía. Con MAX hay que pensar en ese caso: comparar con NULL nunca es cierto y la consulta quedaría vacía sin avisar.",
    solution: "SELECT nombre, precio\nFROM productos\nWHERE precio > COALESCE((\n  SELECT MAX(precio) FROM productos WHERE categoria = 'bebidas'\n), 0)\nORDER BY precio DESC;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Aceite",20],["Miel",15]] },
      { text: "Con una bebida más cara", extra: "INSERT INTO productos VALUES (9, 'Vino', 'bebidas', 18, 5), (10, 'Queso', 'despensa', 18, 5), (11, 'Jamón', 'despensa', 30, 5);", expected: [["Jamón",30],["Aceite",20]] },
      { text: "Sin bebidas", extra: "DELETE FROM detalles; DELETE FROM productos WHERE categoria <> 'panadería';", expected: [["Galletas",6],["Pan integral",5]] }
    ]
  },
  {
    id: "sql-solo-entregados", title: "Con todo entregado", topic: "Comparar con todos", difficulty: "Difícil",
    base: "tienda",
    ordered: true,
    columns: ["nombre","pedidos"],
    description: "Muestra los clientes que tienen por lo menos un pedido y **todos** entregados: su nombre y cuántos pedidos tienen, por nombre. Quien tenga alguno pendiente o cancelado no aparece, y quien no tenga pedidos tampoco.",
    starter: "-- Tu consulta aquí\n",
    hints: [
      "«Todos entregados» se dice al revés: no existe uno que no esté entregado.",
      "NOT EXISTS (SELECT 1 FROM pedidos x WHERE x.cliente_id = c.id AND x.estado <> 'entregado').",
      "Un JOIN con pedidos deja fuera a quien no tiene ninguno, y con GROUP BY los cuenta."
    ],
    explanation: "SQL sabe preguntar «existe alguno», no «son todos». La vuelta es siempre la misma: buscar el que rompería la regla y pedir que no exista.",
    solution: "SELECT c.nombre, COUNT(*) AS pedidos\nFROM clientes c\nJOIN pedidos p ON p.cliente_id = c.id\nWHERE NOT EXISTS (\n  SELECT 1 FROM pedidos x\n  WHERE x.cliente_id = c.id AND x.estado <> 'entregado'\n)\nGROUP BY c.id, c.nombre\nORDER BY c.nombre;",
    tests: [
      { text: "Con los datos de la práctica", expected: [["Luis Vega",1],["Pedro Sosa",1]] },
      { text: "Con más pedidos", extra: "INSERT INTO pedidos VALUES (8, 2, '2027-03-01', 'entregado'), (9, 4, '2027-03-02', 'pendiente'), (10, 6, '2027-03-03', 'entregado');", expected: [["Luis Vega",2],["Raúl Mena",1]] }
    ]
  },
  {
    id: "sql-cliente-nuevo", title: "Un cliente nuevo y su número", topic: "Ids automáticos y cascadas", difficulty: "Fácil",
    base: "tienda",
    columns: ["id","nombre","ciudad","correo"],
    description: "Agrega a la clienta Eva Luna, de Lima, sin correo. No elijas tú su id: deja que lo ponga la base. La misma sentencia tiene que devolver el `id` que le tocó.",
    starter: "-- Tu código aquí\n",
    hints: [
      "Nombra solo las columnas que das: INSERT INTO clientes (nombre, ciudad).",
      "La columna id es INTEGER PRIMARY KEY: si no la nombras, se completa sola. correo queda en NULL.",
      "RETURNING id, al final, muestra la fila recién creada."
    ],
    rules: [{ type: "require", pattern: "RETURNING", message: "Pide el id con RETURNING." }, { type: "forbid", pattern: "MAX\\s*\\(", message: "No calcules el id: lo pone la base." }],
    explanation: "Con RETURNING el número llega en la misma respuesta. Buscarlo después con MAX(id) puede darte el de otra persona que guardó un instante más tarde.",
    solution: "INSERT INTO clientes (nombre, ciudad)\nVALUES ('Eva Luna', 'Lima')\nRETURNING id;",
    tests: [
      { text: "Queda guardada", check: "SELECT id, nombre, ciudad, correo FROM clientes WHERE nombre = 'Eva Luna'", expected: [[7,"Eva Luna","Lima",null]] },
      { text: "Con otros clientes, otro número", extra: "INSERT INTO clientes VALUES (20, 'Zoe Paz', 'Quito', NULL);", check: "SELECT id, nombre, ciudad, correo FROM clientes WHERE nombre = 'Eva Luna'", expected: [[21,"Eva Luna","Lima",null]] },
      { text: "No cambia a los demás", check: "SELECT COUNT(*), COUNT(correo), SUM(id), 0 FROM clientes", expected: [[7,4,28,0]] }
    ]
  },
  {
    id: "sql-borrar-en-cadena", title: "Qué se borra con cada cosa", topic: "Ids automáticos y cascadas", difficulty: "Media",
    base: "tienda",
    columns: ["id","dato"],
    description: "Crea tres tablas para una app de tareas:\n\n- `personas`: `id` (clave primaria) y `nombre`, obligatorio.\n- `listas`: `id` (clave primaria), `nombre` obligatorio y `persona_id`, que apunta a personas. Al borrar la persona, la lista queda, sin dueño.\n- `tareas`: `id` (clave primaria), `texto` obligatorio y `lista_id`, obligatorio, que apunta a listas. Al borrar la lista, se borran sus tareas.",
    starter: "-- Tu código aquí\n",
    hints: [
      "La regla va después de la referencia: REFERENCES listas(id) ON DELETE CASCADE.",
      "Para que la lista quede sin dueño: ON DELETE SET NULL. Esa columna no puede ser NOT NULL.",
      "Crea primero la tabla a la que apuntan las otras."
    ],
    explanation: "Una tarea no es nada sin su lista, así que se va con ella. Una lista puede pasar a otra persona, así que espera. La regla se escribe una vez y vale para todos los programas que usen la base.",
    solution: "CREATE TABLE personas (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\n\nCREATE TABLE listas (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  persona_id INTEGER REFERENCES personas(id) ON DELETE SET NULL\n);\n\nCREATE TABLE tareas (\n  id INTEGER PRIMARY KEY,\n  texto TEXT NOT NULL,\n  lista_id INTEGER NOT NULL REFERENCES listas(id) ON DELETE CASCADE\n);",
    tests: [
      { text: "Los ids se completan solos", check: "INSERT INTO personas (nombre) VALUES ('Ana'), ('Luis'); SELECT id, nombre FROM personas", expected: [[1,"Ana"],[2,"Luis"]] },
      { text: "Al borrar una persona, su lista queda sin dueño", check: "INSERT INTO personas (nombre) VALUES ('Ana'); INSERT INTO listas (nombre, persona_id) VALUES ('Casa', 1); DELETE FROM personas; SELECT id, persona_id FROM listas", expected: [[1,null]] },
      { text: "Al borrar una lista, se van sus tareas", check: "INSERT INTO listas (nombre) VALUES ('Casa'), ('Viaje'); INSERT INTO tareas (texto, lista_id) VALUES ('pan', 1), ('mapa', 2), ('sal', 1); DELETE FROM listas WHERE id = 1; SELECT id, texto FROM tareas", expected: [[2,"mapa"]] },
      { text: "Rechaza una tarea sin lista", check: "INSERT OR IGNORE INTO tareas (texto, lista_id) VALUES ('suelta', NULL); INSERT OR IGNORE INTO listas (nombre) VALUES (NULL); SELECT (SELECT COUNT(*) FROM tareas), (SELECT COUNT(*) FROM listas)", expected: [[0,0]] }
    ]
  },
  {
    id: "sql-vista-publica", title: "Vista de mínimo privilegio", topic: "Usuarios y permisos", difficulty: "Media", base: "tienda",
    conceptos: ["sql-vistas", "sql-case"],
    description: "Un equipo de soporte necesita consultar clientes sin ver sus correos completos. Crea una vista llamada `clientes_publico` sobre `clientes` con las columnas `id`, `nombre`, `ciudad` y `correo_oculto`: si `correo` es `NULL`, deja `NULL`; si tiene valor, muestra solo la primera letra, `***`, y el dominio desde `@` (por ejemplo `a***@mail.com`).",
    starter: "-- Crea la vista clientes_publico\n",
    hints: [
      "Usa CREATE VIEW clientes_publico AS SELECT ... FROM clientes;.",
      "Para enmascarar el correo: substr(correo, 1, 1) || '***' || substr(correo, instr(correo, '@')).",
      "Envuelve esa expresión en CASE WHEN correo IS NULL THEN NULL ELSE ... END AS correo_oculto."
    ],
    explanation: "Exponer vistas con columnas filtradas o enmascaradas aplica el principio de mínimo privilegio: cada rol consulta solo los datos que necesita sin acceder a información sensible completa.",
    solution: "CREATE VIEW clientes_publico AS\nSELECT\n  id,\n  nombre,\n  ciudad,\n  CASE\n    WHEN correo IS NULL THEN NULL\n    ELSE substr(correo, 1, 1) || '***' || substr(correo, instr(correo, '@'))\n  END AS correo_oculto\nFROM clientes;",
    tests: [
      { text: "Expone solo id, nombre, ciudad y correo_oculto enmascarado", check: "SELECT id, nombre, ciudad, correo_oculto FROM clientes_publico ORDER BY id", expected: [[1, "Ana Torres", "Lima", "a***@mail.com"], [2, "Luis Vega", "Quito", null], [3, "Marta Ríos", "Lima", "m***@mail.com"], [4, "Pedro Sosa", "Bogotá", "p***@mail.com"], [5, "Julia Paz", "Quito", "j***@mail.com"], [6, "Raúl Mena", "Cusco", null]] },
      { text: "Es una vista real y refleja nuevos clientes automáticamente", check: "INSERT INTO clientes (nombre, ciudad, correo) VALUES ('Nora Gil', 'Cali', 'nora@demo.org'); SELECT correo_oculto FROM clientes_publico WHERE nombre = 'Nora Gil'", expected: [["n***@demo.org"]] },
      { text: "Se guardó como vista en sqlite_master", check: "SELECT type FROM sqlite_master WHERE name = 'clientes_publico'", expected: [["view"]] }
    ]
  }
].map(e => ({ ...e, lang: "sql", fn: "", example: "" })));
