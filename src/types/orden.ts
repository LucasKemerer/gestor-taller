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
