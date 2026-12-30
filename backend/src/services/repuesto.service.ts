import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../lib/app-error";
import { normalizar } from "../lib/text";
import type {
  ListadoRepuestosResponse,
  RepuestoDto,
  RepuestoInput,
} from "../types/repuesto";

export async function listarRepuestos(filtros: {
  estado: "activos" | "inactivos" | "todos";
  q: string;
}): Promise<ListadoRepuestosResponse> {
  const where: Prisma.RepuestoWhereInput = {};
  if (filtros.estado === "activos") {
    where.activo = true;
  } else if (filtros.estado === "inactivos") {
    where.activo = false;
  }

  let items = await prisma.repuesto.findMany({
    where,
    orderBy: [{ nombre: "asc" }, { unidad: "asc" }, { id: "asc" }],
  });

  const texto = normalizar(filtros.q).trim();
  if (texto) {
    const tokens = texto.split(/\s+/);
    items = items.filter((repuesto) => {
      const pajar = normalizar(`${repuesto.nombre} ${repuesto.unidad}`);
      return tokens.every((token) => pajar.includes(token));
    });
  }

  return { items };
}

export async function obtenerRepuesto(id: number): Promise<RepuestoDto> {
  const repuesto = await prisma.repuesto.findUnique({ where: { id } });
  if (!repuesto) {
    throw new AppError(
      404,
      "REPUESTO_NO_ENCONTRADO",
      "Repuesto no encontrado.",
    );
  }
  return repuesto;
}

export async function crearRepuesto(
  input: RepuestoInput,
): Promise<RepuestoDto> {
  const existente = await prisma.repuesto.findFirst({
    where: {
      nombre: { equals: input.nombre, mode: "insensitive" },
      unidad: { equals: input.unidad, mode: "insensitive" },
    },
  });

  if (existente) {
    if (existente.activo) {
      throw new AppError(
        409,
        "REPUESTO_DUPLICADO",
        "Ya existe un repuesto con ese nombre y unidad.",
        { nombre: "Ya existe este repuesto con la misma unidad" },
      );
    }
    throw new AppError(
      409,
      "REPUESTO_INACTIVO",
      "Ese repuesto ya existe pero está dado de baja.",
      { nombre: "Pertenece a un repuesto dado de baja" },
      {
        repuestoId: existente.id,
        nombre: existente.nombre,
        unidad: existente.unidad,
      },
    );
  }

  return prisma.repuesto.create({
    data: {
      nombre: input.nombre,
      unidad: input.unidad,
      activo: true,
    },
  });
}

export async function modificarRepuesto(
  id: number,
  input: RepuestoInput,
): Promise<void> {
  const actual = await prisma.repuesto.findUnique({
    where: { id },
    select: { id: true, activo: true },
  });

  if (!actual || !actual.activo) {
    throw new AppError(
      404,
      "REPUESTO_NO_ENCONTRADO",
      "Repuesto no encontrado.",
    );
  }

  const conflicto = await prisma.repuesto.findFirst({
    where: {
      id: { not: id },
      nombre: { equals: input.nombre, mode: "insensitive" },
      unidad: { equals: input.unidad, mode: "insensitive" },
    },
  });

  if (conflicto) {
    if (conflicto.activo) {
      throw new AppError(
        409,
        "REPUESTO_DUPLICADO",
        "Ya existe otro repuesto con ese nombre y unidad.",
        { nombre: "Ya existe otro repuesto con la misma unidad" },
      );
    }
    throw new AppError(
      409,
      "REPUESTO_INACTIVO",
      "Ese repuesto ya existe pero está dado de baja.",
      { nombre: "Pertenece a un repuesto dado de baja" },
      {
        repuestoId: conflicto.id,
        nombre: conflicto.nombre,
        unidad: conflicto.unidad,
      },
    );
  }

  await prisma.repuesto.update({
    where: { id },
    data: {
      nombre: input.nombre,
      unidad: input.unidad,
    },
  });
}

export async function darDeBajaRepuesto(id: number): Promise<void> {
  const repuesto = await prisma.repuesto.findUnique({
    where: { id },
    select: { id: true, activo: true },
  });

  if (!repuesto || !repuesto.activo) {
    throw new AppError(
      404,
      "REPUESTO_NO_ENCONTRADO",
      "Repuesto no encontrado.",
    );
  }

  await prisma.repuesto.update({
    where: { id },
    data: { activo: false },
  });
}

export async function reactivarRepuesto(id: number): Promise<RepuestoDto> {
  return prisma.$transaction(async (tx) => {
    const repuesto = await tx.repuesto.findUnique({ where: { id } });

    if (!repuesto) {
      throw new AppError(
        404,
        "REPUESTO_NO_ENCONTRADO",
        "Repuesto no encontrado.",
      );
    }

    if (repuesto.activo) {
      throw new AppError(
        409,
        "REPUESTO_YA_ACTIVO",
        "El repuesto ya está activo.",
      );
    }

    const duplicadoActivo = await tx.repuesto.findFirst({
      where: {
        id: { not: id },
        activo: true,
        nombre: { equals: repuesto.nombre, mode: "insensitive" },
        unidad: { equals: repuesto.unidad, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicadoActivo) {
      throw new AppError(
        409,
        "REPUESTO_DUPLICADO",
        "Ya existe un repuesto activo con ese mismo nombre y unidad.",
      );
    }

    return tx.repuesto.update({
      where: { id },
      data: { activo: true },
    });
  });
}
