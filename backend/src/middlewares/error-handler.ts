import { Prisma } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/app-error";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // Express exige 4 parámetros para reconocer un middleware de errores.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.status).json({
      error: {
        codigo: err.codigo,
        mensaje: err.message,
        campos: err.campos,
        ...(err.detalles !== undefined ? { detalles: err.detalles } : {}),
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    const campos: Record<string, string> = {};
    for (const issue of err.issues) {
      const clave = issue.path.join(".") || "body";
      if (!(clave in campos)) {
        campos[clave] = issue.message;
      }
    }
    res.status(400).json({
      error: {
        codigo: "VALIDACION",
        mensaje: "Revisá los datos ingresados.",
        campos,
      },
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const campos: Record<string, string> = {};
      const target = err.meta?.target;
      if (Array.isArray(target)) {
        for (const campo of target) {
          if (typeof campo === "string") {
            campos[campo] = "Ya existe un registro con este valor.";
          }
        }
      }
      res.status(409).json({
        error: {
          codigo: "DUPLICADO",
          mensaje: "Ya existe un registro con esos datos.",
          campos,
        },
      });
      return;
    }

    if (err.code === "P2025") {
      res.status(404).json({
        error: {
          codigo: "NO_ENCONTRADO",
          mensaje: "No se encontró el recurso solicitado.",
          campos: {},
        },
      });
      return;
    }

    if (err.code === "P2003") {
      res.status(409).json({
        error: {
          codigo: "REFERENCIA_INVALIDA",
          mensaje:
            "La operación entra en conflicto con una relación existente.",
          campos: {},
        },
      });
      return;
    }
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      error: {
        codigo: "JSON_INVALIDO",
        mensaje: "El cuerpo de la solicitud no es un JSON válido.",
        campos: {},
      },
    });
    return;
  }

  console.error("Error no controlado:", err);
  res.status(500).json({
    error: {
      codigo: "ERROR_INTERNO",
      mensaje: "Ocurrió un error interno en el servidor.",
      campos: {},
    },
  });
}
