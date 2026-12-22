// Mantiene el almacenamiento en UTC y arma únicamente la etiqueta humana en hora de Argentina
// ("Hoy 15:00 hs", "Mañana 09:00 hs", "02/12 09:00 hs") que espera ClienteResumen
// sin sumar librerías de fechas.
// Uso hourCycle: 'h23' para evitar que medianoche salga como 24:00

const ZONA_AR = "America/Argentina/Buenos_Aires";
const MS_POR_DIA = 86_400_000;

interface PartesFechaAR {
  anio: number;
  mes: number;
  dia: number;
  hora: string;
  minuto: string;
}

const formatterAR = new Intl.DateTimeFormat("es-AR", {
  timeZone: ZONA_AR,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function obtenerPartesAR(fecha: Date): PartesFechaAR {
  const mapa = new Map(
    formatterAR.formatToParts(fecha).map((part) => [part.type, part.value]),
  );

  return {
    anio: Number(mapa.get("year")),
    mes: Number(mapa.get("month")),
    dia: Number(mapa.get("day")),
    hora: mapa.get("hour") ?? "00",
    minuto: mapa.get("minute") ?? "00",
  };
}

function diferenciaDiasCalendarioAR(desde: Date, hasta: Date): number {
  const a = obtenerPartesAR(desde);
  const b = obtenerPartesAR(hasta);
  const utcA = Date.UTC(a.anio, a.mes - 1, a.dia);
  const utcB = Date.UTC(b.anio, b.mes - 1, b.dia);
  return Math.round((utcB - utcA) / MS_POR_DIA);
}

export function formatLabelTurno(
  inicioProgramado: Date,
  ahora = new Date(),
): string {
  const partes = obtenerPartesAR(inicioProgramado);
  const horaTexto = `${partes.hora}:${partes.minuto} hs`;
  const diffDias = diferenciaDiasCalendarioAR(ahora, inicioProgramado);

  if (diffDias === 0) return `Hoy ${horaTexto}`;
  if (diffDias === 1) return `Mañana ${horaTexto}`;

  const dd = String(partes.dia).padStart(2, "0");
  const mm = String(partes.mes).padStart(2, "0");
  return `${dd}/${mm} ${horaTexto}`;
}

export function formatUltimoServicio(
  fechaEgreso: Date,
  ahora = new Date(),
): string {
  const diffDias = diferenciaDiasCalendarioAR(fechaEgreso, ahora);

  if (diffDias <= 0) return "Último servicio hoy";
  if (diffDias === 1) return "Último servicio ayer";
  if (diffDias < 30) return `Último servicio hace ${diffDias} días`;

  const meses = Math.floor(diffDias / 30);
  if (meses === 1) return "Último servicio hace 1 mes";
  if (meses < 12) return `Último servicio hace ${meses} meses`;

  const anios = Math.floor(diffDias / 365);
  return anios === 1
    ? "Último servicio hace 1 año"
    : `Último servicio hace ${anios} años`;
}
