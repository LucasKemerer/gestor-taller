import type { Request, Response } from "express";
import { parseId } from "../lib/params";
import {
  listarRecursosQuerySchema,
  recursoBodySchema,
} from "../schemas/recurso.schema";
import * as recursoService from "../services/recurso.service";

export async function listar(req: Request, res: Response): Promise<void> {
  const query = listarRecursosQuerySchema.parse(req.query);
  const resultado = await recursoService.listarRecursos(query);
  res.json(resultado);
}

export async function obtener(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const recurso = await recursoService.obtenerRecurso(id);
  res.json(recurso);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const body = recursoBodySchema.parse(req.body);
  const creado = await recursoService.crearRecurso(body);
  res.status(201).json(creado);
}

export async function modificar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const body = recursoBodySchema.parse(req.body);
  await recursoService.modificarRecurso(id, body);
  res.status(204).send();
}

export async function darDeBaja(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  await recursoService.darDeBajaRecurso(id);
  res.status(204).send();
}

export async function reactivar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const recurso = await recursoService.reactivarRecurso(id);
  res.json(recurso);
}
