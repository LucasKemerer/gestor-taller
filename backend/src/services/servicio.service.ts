import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { ESTADOS_SISTEMA, SERVICIOS_ESPECIALES } from "../constants/dominio";
import { AppError } from "../lib/app-error";
import { normalizar } from "../lib/text";
import type {
  ListadoServiciosResponse,
  ServicioCreateInput,
  ServicioDto,
  ServicioUpdateInput,
} from "../types/servicio";

const ESTADOS_SISTEMA_SET = new Set<string>(ESTADOS_SISTEMA);
const SERVICIOS_ESPECIALES_SET = new Set<string>(SERVICIOS_ESPECIALES);

const servicioInclude = {
  etapas: {
    orderBy: { orden: "asc" },
    include: {
      tipoEstado: {
        select: {
          id: true,
          nombre: true,
          esEspera: true,
          permiteEditarImportes: true,
        },
      },
      requisitos: {
        orderBy: [{ tipoRecurso: { nombre: "asc" } }, { id: "asc" }],
        include: {
          tipoRecurso: true,
        },
      },
    },
  },
} satisfies Prisma.ServicioInclude;

type ServicioConRelaciones = Prisma.ServicioGetPayload<{
  include: typeof servicioInclude;
}>;

function toDto(servicio: ServicioConRelaciones): ServicioDto {
  const etapas = servicio.etapas.map((etapa) => ({
    id: etapa.id,
    tipoEstadoId: etapa.tipoEstadoId,
    orden: etapa.orden,
    duracionSemillaHs:
      etapa.duracionSemillaHs !== null
        ? etapa.duracionSemillaHs.toNumber()
        : null,
    tipoEstado: {
      id: etapa.tipoEstado.id,
      nombre: etapa.tipoEstado.nombre,
      esEspera: etapa.tipoEstado.esEspera,
      permiteEditarImportes: etapa.tipoEstado.permiteEditarImportes,
      esSistema: ESTADOS_SISTEMA_SET.has(etapa.tipoEstado.nombre),
    },
    requisitos: etapa.requisitos.map((req) => ({
      id: req.id,
      tipoRecursoId: req.tipoRecursoId,
      cantidad: req.cantidad,
      tipoRecurso: {
        id: req.tipoRecurso.id,
        nombre: req.tipoRecurso.nombre,
        esEspacio: req.tipoRecurso.esEspacio,
      },
    })),
  }));

  return {
    id: servicio.id,
    nombre: servicio.nombre,
    categoria: servicio.categoria,
    materialesSugerido: servicio.materialesSugerido.toNumber(),
    manoObraSugerido: servicio.manoObraSugerido.toNumber(),
    activo: servicio.activo,
    esSimple: etapas.length === 1,
    tieneDuracionSemilla:
      etapas.length > 0 &&
      etapas.every((etapa) => etapa.duracionSemillaHs !== null),
    esEspecial: SERVICIOS_ESPECIALES_SET.has(servicio.nombre),
    etapas,
  };
}

async function verificarReferencias(
  tx: Prisma.TransactionClient,
  etapas: {
    tipoEstadoId: number;
    requisitos: { tipoRecursoId: number }[];
  }[],
): Promise<void> {
  const tipoEstadoIds = [...new Set(etapas.map((etapa) => etapa.tipoEstadoId))];
  const tipoRecursoIds = [
    ...new Set(
      etapas.flatMap((etapa) =>
        etapa.requisitos.map((req) => req.tipoRecursoId),
      ),
    ),
  ];

  const [estadosExistentes, recursosExistentes] = await Promise.all([
    tx.tipoEstado.findMany({
      where: { id: { in: tipoEstadoIds } },
      select: { id: true },
    }),
    tipoRecursoIds.length > 0
      ? tx.tipoRecurso.findMany({
          where: { id: { in: tipoRecursoIds } },
          select: { id: true },
        })
      : Promise.resolve([]),
  ]);

  const estadosSet = new Set(estadosExistentes.map((e) => e.id));
  const recursosSet = new Set(recursosExistentes.map((r) => r.id));

  const camposEstados: Record<string, string> = {};
  const camposRecursos: Record<string, string> = {};

  etapas.forEach((etapa, etapaIdx) => {
    if (!estadosSet.has(etapa.tipoEstadoId)) {
      camposEstados[`etapas.${etapaIdx}.tipoEstadoId`] =
        "Tipo de estado inválido";
    }
    etapa.requisitos.forEach((req, reqIdx) => {
      if (!recursosSet.has(req.tipoRecursoId)) {
        camposRecursos[
          `etapas.${etapaIdx}.requisitos.${reqIdx}.tipoRecursoId`
        ] = "Tipo de recurso inválido";
      }
    });
  });

  if (Object.keys(camposEstados).length > 0) {
    throw new AppError(
      404,
      "TIPO_ESTADO_NO_ENCONTRADO",
      "Uno o más tipos de estado indicados no existen.",
      camposEstados,
    );
  }

  if (Object.keys(camposRecursos).length > 0) {
    throw new AppError(
      404,
      "TIPO_RECURSO_NO_ENCONTRADO",
      "Uno o más tipos de recurso indicados no existen.",
      camposRecursos,
    );
  }
}

