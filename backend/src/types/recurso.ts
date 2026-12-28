import type { TipoRecursoDto } from "./tipo-recurso";

export interface RecursoDto {
  id: number;
  nombre: string;
  tipoRecursoId: number;
  activo: boolean;
  tipoRecurso: TipoRecursoDto;
}

export interface RecursoInput {
  nombre: string;
  tipoRecursoId: number;
}

export interface ListadoRecursosResponse {
  items: RecursoDto[];
}
