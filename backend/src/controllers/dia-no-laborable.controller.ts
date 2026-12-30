import type { Request, Response } from "express";
import { parseId } from "../lib/params";
import {
  diaNoLaborableBodySchema,
  listarDiasNoLaborablesQuerySchema,
} from "../schemas/dia-no-laborable.schema";
import * as diaNoLaborableService from "../services/dia-no-laborable.service";

export async function listar(req: Request, res: Response): Promise<void> {
  const query = listarDiasNoLaborablesQuerySchema.parse(req.query);
  const resultado = await diaNoLaborableService.listarDiasNoLaborables(query);
  res.json(resultado);
}

export async function obtener(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const dia = await diaNoLaborableService.obtenerDiaNoLaborable(id);
  res.json(dia);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const body = diaNoLaborableBodySchema.parse(req.body);
  const creado = await diaNoLaborableService.crearDiaNoLaborable(body);
  res.status(201).json(creado);
}

export async function modificar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const body = diaNoLaborableBodySchema.parse(req.body);
  await diaNoLaborableService.modificarDiaNoLaborable(id, body);
  res.status(204).send();
}

export async function eliminar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  await diaNoLaborableService.eliminarDiaNoLaborable(id);
  res.status(204).send();
}
