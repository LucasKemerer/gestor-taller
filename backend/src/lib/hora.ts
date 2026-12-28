export const HORA_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
export const FECHA_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function horaAMinutos(hhmm: string): number {
  const [horas, minutos] = hhmm.split(":").map(Number);
  return horas * 60 + minutos;
}

export function parseHoraToDate(hhmm: string): Date {
  if (!HORA_REGEX.test(hhmm)) {
    throw new Error(`Hora inválida: ${hhmm}`);
  }
  return new Date(`1970-01-01T${hhmm}:00.000Z`);
}

export function formatHoraFromDate(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function esFechaValida(isoDate: string): boolean {
  const match = FECHA_REGEX.exec(isoDate);
  if (!match) return false;

  const anio = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const date = new Date(Date.UTC(anio, mes - 1, dia));

  return (
    date.getUTCFullYear() === anio &&
    date.getUTCMonth() === mes - 1 &&
    date.getUTCDate() === dia
  );
}

export function parseFechaToDate(isoDate: string): Date {
  if (!esFechaValida(isoDate)) {
    throw new Error(`Fecha inválida: ${isoDate}`);
  }
  const [anio, mes, dia] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia));
}

export function formatFechaFromDate(date: Date): string {
  const anio = date.getUTCFullYear();
  const mes = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dia = String(date.getUTCDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}
