import type { TipoEstadoDto } from "./tipo-estado";
import type { TipoRecursoDto } from "./tipo-recurso";

export interface RequisitoEtapaDto {
  id: number;
  tipoRecursoId: number;
  cantidad: number;
  tipoRecurso: TipoRecursoDto;
}

export interface EtapaServicioDto {
  id: number;
  tipoEstadoId: number;
  orden: number;
  duracionSemillaHs: number | null;
  tipoEstado: TipoEstadoDto;
  requisitos: RequisitoEtapaDto[];
}

export interface ServicioDto {
  id: number;
  nombre: string;
  categoria: string;
  materialesSugerido: number;
  manoObraSugerido: number;
  activo: boolean;
  esSimple: boolean;
  tieneDuracionSemilla: boolean;
  esEspecial: boolean;
  etapas: EtapaServicioDto[];
}

export interface ListadoServiciosResponse {
  items: ServicioDto[];
}

export interface RequisitoEtapaInput {
  tipoRecursoId: number;
  cantidad: number;
}

export interface EtapaServicioCreateInput {
  tipoEstadoId: number;
  duracionSemillaHs: number | null;
  requisitos: RequisitoEtapaInput[];
}

export interface EtapaServicioUpdateInput extends EtapaServicioCreateInput {
  id?: number;
}

export interface ServicioCreateInput {
  nombre: string;
  categoria: string;
  materialesSugerido: number;
  manoObraSugerido: number;
  etapas: EtapaServicioCreateInput[];
}

export interface ServicioUpdateInput {
  nombre: string;
  categoria: string;
  materialesSugerido: number;
  manoObraSugerido: number;
  etapas: EtapaServicioUpdateInput[];
}
