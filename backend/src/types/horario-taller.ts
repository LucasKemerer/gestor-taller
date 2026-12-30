export interface HorarioTallerDto {
  id: number;
  diaSemana: number;
  horaDesde: string;
  horaHasta: string;
}

export interface HorarioTallerInput {
  diaSemana: number;
  horaDesde: string;
  horaHasta: string;
}

export interface ListadoHorariosTallerResponse {
  items: HorarioTallerDto[];
}
