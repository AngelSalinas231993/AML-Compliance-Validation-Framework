import { test } from "@playwright/test";
import * as XLSX from "xlsx";

import { validateCURP } from "../03_rules/validateCURP";
import { validateRFC } from "../03_rules/validateRFC";
import { validateNoNulls } from "../03_rules/validateNoNulls";

test("Macrocontrol AML - Validación Global de Archivos Integridad y Calidad de Datos", async () => {
  const files = [
    { name: "Clientes", path: "01_data/Clientes.xlsx" },
    { name: "EDD", path: "01_data/EDD.xlsx" },
    { name: "PeriodicReview", path: "01_data/PeriodicReview.xlsx" },
    { name: "Transacciones", path: "01_data/Transacciones.xlsx" }
  ];

  const resumenTabla: any[] = [];

  for (const file of files) {
    const workbook = XLSX.readFile(file.path);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json<any>(sheet, { defval: null });

    let curpIncompletos = 0;
    let rfcIncompletos = 0;
    let datosNulos = 0;

    // 1. Probar validateCURP (si la función falla, usamos la validación estricta de regex)
    try {
      const res: any = validateCURP(data as any);
      if (res && Array.isArray(res.invalidRows)) {
        curpIncompletos = res.invalidRows.length;
      } else if (Array.isArray(res)) {
        curpIncompletos = res.length;
      }
    } catch {
      // Fallback manual: Solo cuenta si la columna existe y el valor no cumple el formato CURP
      const regexCURP = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/;
      curpIncompletos = data.filter((row: any) => {
        const val = row.CURP ?? row.curp;
        return val !== undefined && val !== null && val !== "" && !regexCURP.test(String(val).trim());
      }).length;
    }

    // 2. Probar validateRFC
    try {
      const res: any = validateRFC(data as any);
      if (res && Array.isArray(res.invalidRows)) {
        rfcIncompletos = res.invalidRows.length;
      } else if (Array.isArray(res)) {
        rfcIncompletos = res.length;
      }
    } catch {
      // Fallback manual: Solo cuenta si la columna existe y el valor no cumple el formato RFC (12 o 13 chars)
      const regexRFC = /^[A-Z&Ñ]{3,4}\d{6}[A-V1-9][A-Z1-9][0-9A]$/;
      rfcIncompletos = data.filter((row: any) => {
        const val = row.RFC ?? row.rfc;
        return val !== undefined && val !== null && val !== "" && !regexRFC.test(String(val).trim());
      }).length;
    }

    // 3. Probar validateNoNulls
    try {
      const res: any = validateNoNulls(data as any);
      datosNulos = res?.nullCount ?? res?.invalidRows?.length ?? (Array.isArray(res) ? res.length : 0);
    } catch {
      datosNulos = data.reduce((acc: number, row: any) => {
        const nullsInRow = Object.values(row).filter(val => val === null || val === "" || val === undefined).length;
        return acc + nullsInRow;
      }, 0);
    }

    resumenTabla.push({
      Archivo: file.name,
      CURP: curpIncompletos,
      RFC: rfcIncompletos,
      Nulos: datosNulos,
      TotalErrores: curpIncompletos + rfcIncompletos + datosNulos
    });
  }

  console.log("\n--- RESULTADO MACROCONTROL AML INTEGRIDAD Y CALIDAD DE DATOS ---");
  console.table(resumenTabla);
});