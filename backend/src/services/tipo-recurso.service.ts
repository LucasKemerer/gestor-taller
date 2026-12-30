import { prisma } from "../config/prisma";
import { AppError } from "../lib/app-error";
import type {
  ListadoTiposRecursoResponse,
  TipoRecursoDto,
  TipoRecursoInput,
} from "../types/tipo-recurso";

export async function listarTiposRecurso(): Promise<ListadoTiposRecursoResponse> {
  const items = await prisma.tipoRecurso.findMany({
    orderBy: [{ nombre: "asc" }, { id: "asc" }],
  });
  return { items };
}

export async function obtenerTipoRecurso(id: number): Promise<TipoRecursoDto> {
  const tipo = await prisma.tipoRecurso.findUnique({ where: { id } });
  if (!tipo) {
    throw new AppError(
      404,
      "TIPO_RECURSO_NO_ENCONTRADO",
      "Tipo de recurso no encontrado.",
    );
  }
  return tipo;
}

export async function crearTipoRecurso(
  input: TipoRecursoInput,
): Promise<TipoRecursoDto> {
  const existente = await prisma.tipoRecurso.findFirst({
    where: { nombre: { equals: input.nombre, mode: "insensitive" } },
    select: { id: true },
  });

  if (existente) {
    throw new AppError(
      409,
      "TIPO_RECURSO_DUPLICADO",
      "Ya existe un tipo de recurso con ese nombre.",
      {
        nombre: "Ya existe un tipo de recurso con este nombre",
      },
    );
  }

  return prisma.tipoRecurso.create({
    data: {
      nombre: input.nombre,
      esEspacio: input.esEspacio,
    },
  });
}

export async function modificarTipoRecurso(
  id: number,
  input: TipoRecursoInput,
): Promise<void> {
  const actual = await prisma.tipoRecurso.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!actual) {
    throw new AppError(
      404,
      "TIPO_RECURSO_NO_ENCONTRADO",
      "Tipo de recurso no encontrado.",
    );
  }

  const conflicto = await prisma.tipoRecurso.findFirst({
    where: {
      id: { not: id },
      nombre: { equals: input.nombre, mode: "insensitive" },
    },
    select: { id: true },
  });

  if (conflicto) {
    throw new AppError(
      409,
      "TIPO_RECURSO_DUPLICADO",
      "Ya existe otro tipo de recurso con ese nombre.",
      {
        nombre: "Ya existe otro tipo de recurso con este nombre",
      },
    );
  }

  await prisma.tipoRecurso.update({
    where: { id },
    data: {
      nombre: input.nombre,
      esEspacio: input.esEspacio,
    },
  });
}

export async function eliminarTipoRecurso(id: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const tipo = await tx.tipoRecurso.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!tipo) {
      throw new AppError(
        404,
        "TIPO_RECURSO_NO_ENCONTRADO",
        "Tipo de recurso no encontrado.",
      );
    }

    const recurso = await tx.recurso.findFirst({
      where: { tipoRecursoId: id },
      select: { id: true },
    });
    const requisito = await tx.requisitoEtapa.findFirst({
      where: { tipoRecursoId: id },
      select: { id: true },
    });

    if (recurso || requisito) {
      throw new AppError(
        409,
        "TIPO_RECURSO_EN_USO",
        "No se puede eliminar: el tipo de recurso tiene recursos o etapas asociadas.",
      );
    }

    await tx.tipoRecurso.delete({ where: { id } });
  });
}
