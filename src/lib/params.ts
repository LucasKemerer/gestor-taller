// Los params de la URL llegan SIEMPRE como string (y a veces como array): hay que convertirlos y validar
export function parseId(raw: string | string[] | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}