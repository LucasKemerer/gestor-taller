import type { Request, Response } from "express";
import { AppError } from "../lib/app-error";
import {
  SESSION_COOKIE_NAME,
  getClearSessionCookieOptions,
  getSessionCookieOptions,
} from "../lib/token";
import { loginSchema } from "../schemas/auth.schema";
import * as authService from "../services/auth.service";

export async function login(req: Request, res: Response): Promise<void> {
  const body = loginSchema.parse(req.body);
  const { usuario, token } = await authService.login(body.email, body.password);
  res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
  res.json(usuario);
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions());
  res.status(204).send();
}

export async function me(req: Request, res: Response): Promise<void> {
  if (req.usuarioId === undefined) {
    throw new AppError(401, "NO_AUTENTICADO", "Autenticación requerida.");
  }
  const usuario = await authService.obtenerUsuarioActual(req.usuarioId);
  res.json(usuario);
}
