// Lo usan la ficha de cliente (Vehículos atendidos) y la lista de Vehículos
export interface VehiculoResumen {
  id: number; // Vehiculo.id
  patente: string; // Vehiculo.patente
  marca: string; // Vehiculo.marca
  modelo: string; // Vehiculo.modelo
  tipoVehiculo: string; // Vehiculo.tipo_vehiculo
  // true si existe una OrdenTrabajo de ESTE vehículo con fecha_egreso IS NULL
  // (sin importar de qué cliente: el vehículo físico está o no está en el taller)
  enTaller: boolean;
  // OrdenTrabajo.id de esa OT abierta; null si no está en taller
  ordenEnCursoId: number | null;
  // MAX(OrdenTrabajo.fecha_egreso) de este vehículo, ISO 8601; null si nunca egresó
  ultimoEgreso: string | null;
}