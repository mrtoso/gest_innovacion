/**
 * Enlaces "en lote": se crean por adelantado sin empresa asignada (nombre "Sin asignar 001"…).
 * La asignación a una empresa real se hace en la pestaña `Empresas` (columnas empresa y email_contacto)
 * antes de enviar el enlace. Mientras no se asigne, la web no muestra ningún nombre de empresa.
 */
export const UNASSIGNED_PREFIX = "Sin asignar";

export function poolName(n: number): string {
  return `${UNASSIGNED_PREFIX} ${String(n).padStart(3, "0")}`;
}

export function isUnassigned(empresa: string): boolean {
  return new RegExp(`^${UNASSIGNED_PREFIX}\\b`, "i").test(empresa.trim());
}

/** Número de lote más alto ya usado ("Sin asignar 017" → 17); 0 si no hay ninguno. */
export function highestPoolNumber(names: string[]): number {
  let max = 0;
  for (const name of names) {
    const m = name.trim().match(new RegExp(`^${UNASSIGNED_PREFIX} (\\d+)$`, "i"));
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max;
}
