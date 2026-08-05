import { test } from "@playwright/test";
import * as XLSX from "xlsx";

// 1. Importación de tus 3 reglas desde 03_rules (usando export default)
import {declaredScenarioRule} from "../03_rules/validateScenarios";
import {validateEscalamientoCompliance} from "../03_rules/validate.ESCACOMPLY";
import {validateScenarioStatus} from "../03_rules/validateSTATUS";

interface TxRow {
  [key: string]: unknown;
}

test("Macro control AML: Transacciones", () => {
  // 1️⃣ Leer archivo Excel con las transacciones
  const workbook = XLSX.readFile("01_data/Transacciones.xlsx");
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rawData = XLSX.utils.sheet_to_json<TxRow>(sheet, { defval: "" });

  // 2️⃣ Normalizar encabezados (quitar espacios, minúsculas)
  const data = rawData.map((row) => {
    const normalized: TxRow = {};
    for (const key in row) {
      const cleanKey = key.toLowerCase().replace(/\s+/g, "_").trim();
      normalized[cleanKey] = row[key];
    }
    return normalized;
  });

  console.log("=== MACRO CONTROL AML — TRANSACCIONES ===");

  // 3️⃣ Ejecutar las 3 reglas por cada fila del Excel
  for (const row of data) {
    const id = row["transaction_id"] || "SIN ID";
    const scenario = String(row["scenario"] ?? "");
    const status = String(row["status"] ?? "");
    const escalamiento = String(row["escalamientocompliance"] ?? "");
    const declared = Number(row["declared_amount"] ?? 0);
    const amount = Number(row["amount"] ?? 0);

    let rScenarioStatus = "Error";
    let rEscalamiento = "Error";
    let rStatus = "Error";

    // Regla 1: Escenarios
    try {
      rScenarioStatus = String(declaredScenarioRule(declared,amount,scenario));
    } catch {}

    // Regla 2: Escalamiento Compliance
    try {
      rEscalamiento = String(
        validateEscalamientoCompliance(status, escalamiento, scenario)
      );
    } catch {}

    // Regla 3: Status
    try {
      rStatus = String(validateScenarioStatus(scenario,status));
    } catch {}

    // 4️⃣ Imprimir resultados en consola
    console.log(
      `TX: ${id} | Scenario: "${scenario}" | Status: "${status}" | Escalamiento: "${escalamiento}" | Declared: ${declared} | Amount: ${amount} | R1 Scenario/Status: ${rScenarioStatus} | R2 Escalamiento: ${rEscalamiento} | R3 Status: ${rStatus}`
    );
  } // Cierre del bucle for
}); // Cierre del test