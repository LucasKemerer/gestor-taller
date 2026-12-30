import { Router } from "express";
import * as repuestoController from "../controllers/repuesto.controller";

export const repuestoRouter = Router();

repuestoRouter.get("/", repuestoController.listar);
repuestoRouter.get("/:id", repuestoController.obtener);
repuestoRouter.post("/", repuestoController.crear);
repuestoRouter.patch("/:id", repuestoController.modificar);
repuestoRouter.delete("/:id", repuestoController.darDeBaja);
repuestoRouter.post("/:id/reactivar", repuestoController.reactivar);
