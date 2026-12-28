import type { Request, Response } from "express";
import { reemplazarHorariosSchema } from "../schemas/horario-taller.schema";
import * as horarioTallerService from "../services/horario-taller.service";

export async function listar(_req: Request, res: Response): Promise<void> {
  const resultado = await horarioTallerService.listarHorariosTaller();
  res.json(resultado);
}

export async function reemplazar(req: Request, res: Response): Promise<void> {
  const body = reemplazarHorariosSchema.parse(req.body);
  const resultado = await horarioTallerService.reemplazarHorariosTaller(
    body.items,
  );
  res.json(resultado);
}
