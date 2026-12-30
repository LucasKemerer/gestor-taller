// Espeja las interfaces de src/types/cliente.ts del frontend
//  (y las formas de cliente-detalle.json

export interface VehiculoResumen {
  id: number;
  patente: string;
  marca: string;
  modelo: string;
  tipoVehiculo: string;
  enTaller: boolean;
  ordenEnCursoId: number | null;
  ultimoEgreso: string | null;
}

export interface OrdenResumen {
  id: number;
  fechaIngreso: string;
  fechaEgreso: string | null;
  vehiculo: {
    id: number;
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
}

export interface TurnoResumen {
  id: number;
  inicioProgramado: string;
  estado: string;
  tipoVehiculo: string;
  servicios: string[];
}

export interface ClienteCreado {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string;
  telegramVinculado: boolean;
  activo: boolean;
}

export interface ClienteResumen {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string;
  telegramVinculado: boolean;
  cantidadVehiculos: number;
  resumenActividad: {
    situacion: "ot_en_curso" | "turno_programado" | "sin_actividad";
    estadoLabel: string;
    enEspera: boolean;
    ordenTrabajoId: number | null;
    vehiculoPatente: string | null;
    vehiculoModelo: string | null;
    tipoVehiculo: string | null;
    descripcion: string;
  };
}

export interface ListadoClientesResponse {
  items: ClienteResumen[];
  conteos: {
    todos: number;
    taller: number;
    turno: number;
  };
}

export interface ClienteDetalle {
  id: number;
  nombre: string;
  apellido: string;
  telefono: string;
  telegramVinculado: boolean;
  activo: boolean;
  vehiculos: VehiculoResumen[];
  ordenes: OrdenResumen[];
  turnosProximos: TurnoResumen[];
}

export interface ClienteInput {
  nombre: string;
  apellido: string;
  telefono: string;
}
