import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../lib/app-error";
import type {
  ListadoRecursosResponse,
  RecursoDto,
  RecursoInput,
} from "../types/recurso";

async function verificarTipoRecursoExiste(
  tipoRecursoId: number,
): Promise<void> {
  const tipo = await prisma.tipoRecurso.findUnique({
    where: { id: tipoRecursoId },
    select: { id: true },
  });
  if (!tipo) {
    throw new AppError(
      404,
      "TIPO_RECURSO_NO_ENCONTRADO",
      "El tipo de recurso indicado no existe.",
      {
        tipoRecursoId: "Tipo de recurso inválido",
      },
    );
  }
}

async function existeReservaActivaFutura(
  tx: Prisma.TransactionClient,
  recursoId: number,
  ahora: Date,
): Promise<boolean> {
  const reserva = await tx.reservaRecurso.findFirst({
    where: {
      recursoId,
      fin: { gt: ahora },
      OR: [
        {
          turno: {
            estado: { in: ["pendiente", "confirmado"] },
            ordenTrabajo: null,
          },
        },
        { turno: { ordenTrabajo: { fechaEgreso: null } } },
      ],
    },
    select: { id: true },
  });
  return reserva !== null;
}

export async function listarRecursos(filtros: {
  tipoRecursoId?: number;
  estado: "activos" | "inactivos" | "todos";
}): Promise<ListadoRecursosResponse> {
  const where: Prisma.RecursoWhereInput = {};
  if (filtros.tipoRecursoId !== undefined) {
    where.tipoRecursoId = filtros.tipoRecursoId;
  }
  if (filtros.estado === "activos") {
    where.activo = true;
  } else if (filtros.estado === "inactivos") {
    where.activo = false;
  }

  const items = await prisma.recurso.findMany({
    where,
    include: { tipoRecurso: true },
    orderBy: [
      { tipoRecurso: { nombre: "asc" } },
      { nombre: "asc" },
      { id: "asc" },
    ],
  });

  return { items };
}

export async function obtenerRecurso(id: number): Promise<RecursoDto> {
  const recurso = await prisma.recurso.findUnique({
    where: { id },
    include: { tipoRecurso: true },
  });
  if (!recurso) {
    throw new AppError(404, "RECURSO_NO_ENCONTRADO", "Recurso no encontrado.");
  }
  return recurso;
}

export async function crearRecurso(input: RecursoInput): Promise<RecursoDto> {
  await verificarTipoRecursoExiste(input.tipoRecursoId);

  const existente = await prisma.recurso.findFirst({
    where: {
      tipoRecursoId: input.tipoRecursoId,
      nombre: { equals: input.nombre, mode: "insensitive" },
    },
    select: { id: true, nombre: true, tipoRecursoId: true, activo: true },
  });

  if (existente) {
    if (existente.activo) {
      throw new AppError(
        409,
        "RECURSO_DUPLICADO",
        "Ya existe un recurso con ese nombre en ese tipo.",
        { nombre: "Ya existe un recurso con este nombre" },
      );
    }
    throw new AppError(
      409,
      "RECURSO_INACTIVO",
      "Ese nombre pertenece a un recurso dado de baja.",
      { nombre: "Pertenece a un recurso dado de baja" },
      {
        recursoId: existente.id,
        nombre: existente.nombre,
        tipoRecursoId: existente.tipoRecursoId,
      },
    );
  }

  return prisma.recurso.create({
    data: {
      nombre: input.nombre,
      tipoRecursoId: input.tipoRecursoId,
      activo: true,
    },
    include: { tipoRecurso: true },
  });
}

