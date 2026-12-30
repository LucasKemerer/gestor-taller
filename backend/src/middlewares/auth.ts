import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { AppError } from "../lib/app-error";
import {
  SESSION_COOKIE_NAME,
  verifyPasswordVersion,
  verifySessionToken,
} from "../lib/token";

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const rawToken: unknown = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof rawToken !== "string" || rawToken.length === 0) {
    throw new AppError(401, "NO_AUTENTICADO", "Autenticación requerida.");
  }

  const payload = verifySessionToken(rawToken);
  if (!payload) {
    throw new AppError(
      401,
      "SESION_INVALIDA",
      "Tu sesión venció o no es válida. Iniciá sesión nuevamente.",
    );
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      activo: true,
      passwordHash: true,
    },
  });

  if (!usuario || !usuario.activo) {
    throw new AppError(
      401,
      "SESION_INVALIDA",
      "Tu sesión ya no es válida. Iniciá sesión nuevamente.",
    );
  }

  if (!verifyPasswordVersion(usuario.passwordHash, payload.pv)) {
    throw new AppError(
      401,
      "SESION_INVALIDA",
      "Tu sesión ya no es válida. Iniciá sesión nuevamente.",
    );
  }

  req.usuarioId = usuario.id;
  next();
}
