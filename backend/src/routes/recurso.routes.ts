import { Router } from "express";
import * as recursoController from "../controllers/recurso.controller";

export const recursoRouter = Router();

recursoRouter.get("/", recursoController.listar);
recursoRouter.get("/:id", recursoController.obtener);
recursoRouter.post("/", recursoController.crear);
recursoRouter.patch("/:id", recursoController.modificar);
recursoRouter.delete("/:id", recursoController.darDeBaja);
recursoRouter.post("/:id/reactivar", recursoController.reactivar);
