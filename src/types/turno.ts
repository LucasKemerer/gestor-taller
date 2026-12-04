export interface TurnoResumen {
  id: number; // Turno.id
  inicioProgramado: string; // Turno.inicio_programado, ISO 8601
  estado: string; // Turno.estado
  tipoVehiculo: string; // Turno.tipo_vehiculo (el turno no tiene vehiculo_id)
  servicios: string[]; // Servicio.nombre de DetalleServicioTurno, ordenados por `orden`
}