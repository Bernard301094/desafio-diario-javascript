// Crea en Appwrite la base de datos y las tablas que usa la app.
// Necesita en .env: APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID y APPWRITE_API_KEY.
// Se puede repetir: lo que ya existe no se toca.
import { existsSync } from "node:fs";
import { Client, Permission, Role, TablesDB } from "node-appwrite";
import { TABLES } from "./tablas.mjs";

if (existsSync(".env")) process.loadEnvFile(".env");
const { APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY, APPWRITE_DATABASE_ID = "desafio" } = process.env;
if (!APPWRITE_ENDPOINT || !APPWRITE_PROJECT_ID || !APPWRITE_API_KEY) {
  console.error("✗ Faltan APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID o APPWRITE_API_KEY en .env");
  process.exit(1);
}
const client = new Client().setEndpoint(APPWRITE_ENDPOINT.trim().replace(/\/+$/, "")).setProject(APPWRITE_PROJECT_ID.trim()).setKey(APPWRITE_API_KEY.trim());
const db = new TablesDB(client);
const databaseId = APPWRITE_DATABASE_ID.trim();

// Primero se busca: el plan gratuito admite una sola base de datos y, al llegar
// al límite, Appwrite rechaza el intento de crearla aunque ya sea la misma.
async function create(label, find, action) {
  try {
    await find();
    console.log("• " + label + ": ya existía, no se cambió");
    return;
  } catch (error) {
    if (error.code !== 404) fail(label, error);
  }
  try {
    await action();
    console.log("✓ " + label + ": creada");
  } catch (error) {
    fail(label, error);
  }
}
function fail(label, error) {
  console.error("✗ " + label + ": " + error.message);
  process.exit(1);
}

await create("Base de datos " + databaseId, () => db.get({ databaseId }), () => db.create({ databaseId, name: "Desafío Diario" }));
for (const table of TABLES) {
  await create("Tabla " + table.id, () => db.getTable({ databaseId, tableId: table.id }), () => db.createTable({
    databaseId, tableId: table.id, name: table.name,
    // Cualquier persona con sesión puede crear filas; leerlas y cambiarlas
    // depende de los permisos de cada fila, que la app da solo a su dueño.
    permissions: table.privada ? [] : [Permission.create(Role.users())],
    rowSecurity: !table.privada, columns: table.columns, indexes: table.indexes
  }));
}
console.log("\nListo. Ya puedes borrar APPWRITE_API_KEY de .env y eliminar la clave en la consola.");
