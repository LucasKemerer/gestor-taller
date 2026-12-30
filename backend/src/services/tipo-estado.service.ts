import { prisma } from "../config/prisma";
import { ESTADOS_SISTEMA } from "../constants/dominio";
import { AppError } from "../lib/app-error";
import type {
  ListadoTiposEstadoResponse,
  TipoEstadoDto,
  TipoEstadoInput,
} from "../types/tipo-estado";

const ESTADOS_SISTEMA_SET = new Set<string>(ESTADOS_SISTEMA);

function toDto(estado: {
  id: number;
  nombre: string;
  esEspera: boolean;
  permiteEditarImportes: boolean;
}): TipoEstadoDto {
  return {
    id: estado.id,
    nombre: estado.nombre,
    esEspera: estado.esEspera,
    permiteEditarImportes: estado.permiteEditarImportes,
    esSistema: ESTADOS_SISTEMA_SET.has(estado.nombre),
  };
}

export async function listarTiposEstado(): Promise<ListadoTiposEstadoResponse> {
  const estados = await prisma.tipoEstado.findMany({
    orderBy: [{ nombre: "asc" }, { id: "asc" }],
  });
  return { items: estados.map(toDto) };
}

export async function obtenerTipoEstado(id: number): Promise<TipoEstadoDto> {
  const estado = await prisma.tipoEstado.findUnique({ where: { id } });
  if (!estado) {
    throw new AppError(
      404,
      "TIPO_ESTADO_NO_ENCONTRADO",
      "Tipo de estado no encontrado.",
    );
  }
  return toDto(estado);
}

export async function crearTipoEstado(
  input: TipoEstadoInput,
): Promise<TipoEstadoDto> {
  const existente = await prisma.tipoEstado.findFirst({
    where: { nombre: { equals: input.nombre, mode: "insensitive" } },
    select: { id: true },
  });

  if (existente) {
    throw new AppError(
      409,
      "TIPO_ESTADO_DUPLICADO",
      "Ya existe un tipo de estado con ese nombre.",
      {
        nombre: "Ya existe un tipo de estado con este nombre",
      },
    );
  }

  const creado = await prisma.tipoEstado.create({
    data: {
      nombre: input.nombre,
      esEspera: input.esEspera,
      permiteEditarImportes: input.permiteEditarImportes,
    },
  });

  return toDto(creado);
}

export async function modificarTipoEstado(
  id: number,
  input: TipoEstadoInput,
): Promise<void> {
  const actual = await prisma.tipoEstado.findUnique({ where: { id } });
  if (!actual) {
    throw new AppError(
      404,
      "TIPO_ESTADO_NO_ENCONTRADO",
      "Tipo de estado no encontrado.",
    );
  }

  if (
    ESTADOS_SISTEMA_SET.has(actual.nombre) &&
    (input.nombre !== actual.nombre ||
      input.esEspera !== actual.esEspera ||
      input.permiteEditarImportes !== actual.permiteEditarImportes)
  ) {
    throw new AppError(
      409,
      "ESTADO_SISTEMA_PROTEGIDO",
      "Este estado es base del sistema y no puede renombrarse ni cambiar sus marcas.",
    );
  }

  const conflicto = await prisma.tipoEstado.findFirst({
    where: {
      id: { not: id },
      nombre: { equals: input.nombre, mode: "insensitive" },
    },
    select: { id: true },
  });

  if (conflicto) {
    throw new AppError(
      409,
      "TIPO_ESTADO_DUPLICADO",
      "Ya existe otro tipo de estado con ese nombre.",
      {
        nombre: "Ya existe otro tipo de estado con este nombre",
      },
    );
  }

  await prisma.tipoEstado.update({
    where: { id },
    data: {
      nombre: input.nombre,
      esEspera: input.esEspera,
      permiteEditarImportes: input.permiteEditarImportes,
    },
  });
}

export async function eliminarTipoEstado(id: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const estado = await tx.tipoEstado.findUnique({ where: { id } });
    if (!estado) {
      throw new AppError(
        404,
        "TIPO_ESTADO_NO_ENCONTRADO",
        "Tipo de estado no encontrado.",
      );
    }

    if (ESTADOS_SISTEMA_SET.has(estado.nombre)) {
      throw new AppError(
        409,
        "ESTADO_SISTEMA_PROTEGIDO",
        "Este estado es base del sistema y no puede eliminarse.",
      );
    }

    const etapa = await tx.etapaServicio.findFirst({
      where: { tipoEstadoId: id },
      select: { id: true },
    });
    const historial = await tx.historialEstadoOT.findFirst({
      where: { tipoEstadoId: id },
      select: { id: true },
    });

    if (etapa || historial) {
      throw new AppError(
        409,
        "TIPO_ESTADO_EN_USO",
        "No se puede eliminar: el estado está usado en etapas de servicio u órdenes de trabajo.",
      );
    }

    await tx.tipoEstado.delete({ where: { id } });
  });
}