export async function modificarRecurso(
  id: number,
  input: RecursoInput,
): Promise<void> {
  const ahora = new Date();

  await prisma.$transaction(async (tx) => {
    const actual = await tx.recurso.findUnique({
      where: { id },
      select: { id: true, activo: true, tipoRecursoId: true },
    });

    if (!actual || !actual.activo) {
      throw new AppError(
        404,
        "RECURSO_NO_ENCONTRADO",
        "Recurso no encontrado.",
      );
    }

    const tipo = await tx.tipoRecurso.findUnique({
      where: { id: input.tipoRecursoId },
      select: { id: true },
    });
    if (!tipo) {
      throw new AppError(
        404,
        "TIPO_RECURSO_NO_ENCONTRADO",
        "El tipo de recurso indicado no existe.",
        {
          tipoRecursoId: "Tipo de recurso inválido",
        },
      );
    }

    if (input.tipoRecursoId !== actual.tipoRecursoId) {
      const tieneReservas = await existeReservaActivaFutura(tx, id, ahora);
      if (tieneReservas) {
        throw new AppError(
          409,
          "RECURSO_CON_RESERVAS_ACTIVAS",
          "No se puede cambiar el tipo: el recurso tiene reservas futuras en turnos activos u órdenes abiertas.",
        );
      }
    }

    const conflicto = await tx.recurso.findFirst({
      where: {
        id: { not: id },
        tipoRecursoId: input.tipoRecursoId,
        nombre: { equals: input.nombre, mode: "insensitive" },
      },
      select: { id: true, nombre: true, tipoRecursoId: true, activo: true },
    });

    if (conflicto) {
      if (conflicto.activo) {
        throw new AppError(
          409,
          "RECURSO_DUPLICADO",
          "Ya existe otro recurso con ese nombre en ese tipo.",
          { nombre: "Ya lo usa otro recurso" },
        );
      }
      throw new AppError(
        409,
        "RECURSO_INACTIVO",
        "Ese nombre pertenece a un recurso dado de baja.",
        { nombre: "Pertenece a un recurso dado de baja" },
        {
          recursoId: conflicto.id,
          nombre: conflicto.nombre,
          tipoRecursoId: conflicto.tipoRecursoId,
        },
      );
    }

    await tx.recurso.update({
      where: { id },
      data: {
        nombre: input.nombre,
        tipoRecursoId: input.tipoRecursoId,
      },
    });
  });
}

export async function darDeBajaRecurso(id: number): Promise<void> {
  const ahora = new Date();

  await prisma.$transaction(async (tx) => {
    const recurso = await tx.recurso.findUnique({
      where: { id },
      select: { id: true, activo: true },
    });

    if (!recurso || !recurso.activo) {
      throw new AppError(
        404,
        "RECURSO_NO_ENCONTRADO",
        "Recurso no encontrado.",
      );
    }

    const tieneReservas = await existeReservaActivaFutura(tx, id, ahora);
    if (tieneReservas) {
      throw new AppError(
        409,
        "RECURSO_CON_RESERVAS_ACTIVAS",
        "No se puede dar de baja: el recurso tiene reservas futuras en turnos activos u órdenes abiertas.",
      );
    }

    await tx.recurso.update({
      where: { id },
      data: { activo: false },
    });
  });
}

export async function reactivarRecurso(id: number): Promise<RecursoDto> {
  return prisma.$transaction(async (tx) => {
    const recurso = await tx.recurso.findUnique({
      where: { id },
      select: { id: true, nombre: true, tipoRecursoId: true, activo: true },
    });

    if (!recurso) {
      throw new AppError(
        404,
        "RECURSO_NO_ENCONTRADO",
        "Recurso no encontrado.",
      );
    }

    if (recurso.activo) {
      throw new AppError(
        409,
        "RECURSO_YA_ACTIVO",
        "El recurso ya está activo.",
      );
    }

    const duplicadoActivo = await tx.recurso.findFirst({
      where: {
        id: { not: id },
        activo: true,
        tipoRecursoId: recurso.tipoRecursoId,
        nombre: { equals: recurso.nombre, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicadoActivo) {
      throw new AppError(
        409,
        "RECURSO_DUPLICADO",
        "Ya existe un recurso activo con ese mismo nombre en ese tipo.",
      );
    }

    return tx.recurso.update({
      where: { id },
      data: { activo: true },
      include: { tipoRecurso: true },
    });
  });
}
