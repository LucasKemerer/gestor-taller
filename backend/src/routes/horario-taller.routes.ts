import { Router } from "express";
import * as horarioTallerController from "../controllers/horario-taller.controller";

export const horarioTallerRouter = Router();

horarioTallerRouter.get("/", horarioTallerController.listar);
horarioTallerRouter.put("/", horarioTallerController.reemplazar);
