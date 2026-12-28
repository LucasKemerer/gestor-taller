import type { Request, Response } from "express";
import { parseId } from "../lib/params";
import { tipoRecursoBodySchema } from "../schemas/tipo-recurso.schema";
import * as tipoRecursoService from "../services/tipo-recurso.service";

export async function listar(_req: Request, res: Response): Promise<void> {
  const resultado = await tipoRecursoService.listarTiposRecurso();
  res.json(resultado);
}

export async function obtener(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const tipo = await tipoRecursoService.obtenerTipoRecurso(id);
  res.json(tipo);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const body = tipoRecursoBodySchema.parse(req.body);
  const creado = await tipoRecursoService.crearTipoRecurso(body);
  res.status(201).json(creado);
}

export async function modificar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const body = tipoRecursoBodySchema.parse(req.body);
  await tipoRecursoService.modificarTipoRecurso(id, body);
  res.status(204).send();
}

export async function eliminar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  await tipoRecursoService.eliminarTipoRecurso(id);
  res.status(204).send();
}
