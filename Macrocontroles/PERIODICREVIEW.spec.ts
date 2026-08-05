import { test } from "@playwright/test";
import * as XLSX from "xlsx";
import { validateEJECUTOACT } from "../03_rules/validateEJECUACT";
import { validateRESCREENING } from "../03_rules/validateREESCREENING";
import { validateREVIEWSTATUS } from "../03_rules/validateSTATUSREVIEW";
import { validateFECHA60DIAS } from "../03_rules/validateFECHA60DIAS";

interface ClienteRow {
  [key: string]: unknown;
}

test("Macro control AML: Clientes", () => {
  // 1 Leer archivo Excel con los clientes
  const workbook = XLSX.readFile("01_data/PeriodicReview.xlsx");
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rawData = XLSX.utils.sheet_to_json<ClienteRow>(sheet, { defval: "" });

  // 2 Normalizar encabezados (quitar espacios, minúsculas, guiones)
  const data = rawData.map((row) => {
    const normalized: ClienteRow = {};
    for (const key in row) {
      const cleanKey = key
        .toLowerCase()
        .replace(/\s+/g, "_")
        .replace(/-/g, "_")
        .trim();
      normalized[cleanKey] = row[key];
    }
    return normalized;
  });

  console.log("=== MACRO CONTROL AML — CLIENTES ===");

  let pass = 0;
  let fail = 0;

  // 3 Ejecutar las reglas por cada fila del Excel
  for (const row of data) {
    const nombre = String(row["nombre"] ?? "SIN NOMBRE");

    const tiempoBanco = Number(row["tiempo_banco_años"] ?? 0);
    const ejecutoAct = String(row["ejecuto_act"] ?? "");
    const actualizacion = String(row["actualizacion_expediente"] ?? "");
    const review = String(row["review"] ?? "");
    const reScreening = String(row["re_screening"] ?? "");

    // Manejo inteligente de fechas (corrige el FAIL falso)
    const fechaDet =
      String(row["fecha_detonacion"] ?? "").trim() === "-" ? "" : String(row["fecha_detonacion"] ?? "");

    const fechaCierre =
      String(row["fecha_cierre_kyc"] ?? "").trim() === "-" ? "" : String(row["fecha_cierre_kyc"] ?? "");

    // Reglas individuales
    const regla1 = validateEJECUTOACT(tiempoBanco, ejecutoAct);
    const regla2 = validateRESCREENING(reScreening);
    const regla3 = validateREVIEWSTATUS(actualizacion, ejecutoAct, review);

    // Regla de fechas corregida:
    // Si Review = Pending → NO aplica la regla de fechas
    let regla4 = true;
    if (review.toLowerCase() === "closed") {
      regla4 = validateFECHA60DIAS(fechaDet, fechaCierre);
    }

    // Identificar fallos
    const fallos: string[] = [];
    if (!regla1) fallos.push("Ejecuto_Act");
    if (!regla2) fallos.push("Re-Screening");
    if (!regla3) fallos.push("ReviewStatus");
    if (!regla4) fallos.push("Fechas (más de 60 días)");

    const macroControl = fallos.length === 0;

    if (macroControl) {
      pass++;
      console.log(`✅ MACRO PASS → ${nombre}`);
    } else {
      fail++;
      console.error(`❌ MACRO FAIL → ${nombre} | Fallos: ${fallos.join(", ")}`);
    }
  }

  console.log("------------------------------------------");
  console.log(`🟢 Total MACRO PASS (expediente completo): ${pass}`);
  console.log(`🔴 Total MACRO FAIL (expediente incompleto): ${fail}`);
  console.log(`📊 Total revisados: ${pass + fail}`);
  console.log("------------------------------------------");
});

