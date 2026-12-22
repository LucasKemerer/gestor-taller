
import type {
  FiltroOrdenes,
  ListadoOrdenesResponse,
  OrdenResumen,
  OrdenDetalle,
  SeguimientoPublico,
} from "@/types/orden";

// Datos temporales para probar el listado.
// Luego serán reemplazados por la respuesta del backend.
const ordenesMock: OrdenResumen[] = [
  {
    id: 1042,
    fechaIngreso: "2026-12-15T09:30:00.000Z",
    fechaEgreso: null,
    vehiculo: {
      id: 1,
      patente: "AB123CD",
      marca: "Toyota",
      modelo: "Corolla",
    },
    estadoLabel: "En reparación",
    enEspera: false,
    servicios: ["Chapa", "Pintura"],
    progreso: {
      etapaActual: 4,
      totalEtapas: 6,
    },
  },
  {
    id: 1041,
    fechaIngreso: "2026-12-12T10:00:00.000Z",
    fechaEgreso: null,
    vehiculo: {
      id: 2,
      patente: "AC456EF",
      marca: "Volkswagen",
      modelo: "Gol",
    },
    estadoLabel: "Esperando repuesto",
    enEspera: true,
    servicios: ["Mecánica"],
    progreso: {
      etapaActual: 2,
      totalEtapas: 4,
    },
  },
  {
    id: 1040,
    fechaIngreso: "2026-12-08T08:15:00.000Z",
    fechaEgreso: "2026-12-11T16:30:00.000Z",
    vehiculo: {
      id: 3,
      patente: "AD789GH",
      marca: "Ford",
      modelo: "Focus",
    },
    estadoLabel: "Entregado",
    enEspera: false,
    servicios: ["Chapa", "Pintura", "Pulido"],
    progreso: null,
  },
];

// Datos temporales para probar la ficha de cada orden.
const ordenesDetalleMock: OrdenDetalle[] = [
  {
    ...ordenesMock[0],
    cliente: {
      id: 1,
      nombre: "Juan",
      apellido: "Pérez",
      telefono: "3435000000",
    },
    turnoId: 201,
    servicios: [
      {
        detalleId: 1,
        servicioId: 1,
        nombre: "Chapa",
        importeMateriales: 45000,
        importeManoObra: 80000,
      },
      {
        detalleId: 2,
        servicioId: 2,
        nombre: "Pintura",
        importeMateriales: 65000,
        importeManoObra: 120000,
      },
    ],
    repuestos: [
      {
        detalleId: 1,
        repuestoId: 1,
        nombre: "Moldura lateral",
        unidad: "unidad",
        cantidad: 1,
        importe: 25000,
      },
    ],
    historial: [
      {
        id: 1,
        estado: "Ingresado",
        esEspera: false,
        fechaInicio: "2026-12-15T09:30:00.000Z",
        fechaFin: "2026-12-15T12:00:00.000Z",
        usuario: "Personal del taller",
        observacion: "Ingreso del vehículo.",
      },
      {
        id: 2,
        estado: "En reparación",
        esEspera: false,
        etapa: "Pintura",
        fechaInicio: "2026-12-15T12:00:00.000Z",
        fechaFin: null,
        usuario: "Personal del taller",
        observacion: null,
      },
    ],
    permiteEditarImportes: false,
    total: 335000,
    inspeccion: null,
    linkSeguimiento: "/seguimiento/demo-1042",
  },
  {
    ...ordenesMock[1],
    cliente: {
      id: 2,
      nombre: "María",
      apellido: "Gómez",
      telefono: "3435000001",
    },
    turnoId: 202,
    servicios: [
      {
        detalleId: 3,
        servicioId: 3,
        nombre: "Mecánica",
        importeMateriales: 30000,
        importeManoObra: 55000,
      },
    ],
    repuestos: [],
    historial: [
      {
        id: 3,
        estado: "Ingresado",
        esEspera: false,
        fechaInicio: "2026-12-12T10:00:00.000Z",
        fechaFin: "2026-12-12T11:00:00.000Z",
        usuario: "Personal del taller",
        observacion: null,
      },
      {
        id: 4,
        estado: "Esperando repuesto",
        esEspera: true,
        fechaInicio: "2026-12-12T11:00:00.000Z",
        fechaFin: null,
        usuario: "Personal del taller",
        observacion: "Pendiente de recepción del repuesto.",
      },
    ],
    permiteEditarImportes: false,
    total: 85000,
    inspeccion: null,
    linkSeguimiento: "/seguimiento/demo-1041",
  },
  {
    ...ordenesMock[2],
    cliente: {
      id: 3,
      nombre: "Carlos",
      apellido: "López",
      telefono: "3435000002",
    },
    turnoId: 203,
    servicios: [
      {
        detalleId: 4,
        servicioId: 4,
        nombre: "Chapa",
        importeMateriales: 40000,
        importeManoObra: 70000,
      },
      {
        detalleId: 5,
        servicioId: 2,
        nombre: "Pintura",
        importeMateriales: 50000,
        importeManoObra: 90000,
      },
      {
        detalleId: 6,
        servicioId: 5,
        nombre: "Pulido",
        importeMateriales: 15000,
        importeManoObra: 30000,
      },
    ],
    repuestos: [],
    historial: [
      {
        id: 5,
        estado: "Ingresado",
        esEspera: false,
        fechaInicio: "2026-12-08T08:15:00.000Z",
        fechaFin: "2026-12-08T10:00:00.000Z",
        usuario: "Personal del taller",
        observacion: null,
      },
      {
        id: 6,
        estado: "Entregado",
        esEspera: false,
        fechaInicio: "2026-12-11T16:30:00.000Z",
        fechaFin: null,
        usuario: "Personal del taller",
        observacion: "Vehículo entregado.",
      },
    ],
    permiteEditarImportes: false,
    total: 295000,
    inspeccion: null,
    linkSeguimiento: "/seguimiento/demo-1040",
  },
];

