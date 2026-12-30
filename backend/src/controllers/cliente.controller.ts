import type { Request, Response } from "express";
import { parseId } from "../lib/params";
import {
  clienteBodySchema,
  listarClientesQuerySchema,
} from "../schemas/cliente.schema";
import * as clienteService from "../services/cliente.service";

export async function listar(req: Request, res: Response): Promise<void> {
  const { filtro, q } = listarClientesQuerySchema.parse(req.query);
  const resultado = await clienteService.listarClientes(filtro, q);
  res.json(resultado);
}

export async function obtener(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const cliente = await clienteService.obtenerCliente(id);
  res.json(cliente);
}

export async function crear(req: Request, res: Response): Promise<void> {
  const body = clienteBodySchema.parse(req.body);
  const creado = await clienteService.crearCliente(body);
  res.status(201).json(creado);
}

export async function modificar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const body = clienteBodySchema.parse(req.body);
  await clienteService.modificarCliente(id, body);
  res.status(204).send();
}

export async function darDeBaja(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  await clienteService.darDeBajaCliente(id);
  res.status(204).send();
}

export async function reactivar(req: Request, res: Response): Promise<void> {
  const id = parseId(req.params.id);
  const cliente = await clienteService.reactivarCliente(id);
  res.json(cliente);
}
