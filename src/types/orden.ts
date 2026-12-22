// Lo usan la ficha de cliente, la ficha de vehículo y la lista de Órdenes
export interface OrdenResumen {
  id: number; // OrdenTrabajo.id (el "OT #1042")
  fechaIngreso: string; // OrdenTrabajo.fecha_ingreso, ISO 8601
  fechaEgreso: string | null; // OrdenTrabajo.fecha_egreso; null = orden abierta
  // Vehiculo de la OT (OrdenTrabajo.vehiculo_id)
  vehiculo: { id: number; patente: string; marca: string; modelo: string };
  // TipoEstado.nombre del HistorialEstadoOT vigente (fecha_fin IS NULL)
  estadoLabel: string;
  // TipoEstado.es_espera de ese mismo estado
  enEspera: boolean;
  // Servicio.nombre de cada DetalleServicioOT. Es un array (y no un texto ya armado)
  // para que cada pantalla decida cómo mostrarlo: lista, "+2 más", etc.
  servicios: string[];
  // Etapa actual dentro de la secuencia del turno que originó la OT
  // (DetalleServicioTurno.orden + EtapaServicio.orden). Como toda OT nace de un turno,
  // siempre se puede calcular. Es null solo cuando el HistorialEstadoOT vigente no
  // tiene etapa_servicio_id (estados fuera del plan: Presupuestada, Entregado).
  // Ejemplo del informe 6.7.2: "Pintura" es la etapa 4 de 6.
  progreso: { etapaActual: number; totalEtapas: number } | null;
}

// Filtros disponibles en el listado de Órdenes
export type FiltroOrdenes = "todos" | "enTaller" | "cerradas";

// Respuesta de la API para el listado de Órdenes
export interface ListadoOrdenesResponse {
  items: OrdenResumen[];
  conteos: {
    todos: number;
    enTaller: number;
    cerradas: number;
  };
}
export interface OrdenDetalle extends Omit<OrdenResumen, "servicios"> { 
  cliente: {
    id: number;
    nombre: string;
    apellido: string;
    telefono: string;
  };

  turnoId: number;

  servicios: {
    detalleId: number;
    servicioId: number;
    nombre: string;
    importeMateriales: number;
    importeManoObra: number;
  }[];

  repuestos: {
    detalleId: number;
    repuestoId: number;
    nombre: string;
    unidad: string;
    cantidad: number;
    importe: number;
  }[];

  historial: {
    id: number;
    estado: string;
    esEspera: boolean;
    etapa?: string;
    fechaInicio: string;
    fechaFin: string | null;
    usuario: string;
    observacion: string | null;
  }[];

  permiteEditarImportes: boolean;
  total: number;

  inspeccion: {
    kilometraje: number;
    nivelCombustible: string;
    danosCarroceria: string | null;
    danosCristales: string | null;
    pertenenciasDeclaradas: string | null;
    urlFotosInspeccion: string[];
    ruedaAuxilioPresente: boolean;
    firmaConformidadCliente: boolean;
    fechaInspeccion: string;
  } | null;

  linkSeguimiento: string;
}

// Información permitida para consultar una orden públicamente.
export interface SeguimientoPublico {
  id: number;
  vehiculo: {
    patente: string;
    marca: string;
    modelo: string;
  };
  estadoLabel: string;
  enEspera: boolean;
  servicios: string[];
  progreso: {
    etapaActual: number;
    totalEtapas: number;
  } | null;
  historial: {
    estado: string;
    etapa?: string;
    fechaInicio: string;
    fechaFin: string | null;
  }[];
}
