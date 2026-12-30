// Una clase de error que lleva el código HTTP para que el front distinga un 409 de un 404 o de un corte de red

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}