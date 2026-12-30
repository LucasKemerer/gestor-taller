export interface TipoEstadoDto {
  id: number;
  nombre: string;
  esEspera: boolean;
  permiteEditarImportes: boolean;
  esSistema: boolean;
}

export interface TipoEstadoInput {
  nombre: string;
  esEspera: boolean;
  permiteEditarImportes: boolean;
}

export interface ListadoTiposEstadoResponse {
  items: TipoEstadoDto[];
}
