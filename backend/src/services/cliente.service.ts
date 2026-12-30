import { prisma } from "../config/prisma";
import { AppError } from "../lib/app-error";
import { formatLabelTurno, formatUltimoServicio } from "../lib/fecha";
import { normalizarTelefono } from "../lib/telefono";
import { compacto, normalizar, soloDigitos } from "../lib/text";
import type {
  ClienteCreado,
  ClienteDetalle,
  ClienteInput,
  ClienteResumen,
  ListadoClientesResponse,
  OrdenResumen,
  VehiculoResumen,
} from "../types/cliente";

const MIN_DIGITOS_BUSQUEDA = 3;

function ordenarServiciosOT(
  detallesOT: { servicioId: number; servicio: { nombre: string } }[],
  detallesTurno: { servicioId: number; servicio: { nombre: string } }[],
): string[] {
  const restantes = new Map<number, string[]>();
  for (const det of detallesOT) {
    const lista = restantes.get(det.servicioId) ?? [];
    lista.push(det.servicio.nombre);
    restantes.set(det.servicioId, lista);
  }

  const ordenados: string[] = [];
  for (const detTurno of detallesTurno) {
    const lista = restantes.get(detTurno.servicioId);
    if (lista && lista.length > 0) {
      const nombre = lista.shift();
      if (nombre) ordenados.push(nombre);
    }
  }

  for (const lista of restantes.values()) {
    ordenados.push(...lista);
  }

  return ordenados;
}

function coincideBusqueda(cliente: ClienteResumen, q: string): boolean {
  const texto = normalizar(q).trim();
  if (!texto) return true;

  const palabras = normalizar(`${cliente.nombre} ${cliente.apellido}`)
    .split(/\s+/)
    .map(compacto);
  const patente = compacto(cliente.resumenActividad.vehiculoPatente ?? "");
  const telefono = soloDigitos(cliente.telefono);

  if (/^[\d\s()+-]+$/.test(texto)) {
    const digitos = soloDigitos(texto);
    if (digitos.length < MIN_DIGITOS_BUSQUEDA) return true;
    return telefono.includes(digitos) || patente.includes(digitos);
  }

  return texto.split(/\s+/).every((token) => {
    const t = compacto(token);
    if (!t) return true;
    return (
      palabras.some((p) => p.startsWith(t)) ||
      (t.length >= 2 && patente.includes(t))
    );
  });
}

