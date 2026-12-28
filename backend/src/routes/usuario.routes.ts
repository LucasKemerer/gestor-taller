import { Router } from "express";
import * as usuarioController from "../controllers/usuario.controller";

export const usuarioRouter = Router();

usuarioRouter.get("/", usuarioController.listar);
usuarioRouter.get("/:id", usuarioController.obtener);
usuarioRouter.post("/", usuarioController.crear);
usuarioRouter.patch("/:id", usuarioController.modificar);
usuarioRouter.patch("/:id/password", usuarioController.cambiarPassword);
usuarioRouter.delete("/:id", usuarioController.darDeBaja);
usuarioRouter.post("/:id/reactivar", usuarioController.reactivar);
