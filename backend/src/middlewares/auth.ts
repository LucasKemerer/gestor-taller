import type { NextFunction, Request, Response } from "express";

// Provisorio hasta implementar autenticación real.
const USUARIO_DEV_ID = 1;

export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  req.usuarioId = USUARIO_DEV_ID;
  next();
}
