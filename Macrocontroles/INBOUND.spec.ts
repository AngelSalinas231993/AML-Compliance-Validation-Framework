import { test } from "@playwright/test";
import * as XLSX from "xlsx";

// Importación de TODAS tus reglas unitarias
import { validateLISTAS } from "../03_rules/validateListas";
import { validateIBCO } from "../03_rules/validateESCALA";
import { validateCURP } from "../03_rules/validateCURP";
import { validateRFC } from "../03_rules/validateRFC";
import { validateEDD } from "../03_rules/validateDOCS";
import { validateSCREENING } from "../03_rules/validate1stSCREENING";

interface ClienteRow {
  [key: string]: unknown;
}

test("Macro control AML: consolidar resultados de todas las reglas", () => {
  // 1️⃣ Leer archivo Excel
  const workbook = XLSX.readFile("01_data/EDD.xlsx");
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rawData = XLSX.utils.sheet_to_json<ClienteRow>(sheet, { defval: "" });

  // 2️⃣ Normalizar encabezados
  const data = rawData.map(row => {
    const normalized: ClienteRow = {};
    for (const key in row) {
      const cleanKey = key.toLowerCase().replace(/\s+/g, "_").trim();
      normalized[cleanKey] = row[key];
    }
    return normalized;
  });

  console.log("=== MACRO CONTROL AML ===");

  // 3️⃣ Ejecutar TODAS las reglas por cliente con manejo de errores
  for (const row of data) {
    const nombre = row["nombre"] || "Sin nombre";
    const tipo = row["tipo_de_cliente"] || "N/A";

    let screeningPrevio = "Error";
    let screeningListasValor = "";
    let screeningListas = "Error";
    let ibcoValor = "";
    let ibco = "Error";
    let curp = "Error";
    let rfc = "Error";
    let docs = "Error";

   // Screening previo
try {
  screeningPrevio = String(validateSCREENING(String(row["screening_previo"])));
} catch {}

// Screening vs listas
try {
  screeningListasValor = row["screening_vs_listas"]?.toString().trim() || "";
  screeningListas = String(validateLISTAS(screeningListasValor));
} catch {}

// Escalado a IBCO
try {
  ibcoValor = row["escalado_a_ibco"]?.toString().trim() || "";
  ibco = String(validateIBCO(ibcoValor));
} catch {}

// CURP
try {
  curp = String(validateCURP(String(row["curp"])));
} catch {}

// RFC
try {
  rfc = String(validateRFC(String(row["rfc"])));
} catch {}

// Documentos / EDD
try {
  docs = String(validateEDD(String(row["expediente_completo"])));
} catch {}


// 4️⃣ Imprimir resultados consolidados
console.log(
  `Cliente: ${row["nombre"]} | Tipo: ${row["tipo"]} | Screening previo: ${screeningPrevio} | Screening vs listas: "${screeningListasValor}" | Resultado listas: ${screeningListas} | Escalado a IBCO: "${ibcoValor}" | Resultado IBCO: ${ibco} | CURP: ${curp} | RFC: ${rfc} | Documentos: ${docs}`
);
  }
});

