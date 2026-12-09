/**
 * Genera un enlace único por empresa.
 *
 *   npm run links -- empresas.csv [enlaces.csv]
 *
 * Entrada:  CSV con cabecera `empresa,email`.
 * Salida:   CSV `empresa,email,enlace` (para preparar los emails).
 * Efecto:   añade las empresas nuevas a la pestaña `Empresas` (Google Sheets, o el
 *           almacén local de desarrollo si no hay credenciales).
 *
 * Es idempotente: una empresa que ya existe (mismo nombre, sin distinguir mayúsculas)
 * conserva su enlace; nunca se le genera un segundo token.
 *
 * Variables: APP_URL (por defecto http://localhost:3000) y las de Google (ver .env.example).
 */
import { loadEnvLocal } from "./load-env";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { highestPoolNumber, poolName } from "../src/lib/company";
import { getStore } from "../src/lib/store/index";
import type { Company } from "../src/lib/store/types";

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === "," || c === ";") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((f) => f.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== "")) rows.push(row);
  return rows;
}

function csvCell(value: string): string {
  return /[",\n\r;]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

function newToken(): string {
  return randomBytes(16).toString("base64url"); // 128 bits → 22 caracteres
}

/** Modo lote: crea N enlaces nuevos sin empresa asignada. */
async function generatePool(count: number, output: string, baseUrl: string) {
  const store = getStore();
  await store.ensureSetup();
  const start = highestPoolNumber((await store.listCompanies()).map((c) => c.empresa));

  const created: Company[] = Array.from({ length: count }, (_, i) => ({
    token: newToken(),
    empresa: poolName(start + i + 1),
    email: "",
    enviadoEn: "",
    respondidoEn: "",
  }));
  await store.addCompanies(created);

  const lines = ["n,enlace,token"];
  created.forEach((c, i) => lines.push([String(i + 1), `${baseUrl}/f/${c.token}`, c.token].join(",")));
  writeFileSync(output, lines.join("\n") + "\n");
  console.log(`${count} enlaces nuevos sin asignar ("${created[0].empresa}" … "${created[count - 1].empresa}"). Guardados en ${output}`);
  console.log("Asigna cada enlace a su empresa en la pestaña `Empresas` (columnas empresa y email_contacto) antes de enviarlo.");
}

async function main() {
  loadEnvLocal();
  const args = process.argv.slice(2);
  const baseUrl = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");

  const poolAt = args.indexOf("--pool");
  if (poolAt >= 0) {
    const count = Number(args[poolAt + 1]);
    if (!Number.isInteger(count) || count < 1 || count > 1000) {
      console.error("Uso: npm run links -- --pool 100 [enlaces-pool.csv]   (entre 1 y 1000)");
      process.exit(1);
    }
    const output = args.filter((_, i) => i !== poolAt && i !== poolAt + 1)[0] ?? "enlaces-pool.csv";
    return generatePool(count, output, baseUrl);
  }

  const [input, output = "enlaces.csv"] = args;
  if (!input) {
    console.error("Uso: npm run links -- empresas.csv [enlaces.csv]");
    console.error("  o: npm run links -- --pool 100 [enlaces-pool.csv]   (enlaces sin empresa asignada)");
    process.exit(1);
  }

  const [header, ...rows] = parseCsv(readFileSync(input, "utf8").replace(/^﻿/, ""));
  const cols = header.map((h) => h.trim().toLowerCase());
  const iEmpresa = cols.indexOf("empresa");
  const iEmail = cols.indexOf("email");
  if (iEmpresa < 0 || iEmail < 0) {
    console.error("El CSV debe tener una cabecera con las columnas `empresa` y `email`.");
    process.exit(1);
  }

  const store = getStore();
  await store.ensureSetup();

  const existing = new Map((await store.listCompanies()).map((c) => [c.empresa.trim().toLowerCase(), c]));
  const created: Company[] = [];
  const result: { empresa: string; email: string; token: string }[] = [];

  for (const r of rows) {
    const empresa = (r[iEmpresa] ?? "").trim();
    const email = (r[iEmail] ?? "").trim();
    if (!empresa) continue;
    const key = empresa.toLowerCase();
    let company = existing.get(key);
    if (!company) {
      company = {
        token: newToken(),
        empresa,
        email,
        enviadoEn: "",
        respondidoEn: "",
      };
      existing.set(key, company);
      created.push(company);
    }
    result.push({ empresa, email, token: company.token });
  }

  await store.addCompanies(created);

  const lines = ["empresa,email,enlace"];
  for (const r of result) {
    lines.push([r.empresa, r.email, `${baseUrl}/f/${r.token}`].map(csvCell).join(","));
  }
  writeFileSync(output, lines.join("\n") + "\n");

  console.log(
    `${created.length} empresas nuevas, ${result.length - created.length} ya existían. Enlaces en ${output}`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
