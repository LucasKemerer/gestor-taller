import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../lib/app-error";
import { formatFechaFromDate, parseFechaToDate } from "../lib/hora";
import type {
  DiaNoLaborableDto,
  DiaNoLaborableInput,
  ListadoDiasNoLaborablesResponse,
} from "../types/dia-no-laborable";

function toDto(dia: {
  id: number;
  fechaDesde: Date;
  fechaHasta: Date;
  motivo: string | null;
}): DiaNoLaborableDto {
  return {
    id: dia.id,
    fechaDesde: formatFechaFromDate(dia.fechaDesde),
    fechaHasta: formatFechaFromDate(dia.fechaHasta),
    motivo: dia.motivo,
  };
}

export async function listarDiasNoLaborables(filtros: {
  anio?: string;
  desde?: string;
  hasta?: string;
}): Promise<ListadoDiasNoLaborablesResponse> {
  const where: Prisma.DiaNoLaborableWhereInput = {};

  if (filtros.anio) {
    where.fechaHasta = { gte: parseFechaToDate(`${filtros.anio}-01-01`) };
    where.fechaDesde = { lte: parseFechaToDate(`${filtros.anio}-12-31`) };
  } else {
    if (filtros.desde) {
      where.fechaHasta = { gte: parseFechaToDate(filtros.desde) };
    }
    if (filtros.hasta) {
      where.fechaDesde = { lte: parseFechaToDate(filtros.hasta) };
    }
  }

  const dias = await prisma.diaNoLaborable.findMany({
    where,
    orderBy: [{ fechaDesde: "asc" }, { id: "asc" }],
  });

  return { items: dias.map(toDto) };
}

export async function obtenerDiaNoLaborable(
  id: number,
): Promise<DiaNoLaborableDto> {
  const dia = await prisma.diaNoLaborable.findUnique({ where: { id } });
  if (!dia) {
    throw new AppError(
      404,
      "DIA_NO_LABORABLE_NO_ENCONTRADO",
      "Día no laborable no encontrado.",
    );
  }
  return toDto(dia);
}

export async function crearDiaNoLaborable(
  input: DiaNoLaborableInput,
): Promise<DiaNoLaborableDto> {
  const creado = await prisma.diaNoLaborable.create({
    data: {
      fechaDesde: parseFechaToDate(input.fechaDesde),
      fechaHasta: parseFechaToDate(input.fechaHasta),
      motivo: input.motivo,
    },
  });
  return toDto(creado);
}

export async function modificarDiaNoLaborable(
  id: number,
  input: DiaNoLaborableInput,
): Promise<void> {
  const existente = await prisma.diaNoLaborable.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existente) {
    throw new AppError(
      404,
      "DIA_NO_LABORABLE_NO_ENCONTRADO",
      "Día no laborable no encontrado.",
    );
  }

  await prisma.diaNoLaborable.update({
    where: { id },
    data: {
      fechaDesde: parseFechaToDate(input.fechaDesde),
      fechaHasta: parseFechaToDate(input.fechaHasta),
      motivo: input.motivo,
    },
  });
}

export async function eliminarDiaNoLaborable(id: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const existente = await tx.diaNoLaborable.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existente) {
      throw new AppError(
        404,
        "DIA_NO_LABORABLE_NO_ENCONTRADO",
        "Día no laborable no encontrado.",
      );
    }
    await tx.diaNoLaborable.delete({ where: { id } });
  });
}