export async function listarClientes(
  filtro: "todos" | "taller" | "turno",
  q = "",
): Promise<ListadoClientesResponse> {
  const ahora = new Date();

  const clientes = await prisma.cliente.findMany({
    where: { activo: true },
    orderBy: [{ apellido: "asc" }, { nombre: "asc" }, { id: "asc" }],
    include: {
      ordenes: {
        orderBy: [{ fechaIngreso: "desc" }, { id: "desc" }],
        select: {
          id: true,
          vehiculoId: true,
          fechaIngreso: true,
          fechaEgreso: true,
          vehiculo: {
            select: {
              patente: true,
              modelo: true,
              tipoVehiculo: true,
            },
          },
          historialEstados: {
            where: { fechaFin: null },
            take: 1,
            select: {
              tipoEstado: {
                select: { nombre: true, esEspera: true },
              },
            },
          },
          detallesServicio: {
            select: {
              servicioId: true,
              servicio: { select: { nombre: true } },
            },
          },
          turno: {
            select: {
              detallesServicio: {
                orderBy: { orden: "asc" },
                select: {
                  servicioId: true,
                  servicio: { select: { nombre: true } },
                },
              },
            },
          },
        },
      },
      turnos: {
        where: {
          estado: { in: ["pendiente", "confirmado"] },
          ordenTrabajo: null,
          inicioProgramado: { gt: ahora },
        },
        orderBy: [{ inicioProgramado: "asc" }, { id: "asc" }],
        take: 1,
        select: {
          tipoVehiculo: true,
          inicioProgramado: true,
          detallesServicio: {
            orderBy: { orden: "asc" },
            select: {
              servicio: { select: { nombre: true } },
            },
          },
        },
      },
    },
  });

  const resumenes: ClienteResumen[] = clientes.map((cliente) => {
    const cantidadVehiculos = new Set(cliente.ordenes.map((o) => o.vehiculoId))
      .size;
    const otEnCurso = cliente.ordenes.find((o) => o.fechaEgreso === null);

    let resumenActividad: ClienteResumen["resumenActividad"];

    if (otEnCurso) {
      const estadoVigente = otEnCurso.historialEstados[0]?.tipoEstado;
      const servicios = ordenarServiciosOT(
        otEnCurso.detallesServicio,
        otEnCurso.turno.detallesServicio,
      );

      resumenActividad = {
        situacion: "ot_en_curso",
        estadoLabel: estadoVigente?.nombre ?? "Sin estado",
        enEspera: estadoVigente?.esEspera ?? false,
        ordenTrabajoId: otEnCurso.id,
        vehiculoPatente: otEnCurso.vehiculo.patente,
        vehiculoModelo: otEnCurso.vehiculo.modelo,
        tipoVehiculo: otEnCurso.vehiculo.tipoVehiculo,
        descripcion: servicios.join(", "),
      };
    } else if (cliente.turnos[0]) {
      const turno = cliente.turnos[0];
      resumenActividad = {
        situacion: "turno_programado",
        estadoLabel: formatLabelTurno(turno.inicioProgramado, ahora),
        enEspera: false,
        ordenTrabajoId: null,
        vehiculoPatente: null,
        vehiculoModelo: null,
        tipoVehiculo: turno.tipoVehiculo,
        descripcion: turno.detallesServicio
          .map((d) => d.servicio.nombre)
          .join(", "),
      };
    } else {
      const ultimaOt = cliente.ordenes[0];
      const ultimoEgreso = cliente.ordenes
        .map((o) => o.fechaEgreso)
        .filter((f): f is Date => f !== null)
        .sort((a, b) => b.getTime() - a.getTime())[0];

      resumenActividad = {
        situacion: "sin_actividad",
        estadoLabel: "Sin órdenes",
        enEspera: false,
        ordenTrabajoId: ultimaOt?.id ?? null,
        vehiculoPatente: null,
        vehiculoModelo: null,
        tipoVehiculo: null,
        descripcion: ultimoEgreso
          ? formatUltimoServicio(ultimoEgreso, ahora)
          : "Cliente nuevo",
      };
    }

    return {
      id: cliente.id,
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      telefono: cliente.telefono,
      telegramVinculado: cliente.telegramChatId !== null,
      cantidadVehiculos,
      resumenActividad,
    };
  });

  // Los conteos de las pestañas siempre reflejan el total de clientes activos.
  const conteos = {
    todos: resumenes.length,
    taller: resumenes.filter(
      (c) => c.resumenActividad.situacion === "ot_en_curso",
    ).length,
    turno: resumenes.filter(
      (c) => c.resumenActividad.situacion === "turno_programado",
    ).length,
  };

  let items = resumenes;
  if (filtro === "taller") {
    items = items.filter((c) => c.resumenActividad.situacion === "ot_en_curso");
  } else if (filtro === "turno") {
    items = items.filter(
      (c) => c.resumenActividad.situacion === "turno_programado",
    );
  }

  if (q.trim()) {
    items = items.filter((c) => coincideBusqueda(c, q));
  }

  return { items, conteos };
}

