// Valida el :id de la URL con regex estricta para rechazar cosas como "", "12abc", "0", negativos
// o arrays (en @types/express@5, req.params.id puede tiparse como string | string[])

import { AppError } from "./app-error";

const DIGITOS_SOLO = /^\d+$/;

export function parseId(raw: unknown, nombre = "id"): number {
  if (typeof raw !== "string" || !DIGITOS_SOLO.test(raw)) {
    throw new AppError(
      400,
      "ID_INVALIDO",
      `El parámetro ${nombre} debe ser un entero positivo.`,
    );
  }

  const valor = Number(raw);
  if (!Number.isSafeInteger(valor) || valor <= 0) {
    throw new AppError(
      400,
      "ID_INVALIDO",
      `El parámetro ${nombre} debe ser un entero positivo.`,
    );
  }

  return valor;
}
