import type { Request, Response } from "express";
import { AppError } from "../lib/app-error";
import { parseId } from "../lib/params";
import {
  cambiarPasswordSchema,
  crearUsuarioSchema,
  listarUsuariosQuerySchema,
  modificarUsuarioSchema,
} from "../schemas/usuario.schema";
import * as usuarioService from "../services/usuario.service";

export async function listar(req: Request, res: Response): Promise<void> {
  const query = listarUsuariosQuerySchema.parse(req.query);
  const resultado = await usuarioService.listarUsuarios(query);
  res.json(resultado);
}

export async function obtener(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const usuario = await usuarioService.obtenerUsuario(id);
  res.json(usuario);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const body = crearUsuarioSchema.parse(req.body);
  const creado = await usuarioService.crearUsuario(body);
  res.status(201).json(creado);
}

export async function modificar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const body = modificarUsuarioSchema.parse(req.body);
  await usuarioService.modificarUsuario(id, body);
  res.status(204).send();
}

export async function cambiarPassword(
  req: Request,
  res: Response,
): Promise<void> {
  const id = parseId(req.params.id);
  const body = cambiarPasswordSchema.parse(req.body);
  await usuarioService.cambiarPasswordUsuario(id, body.password);
  res.status(204).send();
}

export async function darDeBaja(req: Request, res: Response): Promise<void> {
  if (req.usuarioId === undefined) {
    throw new AppError(401, "NO_AUTENTICADO", "Autenticación requerida.");
  }
  const id = parseId(req.params.id);
  await usuarioService.darDeBajaUsuario(id, req.usuarioId);
  res.status(204).send();
}

export async function reactivar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const usuario = await usuarioService.reactivarUsuario(id);
  res.json(usuario);
}
