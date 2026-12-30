export interface DiaNoLaborableDto {
  id: number;
  fechaDesde: string;
  fechaHasta: string;
  motivo: string | null;
}

export interface DiaNoLaborableInput {
  fechaDesde: string;
  fechaHasta: string;
  motivo: string | null;
}

export interface ListadoDiasNoLaborablesResponse {
  items: DiaNoLaborableDto[];
}
