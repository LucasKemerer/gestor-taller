import type { Request, Response } from "express";
import { parseId } from "../lib/params";
import {
  crearServicioSchema,
  listarServiciosQuerySchema,
  modificarServicioSchema,
} from "../schemas/servicio.schema";
import * as servicioService from "../services/servicio.service";

export async function listar(req: Request, res: Response): Promise<void> {
  const query = listarServiciosQuerySchema.parse(req.query);
  const resultado = await servicioService.listarServicios(query);
  res.json(resultado);
}

export async function obtener(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const servicio = await servicioService.obtenerServicio(id);
  res.json(servicio);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const body = crearServicioSchema.parse(req.body);
  const creado = await servicioService.crearServicio(body);
  res.status(201).json(creado);
}

export async function modificar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const body = modificarServicioSchema.parse(req.body);
  await servicioService.modificarServicio(id, body);
  res.status(204).send();
}

export async function darDeBaja(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  await servicioService.darDeBajaServicio(id);
  res.status(204).send();
}

export async function reactivar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const servicio = await servicioService.reactivarServicio(id);
  res.json(servicio);
}