export async function listarServicios(filtros: {
  categoria?: string;
  estado: "activos" | "inactivos" | "todos";
  q: string;
}): Promise<ListadoServiciosResponse> {
  const where: Prisma.ServicioWhereInput = {};
  if (filtros.categoria) {
    where.categoria = filtros.categoria;
  }
  if (filtros.estado === "activos") {
    where.activo = true;
  } else if (filtros.estado === "inactivos") {
    where.activo = false;
  }

  let servicios = await prisma.servicio.findMany({
    where,
    include: servicioInclude,
    orderBy: [{ categoria: "asc" }, { nombre: "asc" }, { id: "asc" }],
  });

  const texto = normalizar(filtros.q).trim();
  if (texto) {
    const tokens = texto.split(/\s+/);
    servicios = servicios.filter((servicio) => {
      const pajar = normalizar(`${servicio.nombre} ${servicio.categoria}`);
      return tokens.every((token) => pajar.includes(token));
    });
  }

  return { items: servicios.map(toDto) };
}

export async function obtenerServicio(id: number): Promise<ServicioDto> {
  const servicio = await prisma.servicio.findUnique({
    where: { id },
    include: servicioInclude,
  });

  if (!servicio) {
    throw new AppError(
      404,
      "SERVICIO_NO_ENCONTRADO",
      "Servicio no encontrado.",
    );
  }

  return toDto(servicio);
}

export async function crearServicio(
  input: ServicioCreateInput,
): Promise<ServicioDto> {
  return prisma.$transaction(async (tx) => {
    const existente = await tx.servicio.findFirst({
      where: { nombre: { equals: input.nombre, mode: "insensitive" } },
      select: { id: true, nombre: true, categoria: true, activo: true },
    });

    if (existente) {
      if (existente.activo) {
        throw new AppError(
          409,
          "SERVICIO_DUPLICADO",
          "Ya existe un servicio con ese nombre.",
          { nombre: "Ya existe un servicio con este nombre" },
        );
      }
      throw new AppError(
        409,
        "SERVICIO_INACTIVO",
        "Ese nombre pertenece a un servicio dado de baja.",
        { nombre: "Pertenece a un servicio dado de baja" },
        {
          servicioId: existente.id,
          nombre: existente.nombre,
          categoria: existente.categoria,
        },
      );
    }

    await verificarReferencias(tx, input.etapas);

    const creado = await tx.servicio.create({
      data: {
        nombre: input.nombre,
        categoria: input.categoria,
        materialesSugerido: input.materialesSugerido,
        manoObraSugerido: input.manoObraSugerido,
        activo: true,
        etapas: {
          create: input.etapas.map((etapa, idx) => ({
            tipoEstadoId: etapa.tipoEstadoId,
            orden: idx + 1,
            duracionSemillaHs: etapa.duracionSemillaHs,
            requisitos: {
              create: etapa.requisitos.map((req) => ({
                tipoRecursoId: req.tipoRecursoId,
                cantidad: req.cantidad,
              })),
            },
          })),
        },
      },
      include: servicioInclude,
    });

    return toDto(creado);
  });
}

