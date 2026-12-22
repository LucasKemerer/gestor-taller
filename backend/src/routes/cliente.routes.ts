import { Router } from "express";
import * as clienteController from "../controllers/cliente.controller";

export const clienteRouter = Router();

clienteRouter.get("/", clienteController.listar);
clienteRouter.get("/:id", clienteController.obtener);
clienteRouter.post("/", clienteController.crear);
clienteRouter.patch("/:id", clienteController.modificar);
clienteRouter.delete("/:id", clienteController.darDeBaja);
clienteRouter.post("/:id/reactivar", clienteController.reactivar);
