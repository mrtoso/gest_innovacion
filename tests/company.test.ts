import assert from "node:assert/strict";
import { test } from "node:test";
import { highestPoolNumber, isUnassigned, poolName } from "../src/lib/company";

test("nombres de lote", () => {
  assert.equal(poolName(7), "Sin asignar 007");
  assert.equal(poolName(100), "Sin asignar 100");
});

test("detecta empresas sin asignar", () => {
  assert.ok(isUnassigned("Sin asignar 001"));
  assert.ok(isUnassigned("  sin asignar 042 "));
  assert.equal(isUnassigned("Almacenes Prueba S.L."), false);
  assert.equal(isUnassigned("Sin asignarnos SL"), false);
});

test("calcula el siguiente número de lote", () => {
  assert.equal(highestPoolNumber([]), 0);
  assert.equal(highestPoolNumber(["Acme", "Sin asignar 003", "Sin asignar 017", "Otra"]), 17);
});