export async function modificarServicio(
  id: number,
  input: ServicioUpdateInput,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const actual = await tx.servicio.findUnique({
      where: { id },
      include: {
        etapas: {
          select: { id: true, orden: true },
        },
      },
    });

    if (!actual || !actual.activo) {
      throw new AppError(
        404,
        "SERVICIO_NO_ENCONTRADO",
        "Servicio no encontrado.",
      );
    }

    if (SERVICIOS_ESPECIALES_SET.has(actual.nombre)) {
      if (input.nombre !== actual.nombre) {
        throw new AppError(
          409,
          "SERVICIO_ESPECIAL_PROTEGIDO",
          "Este servicio es especial del sistema y no puede renombrarse.",
          { nombre: "No puede renombrarse" },
        );
      }

      if (actual.nombre === "Trabajo a medida") {
        const camposConSemilla: Record<string, string> = {};
        input.etapas.forEach((etapa, idx) => {
          if (etapa.duracionSemillaHs !== null) {
            camposConSemilla[`etapas.${idx}.duracionSemillaHs`] =
              'En "Trabajo a medida" la duración semilla debe ser null';
          }
        });
        if (Object.keys(camposConSemilla).length > 0) {
          throw new AppError(
            409,
            "SERVICIO_ESPECIAL_PROTEGIDO",
            'El servicio "Trabajo a medida" no puede tener duración semilla fija.',
            camposConSemilla,
          );
        }
      }
    }

    const conflicto = await tx.servicio.findFirst({
      where: {
        id: { not: id },
        nombre: { equals: input.nombre, mode: "insensitive" },
      },
      select: { id: true, nombre: true, categoria: true, activo: true },
    });

    if (conflicto) {
      if (conflicto.activo) {
        throw new AppError(
          409,
          "SERVICIO_DUPLICADO",
          "Ya existe otro servicio con ese nombre.",
          { nombre: "Ya lo usa otro servicio" },
        );
      }
      throw new AppError(
        409,
        "SERVICIO_INACTIVO",
        "Ese nombre pertenece a un servicio dado de baja.",
        { nombre: "Pertenece a un servicio dado de baja" },
        {
          servicioId: conflicto.id,
          nombre: conflicto.nombre,
          categoria: conflicto.categoria,
        },
      );
    }

    const etapasActualesIds = new Set(actual.etapas.map((etapa) => etapa.id));
    const camposEtapasInvalidas: Record<string, string> = {};
    const idsConservados = new Set<number>();

    input.etapas.forEach((etapa, idx) => {
      if (etapa.id !== undefined) {
        if (!etapasActualesIds.has(etapa.id)) {
          camposEtapasInvalidas[`etapas.${idx}.id`] =
            "La etapa no pertenece a este servicio";
        } else {
          idsConservados.add(etapa.id);
        }
      }
    });

    if (Object.keys(camposEtapasInvalidas).length > 0) {
      throw new AppError(
        400,
        "VALIDACION",
        "Revisá los datos ingresados.",
        camposEtapasInvalidas,
      );
    }

    await verificarReferencias(tx, input.etapas);

    const idsAEliminar = actual.etapas
      .filter((etapa) => !idsConservados.has(etapa.id))
      .map((etapa) => etapa.id);

    if (idsAEliminar.length > 0) {
      const [reservasEnUso, historialesEnUso] = await Promise.all([
        tx.reservaRecurso.findMany({
          where: { etapaServicioId: { in: idsAEliminar } },
          select: { etapaServicioId: true },
          distinct: ["etapaServicioId"],
        }),
        tx.historialEstadoOT.findMany({
          where: { etapaServicioId: { in: idsAEliminar } },
          select: { etapaServicioId: true },
          distinct: ["etapaServicioId"],
        }),
      ]);

      const enUsoSet = new Set<number>();
      for (const r of reservasEnUso) {
        if (r.etapaServicioId !== null) enUsoSet.add(r.etapaServicioId);
      }
      for (const h of historialesEnUso) {
        if (h.etapaServicioId !== null) enUsoSet.add(h.etapaServicioId);
      }

      if (enUsoSet.size > 0) {
        throw new AppError(
          409,
          "ETAPA_EN_USO",
          "No se puede quitar una etapa que ya está referenciada en reservas u órdenes de trabajo.",
          {},
          { etapaIds: [...enUsoSet] },
        );
      }

      // RequisitoEtapa no tiene ON DELETE CASCADE en el schema.
      await tx.requisitoEtapa.deleteMany({
        where: { etapaServicioId: { in: idsAEliminar } },
      });
      await tx.etapaServicio.deleteMany({
        where: { id: { in: idsAEliminar } },
      });
    }

    // Desplazamiento positivo temporal para reordenar sin chocar con
    // @@unique([servicioId, orden]) ni con CHECK (orden > 0).
    const baseOffset = Math.max(
      0,
      ...actual.etapas.map((etapa) => etapa.orden),
      input.etapas.length,
    );
    const sobrevivientes = [...idsConservados];
    for (let i = 0; i < sobrevivientes.length; i++) {
      await tx.etapaServicio.update({
        where: { id: sobrevivientes[i] },
        data: { orden: baseOffset + i + 1 },
      });
    }

    await tx.servicio.update({
      where: { id },
      data: {
        nombre: input.nombre,
        categoria: input.categoria,
        materialesSugerido: input.materialesSugerido,
        manoObraSugerido: input.manoObraSugerido,
      },
    });

    for (let i = 0; i < input.etapas.length; i++) {
      const etapa = input.etapas[i];
      if (etapa.id !== undefined) {
        await tx.etapaServicio.update({
          where: { id: etapa.id },
          data: {
            tipoEstadoId: etapa.tipoEstadoId,
            orden: i + 1,
            duracionSemillaHs: etapa.duracionSemillaHs,
          },
        });
        await tx.requisitoEtapa.deleteMany({
          where: { etapaServicioId: etapa.id },
        });
        if (etapa.requisitos.length > 0) {
          await tx.requisitoEtapa.createMany({
            data: etapa.requisitos.map((req) => ({
              etapaServicioId: etapa.id!,
              tipoRecursoId: req.tipoRecursoId,
              cantidad: req.cantidad,
            })),
          });
        }
      } else {
        await tx.etapaServicio.create({
          data: {
            servicioId: id,
            tipoEstadoId: etapa.tipoEstadoId,
            orden: i + 1,
            duracionSemillaHs: etapa.duracionSemillaHs,
            requisitos: {
              create: etapa.requisitos.map((req) => ({
                tipoRecursoId: req.tipoRecursoId,
                cantidad: req.cantidad,
              })),
            },
          },
        });
      }
    }
  });
}

