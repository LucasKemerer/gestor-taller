import { prisma } from "../config/prisma";
import { AppError } from "../lib/app-error";
import { verifyPassword } from "../lib/password";
import { signSessionToken } from "../lib/token";
import type { UsuarioDto } from "../types/usuario";

export interface LoginResult {
  usuario: UsuarioDto;
  token: string;
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResult> {
  const usuario = await prisma.usuario.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: {
      id: true,
      nombre: true,
      email: true,
      passwordHash: true,
      activo: true,
    },
  });

  if (!usuario || !usuario.activo) {
    throw new AppError(
      401,
      "CREDENCIALES_INVALIDAS",
      "Email o contraseña incorrectos.",
    );
  }

  const passwordValida = await verifyPassword(password, usuario.passwordHash);
  if (!passwordValida) {
    throw new AppError(
      401,
      "CREDENCIALES_INVALIDAS",
      "Email o contraseña incorrectos.",
    );
  }

  const token = signSessionToken(usuario.id, usuario.passwordHash);

  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      activo: usuario.activo,
    },
  };
}

export async function obtenerUsuarioActual(
  usuarioId: number,
): Promise<UsuarioDto> {
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: {
      id: true,
      nombre: true,
      email: true,
      activo: true,
    },
  });

  if (!usuario || !usuario.activo) {
    throw new AppError(
      401,
      "SESION_INVALIDA",
      "Tu sesión ya no es válida. Iniciá sesión nuevamente.",
    );
  }

  return usuario;
}
