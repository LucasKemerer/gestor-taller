import type { Request, Response } from "express";
import { parseId } from "../lib/params";
import { tipoEstadoBodySchema } from "../schemas/tipo-estado.schema";
import * as tipoEstadoService from "../services/tipo-estado.service";

export async function listar(_req: Request, res: Response): Promise<void> {
  const resultado = await tipoEstadoService.listarTiposEstado();
  res.json(resultado);
}

export async function obtener(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const estado = await tipoEstadoService.obtenerTipoEstado(id);
  res.json(estado);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const body = tipoEstadoBodySchema.parse(req.body);
  const creado = await tipoEstadoService.crearTipoEstado(body);
  res.status(201).json(creado);
}

export async function modificar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const body = tipoEstadoBodySchema.parse(req.body);
  await tipoEstadoService.modificarTipoEstado(id, body);
  res.status(204).send();
}

export async function eliminar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  await tipoEstadoService.eliminarTipoEstado(id);
  res.status(204).send();
}
