"use strict";
/* Las bases de datos de los ejercicios y lecciones de SQL. Cada vez que se ejecuta una
   consulta se crean de nuevo: nada de lo que hagas las estropea. De aquí salen también
   las tablas que se ven y los nombres que sugiere el editor. */

const BASES = {
  tienda: {
    clientes: {
      columnas: "id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, ciudad TEXT NOT NULL, correo TEXT",
      filas: [
        [1, "Ana Torres", "Lima", "ana@mail.com"], [2, "Luis Vega", "Quito", null], [3, "Marta Ríos", "Lima", "marta@mail.com"],
        [4, "Pedro Sosa", "Bogotá", "pedro@mail.com"], [5, "Julia Paz", "Quito", "julia@mail.com"], [6, "Raúl Mena", "Cusco", null]
      ]
    },
    productos: {
      columnas: "id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, categoria TEXT NOT NULL, precio REAL NOT NULL, stock INTEGER NOT NULL",
      filas: [
        [1, "Café", "bebidas", 12, 40], [2, "Té verde", "bebidas", 8, 0], [3, "Pan integral", "panadería", 5, 25], [4, "Miel", "despensa", 15, 12],
        [5, "Arroz", "despensa", 4, 100], [6, "Galletas", "panadería", 6, 60], [7, "Aceite", "despensa", 20, 8], [8, "Chocolate", "despensa", 9, 30]
      ]
    },
    pedidos: {
      columnas: "id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL REFERENCES clientes(id), fecha TEXT NOT NULL, estado TEXT NOT NULL",
      filas: [
        [1, 1, "2027-01-05", "entregado"], [2, 2, "2027-01-08", "entregado"], [3, 1, "2027-01-20", "entregado"], [4, 3, "2027-02-02", "cancelado"],
        [5, 4, "2027-02-10", "entregado"], [6, 5, "2027-02-11", "pendiente"], [7, 1, "2027-02-15", "pendiente"]
      ]
    },
    detalles: {
      columnas: "pedido_id INTEGER NOT NULL REFERENCES pedidos(id), producto_id INTEGER NOT NULL REFERENCES productos(id), cantidad INTEGER NOT NULL, precio REAL NOT NULL",
      filas: [[1, 1, 2, 12], [1, 3, 1, 5], [2, 5, 3, 4], [3, 4, 1, 14], [3, 6, 4, 6], [4, 7, 1, 20], [5, 1, 1, 12], [5, 5, 5, 4], [5, 2, 2, 8], [6, 3, 2, 5], [7, 7, 2, 20], [7, 1, 1, 12]]
    }
  },
  deposito: {
    ubicaciones: {
      columnas: "codigo TEXT PRIMARY KEY, pasillo TEXT NOT NULL, capacidad INTEGER NOT NULL",
      filas: [["A-01", "A", 2], ["A-02", "A", 2], ["B-01", "B", 3], ["B-02", "B", 3], ["C-01", "C", 1]]
    },
    pallets: {
      columnas: "codigo TEXT PRIMARY KEY, producto TEXT NOT NULL, cajas INTEGER NOT NULL CHECK (cajas >= 0), vence TEXT NOT NULL, ubicacion TEXT REFERENCES ubicaciones(codigo)",
      filas: [
        ["P100", "Detergente", 40, "2027-06-30", "A-01"], ["P101", "Detergente", 24, "2027-03-15", "A-01"], ["P102", "Cera", 60, "2028-01-10", "B-01"],
        ["P103", "Shampoo", 36, "2027-03-01", "B-01"], ["P104", "Cera", 12, "2027-12-05", null], ["P105", "Shampoo", 48, "2027-09-20", "A-02"],
        ["P106", "Desengrasante", 30, "2027-02-10", "B-02"]
      ]
    },
    movimientos: {
      columnas: "id INTEGER PRIMARY KEY, pallet TEXT NOT NULL REFERENCES pallets(codigo), tipo TEXT NOT NULL, cajas INTEGER NOT NULL, fecha TEXT NOT NULL",
      filas: [
        [1, "P100", "entrada", 50, "2027-01-04"], [2, "P101", "entrada", 24, "2027-01-05"], [3, "P102", "entrada", 60, "2027-01-10"], [4, "P103", "entrada", 48, "2027-01-11"],
        [5, "P100", "salida", 10, "2027-01-12"], [6, "P103", "salida", 12, "2027-01-20"], [7, "P104", "entrada", 12, "2027-01-22"], [8, "P105", "entrada", 48, "2027-01-25"],
        [9, "P106", "entrada", 45, "2027-01-26"], [10, "P106", "salida", 15, "2027-02-01"]
      ]
    }
  },
  libre: {}
};

// Los nombres de las columnas de una tabla. Las comas dentro de paréntesis no separan.
const columnNames = table => table.columnas.split(/,\s*(?![^(]*\))/).map(c => c.split(" ")[0]);
const sqlValue = v => (v === null ? "NULL" : typeof v === "number" ? String(v) : "'" + v.replace(/'/g, "''") + "'");
const baseToSql = name => Object.entries(BASES[name] || {}).map(([table, { columnas, filas }]) =>
  "CREATE TABLE " + table + " (" + columnas + ");\nINSERT INTO " + table + " VALUES " + filas.map(f => "(" + f.map(sqlValue).join(", ") + ")").join(", ") + ";").join("\n");
