export interface TipoRecursoDto {
  id: number;
  nombre: string;
  esEspacio: boolean;
}

export interface TipoRecursoInput {
  nombre: string;
  esEspacio: boolean;
}

export interface ListadoTiposRecursoResponse {
  items: TipoRecursoDto[];
}
