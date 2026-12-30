import type { Request, Response } from "express";
import { parseId } from "../lib/params";
import {
  listarRepuestosQuerySchema,
  repuestoBodySchema,
} from "../schemas/repuesto.schema";
import * as repuestoService from "../services/repuesto.service";

export async function listar(req: Request, res: Response): Promise<void> {
  const query = listarRepuestosQuerySchema.parse(req.query);
  const resultado = await repuestoService.listarRepuestos(query);
  res.json(resultado);
}

export async function obtener(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const repuesto = await repuestoService.obtenerRepuesto(id);
  res.json(repuesto);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const body = repuestoBodySchema.parse(req.body);
  const creado = await repuestoService.crearRepuesto(body);
  res.status(201).json(creado);
}

export async function modificar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const body = repuestoBodySchema.parse(req.body);
  await repuestoService.modificarRepuesto(id, body);
  res.status(204).send();
}

export async function darDeBaja(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  await repuestoService.darDeBajaRepuesto(id);
  res.status(204).send();
}

export async function reactivar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const repuesto = await repuestoService.reactivarRepuesto(id);
  res.json(repuesto);
}
