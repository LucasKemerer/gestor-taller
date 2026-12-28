import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../lib/app-error";
import { hashPassword } from "../lib/password";
import { normalizar } from "../lib/text";
import type {
  ListadoUsuariosResponse,
  UsuarioCreateInput,
  UsuarioDto,
  UsuarioUpdateInput,
} from "../types/usuario";

const usuarioSelect = {
  id: true,
  nombre: true,
  email: true,
  activo: true,
} satisfies Prisma.UsuarioSelect;

export async function listarUsuarios(filtros: {
  estado: "activos" | "inactivos" | "todos";
  q: string;
}): Promise<ListadoUsuariosResponse> {
  const where: Prisma.UsuarioWhereInput = {};
  if (filtros.estado === "activos") {
    where.activo = true;
  } else if (filtros.estado === "inactivos") {
    where.activo = false;
  }

  let items = await prisma.usuario.findMany({
    where,
    select: usuarioSelect,
    orderBy: [{ nombre: "asc" }, { email: "asc" }, { id: "asc" }],
  });

  const texto = normalizar(filtros.q).trim();
  if (texto) {
    const tokens = texto.split(/\s+/);
    items = items.filter((usuario) => {
      const pajar = normalizar(`${usuario.nombre} ${usuario.email}`);
      return tokens.every((token) => pajar.includes(token));
    });
  }

  return { items };
}

export async function obtenerUsuario(id: number): Promise<UsuarioDto> {
  const usuario = await prisma.usuario.findUnique({
    where: { id },
    select: usuarioSelect,
  });

  if (!usuario) {
    throw new AppError(404, "USUARIO_NO_ENCONTRADO", "Usuario no encontrado.");
  }

  return usuario;
}

// se valida la unicidad del email antes de ejecutar hashPassword
// asi no se gasta CPU en scrypt ante un 409, ni se matiene abierta una transaccion durante el hash
export async function crearUsuario(
  input: UsuarioCreateInput,
): Promise<UsuarioDto> {
  const existente = await prisma.usuario.findFirst({
    where: { email: { equals: input.email, mode: "insensitive" } },
    select: usuarioSelect,
  });

  if (existente) {
    if (existente.activo) {
      throw new AppError(
        409,
        "USUARIO_DUPLICADO",
        "Ya existe un usuario con ese email.",
        {
          email: "Ya existe un usuario registrado con este email",
        },
      );
    }
    throw new AppError(
      409,
      "USUARIO_INACTIVO",
      "Ese email pertenece a un usuario dado de baja.",
      { email: "Pertenece a un usuario dado de baja" },
      {
        usuarioId: existente.id,
        nombre: existente.nombre,
        email: existente.email,
      },
    );
  }

  const passwordHash = await hashPassword(input.password);

  return prisma.usuario.create({
    data: {
      nombre: input.nombre,
      email: input.email,
      passwordHash,
      activo: true,
    },
    select: usuarioSelect,
  });
}

export async function modificarUsuario(
  id: number,
  input: UsuarioUpdateInput,
): Promise<void> {
  const actual = await prisma.usuario.findUnique({
    where: { id },
    select: { id: true, activo: true },
  });

  if (!actual || !actual.activo) {
    throw new AppError(404, "USUARIO_NO_ENCONTRADO", "Usuario no encontrado.");
  }

  const conflicto = await prisma.usuario.findFirst({
    where: {
      id: { not: id },
      email: { equals: input.email, mode: "insensitive" },
    },
    select: usuarioSelect,
  });

  if (conflicto) {
    if (conflicto.activo) {
      throw new AppError(
        409,
        "USUARIO_DUPLICADO",
        "Ya existe otro usuario con ese email.",
        {
          email: "Ya lo usa otro usuario",
        },
      );
    }
    throw new AppError(
      409,
      "USUARIO_INACTIVO",
      "Ese email pertenece a un usuario dado de baja.",
      { email: "Pertenece a un usuario dado de baja" },
      {
        usuarioId: conflicto.id,
        nombre: conflicto.nombre,
        email: conflicto.email,
      },
    );
  }

  await prisma.usuario.update({
    where: { id },
    data: {
      nombre: input.nombre,
      email: input.email,
    },
    select: { id: true },
  });
}

export async function cambiarPasswordUsuario(
  id: number,
  password: string,
): Promise<void> {
  const actual = await prisma.usuario.findUnique({
    where: { id },
    select: { id: true, activo: true },
  });

  if (!actual || !actual.activo) {
    throw new AppError(404, "USUARIO_NO_ENCONTRADO", "Usuario no encontrado.");
  }

  const passwordHash = await hashPassword(password);

  await prisma.usuario.update({
    where: { id },
    data: { passwordHash },
    select: { id: true },
  });
}

export async function darDeBajaUsuario(
  id: number,
  usuarioActualId: number,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const usuario = await tx.usuario.findUnique({
      where: { id },
      select: { id: true, activo: true },
    });

    if (!usuario || !usuario.activo) {
      throw new AppError(
        404,
        "USUARIO_NO_ENCONTRADO",
        "Usuario no encontrado.",
      );
    }

    if (id === usuarioActualId) {
      throw new AppError(
        409,
        "AUTO_BAJA_NO_PERMITIDA",
        "No podés dar de baja tu propio usuario.",
      );
    }

    const activos = await tx.usuario.count({
      where: { activo: true },
    });

    if (activos <= 1) {
      throw new AppError(
        409,
        "ULTIMO_USUARIO_ACTIVO",
        "No se puede dar de baja: debe quedar al menos un usuario activo en el sistema.",
      );
    }

    await tx.usuario.update({
      where: { id },
      data: { activo: false },
      select: { id: true },
    });
  });
}

export async function reactivarUsuario(id: number): Promise<UsuarioDto> {
  return prisma.$transaction(async (tx) => {
    const usuario = await tx.usuario.findUnique({
      where: { id },
      select: usuarioSelect,
    });

    if (!usuario) {
      throw new AppError(
        404,
        "USUARIO_NO_ENCONTRADO",
        "Usuario no encontrado.",
      );
    }

    if (usuario.activo) {
      throw new AppError(
        409,
        "USUARIO_YA_ACTIVO",
        "El usuario ya está activo.",
      );
    }

    const duplicadoActivo = await tx.usuario.findFirst({
      where: {
        id: { not: id },
        activo: true,
        email: { equals: usuario.email, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicadoActivo) {
      throw new AppError(
        409,
        "USUARIO_DUPLICADO",
        "Ya existe un usuario activo con ese mismo email.",
      );
    }

    return tx.usuario.update({
      where: { id },
      data: { activo: true },
      select: usuarioSelect,
    });
  });
}
