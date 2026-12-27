// Definición de las tablas de Appwrite. La usan scripts/crear-tablas.mjs y la
// documentación (docs/appwrite.md); los nombres deben coincidir con nube.js.
const id = (key, size) => ({ key, type: "varchar", size, required: true });
const text = (key, size) => ({ key, type: "varchar", size, required: false });
const code = key => ({ key, type: "mediumtext", required: false });
const number = key => ({ key, type: "integer", required: false });
const flag = key => ({ key, type: "boolean", required: false });
const byUser = [{ key: "por_usuario", type: "key", attributes: ["userId"] }];

export const TABLES = [
  {
    id: "perfil", name: "Perfil", indexes: byUser,
    columns: [id("userId", 36), number("ejecuciones"), code("temas"), code("logros"), { key: "editadoEn", type: "datetime", required: false }]
  },
  {
    id: "desafios", name: "Desafíos diarios", indexes: byUser,
    columns: [
      id("userId", 36), id("fecha", 10), text("ejercicioId", 64), flag("completado"), text("titulo", 200),
      code("codigo"), number("pistas"), { key: "editadoEn", type: "datetime", required: false }
    ]
  },
  {
    id: "ejercicios", name: "Ejercicios", indexes: byUser,
    columns: [
      id("userId", 36), id("ejercicioId", 64), text("resueltoEl", 10), flag("sinPistas"), flag("primerIntento"), flag("dominado"),
      number("ejecuciones"), code("codigo"), number("pistas"),
      text("repasoEl", 10), number("repasoPaso"), code("repasoCodigo"), number("repasoPistas"), number("repasoEjecuciones"),
      { key: "editadoEn", type: "datetime", required: false }
    ]
  },
  // Las del tutor (funciones/tutor). privada: ningún usuario puede leerlas ni
  // escribirlas; solo la función.
  { id: "ia_uso", name: "IA: uso", privada: true, indexes: [], columns: [number("pedidos"), number("hasta")] },
  { id: "ia_cache", name: "IA: respuestas", privada: true, indexes: [], columns: [code("respuesta")] }
];
