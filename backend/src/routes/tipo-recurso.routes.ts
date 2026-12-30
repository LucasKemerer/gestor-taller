import { Router } from "express";
import * as tipoRecursoController from "../controllers/tipo-recurso.controller";

export const tipoRecursoRouter = Router();

tipoRecursoRouter.get("/", tipoRecursoController.listar);
tipoRecursoRouter.get("/:id", tipoRecursoController.obtener);
tipoRecursoRouter.post("/", tipoRecursoController.crear);
tipoRecursoRouter.patch("/:id", tipoRecursoController.modificar);
tipoRecursoRouter.delete("/:id", tipoRecursoController.eliminar);
