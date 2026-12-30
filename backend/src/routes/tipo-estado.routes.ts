import { Router } from "express";
import * as tipoEstadoController from "../controllers/tipo-estado.controller";

export const tipoEstadoRouter = Router();

tipoEstadoRouter.get("/", tipoEstadoController.listar);
tipoEstadoRouter.get("/:id", tipoEstadoController.obtener);
tipoEstadoRouter.post("/", tipoEstadoController.crear);
tipoEstadoRouter.patch("/:id", tipoEstadoController.modificar);
tipoEstadoRouter.delete("/:id", tipoEstadoController.eliminar);
