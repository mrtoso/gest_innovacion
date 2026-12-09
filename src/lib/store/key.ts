/**
 * Normaliza la clave privada de la service account tal y como llega por variable de entorno.
 *
 * Tolera los errores típicos al pegarla en paneles como Vercel:
 *  - comillas dobles o simples alrededor de todo el valor;
 *  - saltos de línea escritos como texto (`\n`, o `\\n` con doble barra);
 *  - saltos de línea sustituidos por espacios o perdidos;
 *  - retornos de carro (CRLF) y espacios al principio o al final.
 *
 * Devuelve un PEM bien formado (cuerpo en líneas de 64 caracteres). Si no encuentra la cabecera
 * `-----BEGIN … KEY-----`, devuelve el texto limpio sin tocar para que el error original se vea.
 */
export function normalizePrivateKey(raw: string): string {
  let key = raw.trim();
  if (
    key.length > 1 &&
    ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'")))
  ) {
    key = key.slice(1, -1).trim();
  }
  // El cuerpo base64 no contiene barras invertidas: `\n`, `\\n`… son saltos de línea escritos.
  key = key.replace(/\\+n/g, "\n").replace(/\r/g, "");

  const match = key.match(/-----BEGIN ([A-Z ]+)-----([\s\S]*?)-----END \1-----/);
  if (!match) return key;

  const label = match[1];
  const body = match[2].replace(/\s+/g, "");
  const lines = body.match(/.{1,64}/g)?.join("\n") ?? "";
  return `-----BEGIN ${label}-----\n${lines}\n-----END ${label}-----\n`;
}
