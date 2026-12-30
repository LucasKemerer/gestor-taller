export type ErrorCampos = Record<string, string>;
export type ErrorDetalles = Record<string, unknown>;

export class AppError extends Error {
  public readonly status: number;
  public readonly codigo: string;
  public readonly campos: ErrorCampos;
  public readonly detalles?: ErrorDetalles;

  constructor(
    status: number,
    codigo: string,
    mensaje: string,
    campos: ErrorCampos = {},
    detalles?: ErrorDetalles,
  ) {
    super(mensaje);
    this.name = "AppError";
    this.status = status;
    this.codigo = codigo;
    this.campos = campos;
    this.detalles = detalles;
  }
}