export async function obtenerCliente(id: number): Promise<ClienteDetalle> {
  const ahora = new Date();

  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: {
      ordenes: {
        orderBy: [{ fechaIngreso: "desc" }, { id: "desc" }],
        include: {
          vehiculo: {
            include: {
              ordenes: {
                where: { fechaEgreso: null },
                orderBy: [{ fechaIngreso: "desc" }, { id: "desc" }],
                take: 1,
                select: { id: true },
              },
            },
          },
          historialEstados: {
            where: { fechaFin: null },
            take: 1,
            include: {
              tipoEstado: true,
            },
          },
          detallesServicio: {
            select: {
              servicioId: true,
              servicio: { select: { nombre: true } },
            },
          },
          turno: {
            include: {
              detallesServicio: {
                orderBy: { orden: "asc" },
                include: {
                  servicio: {
                    select: {
                      nombre: true,
                      etapas: {
                        orderBy: { orden: "asc" },
                        select: { id: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      turnos: {
        where: {
          estado: { in: ["pendiente", "confirmado"] },
          ordenTrabajo: null,
          inicioProgramado: { gt: ahora },
        },
        orderBy: [{ inicioProgramado: "asc" }, { id: "asc" }],
        include: {
          detallesServicio: {
            orderBy: { orden: "asc" },
            select: {
              servicio: { select: { nombre: true } },
            },
          },
        },
      },
    },
  });

  if (!cliente) {
    throw new AppError(404, "CLIENTE_NO_ENCONTRADO", "Cliente no encontrado.");
  }

  const vehiculosMap = new Map<number, VehiculoResumen>();

  const ordenes: OrdenResumen[] = cliente.ordenes.map((ot) => {
    const estadoVigente = ot.historialEstados[0];
    const servicios = ordenarServiciosOT(
      ot.detallesServicio,
      ot.turno.detallesServicio,
    );

    const planEtapas = ot.turno.detallesServicio.flatMap((d) =>
      d.servicio.etapas.map((etapa) => etapa.id),
    );

    let progreso: OrdenResumen["progreso"] = null;
    if (estadoVigente?.etapaServicioId != null && planEtapas.length > 0) {
      const idx = planEtapas.indexOf(estadoVigente.etapaServicioId);
      if (idx !== -1) {
        progreso = {
          etapaActual: idx + 1,
          totalEtapas: planEtapas.length,
        };
      }
    }

    const v = ot.vehiculo;
    const existente = vehiculosMap.get(v.id);
    const fechaEgresoIso = ot.fechaEgreso ? ot.fechaEgreso.toISOString() : null;

    if (!existente) {
      vehiculosMap.set(v.id, {
        id: v.id,
        patente: v.patente,
        marca: v.marca,
        modelo: v.modelo,
        tipoVehiculo: v.tipoVehiculo,
        enTaller: v.ordenes.length > 0,
        ordenEnCursoId: v.ordenes[0]?.id ?? null,
        ultimoEgreso: fechaEgresoIso,
      });
    } else if (
      fechaEgresoIso &&
      (!existente.ultimoEgreso || fechaEgresoIso > existente.ultimoEgreso)
    ) {
      existente.ultimoEgreso = fechaEgresoIso;
    }

    return {
      id: ot.id,
      fechaIngreso: ot.fechaIngreso.toISOString(),
      fechaEgreso: fechaEgresoIso,
      vehiculo: {
        id: v.id,
        patente: v.patente,
        marca: v.marca,
        modelo: v.modelo,
      },
      estadoLabel: estadoVigente?.tipoEstado.nombre ?? "Sin estado",
      enEspera: estadoVigente?.tipoEstado.esEspera ?? false,
      servicios,
      progreso,
    };
  });

  const vehiculos = Array.from(vehiculosMap.values()).sort((a, b) => {
    if (a.enTaller !== b.enTaller) return a.enTaller ? -1 : 1;
    return (b.ultimoEgreso ?? "").localeCompare(a.ultimoEgreso ?? "");
  });

  const turnosProximos = cliente.turnos.map((turno) => ({
    id: turno.id,
    inicioProgramado: turno.inicioProgramado.toISOString(),
    estado: turno.estado,
    tipoVehiculo: turno.tipoVehiculo,
    servicios: turno.detallesServicio.map((d) => d.servicio.nombre),
  }));

  return {
    id: cliente.id,
    nombre: cliente.nombre,
    apellido: cliente.apellido,
    telefono: cliente.telefono,
    telegramVinculado: cliente.telegramChatId !== null,
    activo: cliente.activo,
    vehiculos,
    ordenes,
    turnosProximos,
  };
}

export async function crearCliente(
  input: ClienteInput,
): Promise<ClienteCreado> {
  const telefono = normalizarTelefono(input.telefono);

  const existente = await prisma.cliente.findUnique({
    where: { telefono },
    select: { id: true, nombre: true, apellido: true, activo: true },
  });

  if (existente) {
    if (existente.activo) {
      throw new AppError(
        409,
        "TELEFONO_DUPLICADO",
        "Ya existe un cliente con ese teléfono.",
        {
          telefono: "Ya existe un cliente registrado con este teléfono",
        },
      );
    }
    throw new AppError(
      409,
      "CLIENTE_INACTIVO",
      "Ese teléfono pertenece a un cliente dado de baja.",
      { telefono: "Pertenece a un cliente dado de baja" },
      {
        clienteId: existente.id,
        nombre: existente.nombre,
        apellido: existente.apellido,
      },
    );
  }

  const creado = await prisma.cliente.create({
    data: {
      nombre: input.nombre,
      apellido: input.apellido,
      telefono,
      activo: true,
    },
  });

  return {
    id: creado.id,
    nombre: creado.nombre,
    apellido: creado.apellido,
    telefono: creado.telefono,
    telegramVinculado: creado.telegramChatId !== null,
    activo: creado.activo,
  };
}

export async function modificarCliente(
  id: number,
  input: ClienteInput,
): Promise<void> {
  const telefono = normalizarTelefono(input.telefono);

  const actual = await prisma.cliente.findUnique({
    where: { id },
    select: { id: true, activo: true },
  });

  if (!actual || !actual.activo) {
    throw new AppError(404, "CLIENTE_NO_ENCONTRADO", "Cliente no encontrado.");
  }

  const conflicto = await prisma.cliente.findFirst({
    where: { telefono, id: { not: id } },
    select: { id: true, nombre: true, apellido: true, activo: true },
  });

  if (conflicto) {
    if (conflicto.activo) {
      throw new AppError(
        409,
        "TELEFONO_DUPLICADO",
        "Ya existe otro cliente con ese teléfono.",
        {
          telefono: "Ya lo usa otro cliente",
        },
      );
    }
    throw new AppError(
      409,
      "CLIENTE_INACTIVO",
      "Ese teléfono pertenece a un cliente dado de baja.",
      { telefono: "Pertenece a un cliente dado de baja" },
      {
        clienteId: conflicto.id,
        nombre: conflicto.nombre,
        apellido: conflicto.apellido,
      },
    );
  }

  await prisma.cliente.update({
    where: { id },
    data: {
      nombre: input.nombre,
      apellido: input.apellido,
      telefono,
    },
  });
}

export async function darDeBajaCliente(id: number): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const cliente = await tx.cliente.findUnique({
      where: { id },
      select: { id: true, activo: true },
    });

    if (!cliente || !cliente.activo) {
      throw new AppError(
        404,
        "CLIENTE_NO_ENCONTRADO",
        "Cliente no encontrado.",
      );
    }

    const otAbierta = await tx.ordenTrabajo.findFirst({
      where: { clienteId: id, fechaEgreso: null },
      select: { id: true },
    });

    if (otAbierta) {
      throw new AppError(
        409,
        "CLIENTE_CON_OT_ABIERTA",
        "No se puede dar de baja: el cliente tiene una orden de trabajo abierta.",
      );
    }

    const turnoActivo = await tx.turno.findFirst({
      where: {
        clienteId: id,
        estado: { in: ["pendiente", "confirmado"] },
        ordenTrabajo: null,
      },
      select: { id: true },
    });

    if (turnoActivo) {
      throw new AppError(
        409,
        "CLIENTE_CON_TURNO_ACTIVO",
        "No se puede dar de baja: el cliente tiene un turno pendiente o confirmado.",
      );
    }

    await tx.cliente.update({
      where: { id },
      data: { activo: false },
    });
  });
}

export async function reactivarCliente(id: number): Promise<ClienteCreado> {
  return prisma.$transaction(async (tx) => {
    const cliente = await tx.cliente.findUnique({
      where: { id },
    });

    if (!cliente) {
      throw new AppError(
        404,
        "CLIENTE_NO_ENCONTRADO",
        "Cliente no encontrado.",
      );
    }

    if (cliente.activo) {
      throw new AppError(
        409,
        "CLIENTE_YA_ACTIVO",
        "El cliente ya está activo.",
      );
    }

    const reactivado = await tx.cliente.update({
      where: { id },
      data: { activo: true },
    });

    return {
      id: reactivado.id,
      nombre: reactivado.nombre,
      apellido: reactivado.apellido,
      telefono: reactivado.telefono,
      telegramVinculado: reactivado.telegramChatId !== null,
      activo: reactivado.activo,
    };
  });
}

// Helper pensado para reutilizar desde el bot de Telegram.
export async function buscarClientePorTelefono(
  rawTelefono: string,
  opciones: { conCodigoPais?: boolean } = {},
) {
  const telefono = normalizarTelefono(rawTelefono, opciones);
  return prisma.cliente.findUnique({ where: { telefono } });
}
