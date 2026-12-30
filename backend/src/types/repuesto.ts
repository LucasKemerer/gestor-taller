export interface RepuestoDto {
  id: number;
  nombre: string;
  unidad: string;
  activo: boolean;
}

export interface RepuestoInput {
  nombre: string;
  unidad: string;
}

export interface ListadoRepuestosResponse {
  items: RepuestoDto[];
}
