import assert from "node:assert/strict";
import { createPrivateKey, generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { normalizePrivateKey } from "../src/lib/store/key";

const pem = generateKeyPairSync("rsa", { modulusLength: 2048 })
  .privateKey.export({ type: "pkcs8", format: "pem" })
  .toString();
const body = pem.replace(/-----[A-Z ]+-----/g, "").replace(/\s+/g, "");

function valid(key: string): boolean {
  try {
    return createPrivateKey(normalizePrivateKey(key)).asymmetricKeyType === "rsa";
  } catch {
    return false;
  }
}

test("el PEM correcto sigue siendo válido", () => assert.ok(valid(pem)));
test("con \\n escritos como texto", () => assert.ok(valid(pem.trim().replace(/\n/g, "\\n"))));
test("con \\n y comillas dobles", () => assert.ok(valid(`"${pem.trim().replace(/\n/g, "\\n")}"`)));
test("con comillas simples", () => assert.ok(valid(`'${pem.trim().replace(/\n/g, "\\n")}'`)));
test("con doble barra \\\\n", () => assert.ok(valid(pem.trim().replace(/\n/g, "\\\\n"))));
test("con saltos de línea sustituidos por espacios", () => assert.ok(valid(pem.trim().replace(/\n/g, " "))));
test("sin ningún salto de línea", () => {
  assert.ok(valid(`-----BEGIN PRIVATE KEY-----${body}-----END PRIVATE KEY-----`));
});
test("con CRLF y espacios alrededor", () => assert.ok(valid(`  ${pem.replace(/\n/g, "\r\n")}  `)));
test("una clave cortada sigue siendo inválida (no se arregla en silencio)", () => {
  assert.equal(valid(pem.slice(0, 120)), false);
});
test("si no hay cabecera devuelve el texto sin tocar", () => {
  assert.equal(normalizePrivateKey("  abc  "), "abc");
});
