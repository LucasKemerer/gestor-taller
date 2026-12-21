export type ErrorCampos = Record<string, string>;

export class AppError extends Error {
  public readonly status: number;
  public readonly codigo: string;
  public readonly campos: ErrorCampos;

  constructor(
    status: number,
    codigo: string,
    mensaje: string,
    campos: ErrorCampos = {},
  ) {
    super(mensaje);
    this.name = "AppError";
    this.status = status;
    this.codigo = codigo;
    this.campos = campos;
  }
}