export async function darDeBajaServicio(id: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const servicio = await tx.servicio.findUnique({
      where: { id },
      select: { id: true, nombre: true, activo: true },
    });

    if (!servicio || !servicio.activo) {
      throw new AppError(
        404,
        "SERVICIO_NO_ENCONTRADO",
        "Servicio no encontrado.",
      );
    }

    if (SERVICIOS_ESPECIALES_SET.has(servicio.nombre)) {
      throw new AppError(
        409,
        "SERVICIO_ESPECIAL_PROTEGIDO",
        "Este servicio es especial del sistema y no puede darse de baja.",
      );
    }

    await tx.servicio.update({
      where: { id },
      data: { activo: false },
    });
  });
}

export async function reactivarServicio(id: number): Promise<ServicioDto> {
  return prisma.$transaction(async (tx) => {
    const servicio = await tx.servicio.findUnique({
      where: { id },
      select: { id: true, nombre: true, activo: true },
    });

    if (!servicio) {
      throw new AppError(
        404,
        "SERVICIO_NO_ENCONTRADO",
        "Servicio no encontrado.",
      );
    }

    if (servicio.activo) {
      throw new AppError(
        409,
        "SERVICIO_YA_ACTIVO",
        "El servicio ya está activo.",
      );
    }

    const duplicadoActivo = await tx.servicio.findFirst({
      where: {
        id: { not: id },
        activo: true,
        nombre: { equals: servicio.nombre, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicadoActivo) {
      throw new AppError(
        409,
        "SERVICIO_DUPLICADO",
        "Ya existe un servicio activo con ese mismo nombre.",
      );
    }

    const reactivado = await tx.servicio.update({
      where: { id },
      data: { activo: true },
      include: servicioInclude,
    });

    return toDto(reactivado);
  });
}