// Obtiene las órdenes según el filtro y el término de búsqueda.
export async function listarOrdenes(
  filtro: FiltroOrdenes = "enTaller",
  busqueda = "",
): Promise<ListadoOrdenesResponse> {
  const termino = busqueda.trim().toLowerCase();

  const ordenesFiltradas = ordenesMock.filter((orden) => {
    if (filtro === "enTaller" && orden.fechaEgreso !== null) {
      return false;
    }

    if (filtro === "cerradas" && orden.fechaEgreso === null) {
      return false;
    }

    if (!termino) {
      return true;
    }

    const coincide =
      orden.id.toString().includes(termino) ||
      orden.vehiculo.patente.toLowerCase().includes(termino) ||
      orden.vehiculo.marca.toLowerCase().includes(termino) ||
      orden.vehiculo.modelo.toLowerCase().includes(termino);

    return coincide;
  });

  return {
    items: ordenesFiltradas,
    conteos: {
      todos: ordenesMock.length,
      enTaller: ordenesMock.filter(
        (orden) => orden.fechaEgreso === null,
      ).length,
      cerradas: ordenesMock.filter(
        (orden) => orden.fechaEgreso !== null,
      ).length,
    },
  };
}

// Obtiene el detalle de una orden por su ID.
export async function obtenerOrden(
  id: number,
): Promise<OrdenDetalle> {
  const orden = ordenesDetalleMock.find((item) => item.id === id);

  if (!orden) {
    throw new Error("No se encontró la orden solicitada.");
  }

  return orden;
}

// Obtiene los datos públicos de una orden mediante su token.
export async function obtenerSeguimiento(
  token: string,
): Promise<SeguimientoPublico> {
  const orden = ordenesDetalleMock.find(
    (item) => item.linkSeguimiento === `/seguimiento/${token}`,
  );

  if (!orden) {
    throw new Error("No se encontró el seguimiento solicitado.");
  }

  return {
    id: orden.id,
    vehiculo: {
      patente: orden.vehiculo.patente,
      marca: orden.vehiculo.marca,
      modelo: orden.vehiculo.modelo,
    },
    estadoLabel: orden.estadoLabel,
    enEspera: orden.enEspera,
    servicios: orden.servicios.map((servicio) => servicio.nombre),
    progreso: orden.progreso,
    historial: orden.historial.map((evento) => ({
      estado: evento.estado,
      etapa: evento.etapa,
      fechaInicio: evento.fechaInicio,
      fechaFin: evento.fechaFin,
    })),
  };
}
