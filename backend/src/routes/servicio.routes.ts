import { Router } from "express";
import * as servicioController from "../controllers/servicio.controller";

export const servicioRouter = Router();

servicioRouter.get("/", servicioController.listar);
servicioRouter.get("/:id", servicioController.obtener);
servicioRouter.post("/", servicioController.crear);
servicioRouter.patch("/:id", servicioController.modificar);
servicioRouter.delete("/:id", servicioController.darDeBaja);
servicioRouter.post("/:id/reactivar", servicioController.reactivar);
