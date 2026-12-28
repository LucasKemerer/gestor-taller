import { prisma } from "../config/prisma";
import { formatHoraFromDate, parseHoraToDate } from "../lib/hora";
import type {
  HorarioTallerDto,
  HorarioTallerInput,
  ListadoHorariosTallerResponse,
} from "../types/horario-taller";

function toDto(franja: {
  id: number;
  diaSemana: number;
  horaDesde: Date;
  horaHasta: Date;
}): HorarioTallerDto {
  return {
    id: franja.id,
    diaSemana: franja.diaSemana,
    horaDesde: formatHoraFromDate(franja.horaDesde),
    horaHasta: formatHoraFromDate(franja.horaHasta),
  };
}

export async function listarHorariosTaller(): Promise<ListadoHorariosTallerResponse> {
  const franjas = await prisma.horarioTaller.findMany({
    orderBy: [{ diaSemana: "asc" }, { horaDesde: "asc" }, { id: "asc" }],
  });
  return { items: franjas.map(toDto) };
}

export async function reemplazarHorariosTaller(
  items: HorarioTallerInput[],
): Promise<ListadoHorariosTallerResponse> {
  const franjas = await prisma.$transaction(async (tx) => {
    await tx.horarioTaller.deleteMany();
    await tx.horarioTaller.createMany({
      data: items.map((item) => ({
        diaSemana: item.diaSemana,
        horaDesde: parseHoraToDate(item.horaDesde),
        horaHasta: parseHoraToDate(item.horaHasta),
      })),
    });
    return tx.horarioTaller.findMany({
      orderBy: [{ diaSemana: "asc" }, { horaDesde: "asc" }, { id: "asc" }],
    });
  });

  return { items: franjas.map(toDto) };
}
