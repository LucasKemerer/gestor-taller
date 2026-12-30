import { Router } from "express";
import * as diaNoLaborableController from "../controllers/dia-no-laborable.controller";

export const diaNoLaborableRouter = Router();

diaNoLaborableRouter.get("/", diaNoLaborableController.listar);
diaNoLaborableRouter.get("/:id", diaNoLaborableController.obtener);
diaNoLaborableRouter.post("/", diaNoLaborableController.crear);
diaNoLaborableRouter.patch("/:id", diaNoLaborableController.modificar);
diaNoLaborableRouter.delete("/:id", diaNoLaborableController.eliminar);
