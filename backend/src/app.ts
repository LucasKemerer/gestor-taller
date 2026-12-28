import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { errorHandler } from "./middlewares/error-handler";
import { requireAuth } from "./middlewares/auth";
import { clienteRouter } from "./routes/cliente.routes";
import { diaNoLaborableRouter } from "./routes/dia-no-laborable.routes";
import { horarioTallerRouter } from "./routes/horario-taller.routes";
import { recursoRouter } from "./routes/recurso.routes";
import { repuestoRouter } from "./routes/repuesto.routes";
import { tipoEstadoRouter } from "./routes/tipo-estado.routes";
import { tipoRecursoRouter } from "./routes/tipo-recurso.routes";
import { servicioRouter } from "./routes/servicio.routes";
import { usuarioRouter } from "./routes/usuario.routes";
import { authRouter } from "./routes/auth.routes";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(cookieParser());

  app.get("/health", async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true });
  });

  app.use("/clientes", requireAuth, clienteRouter);
  app.use("/tipos-estado", requireAuth, tipoEstadoRouter);
  app.use("/tipos-recurso", requireAuth, tipoRecursoRouter);
  app.use("/recursos", requireAuth, recursoRouter);
  app.use("/horarios-taller", requireAuth, horarioTallerRouter);
  app.use("/dias-no-laborables", requireAuth, diaNoLaborableRouter);
  app.use("/repuestos", requireAuth, repuestoRouter);
  app.use("/servicios", requireAuth, servicioRouter);
  app.use("/usuarios", requireAuth, usuarioRouter);
  app.use("/auth", authRouter);

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        codigo: "RUTA_NO_ENCONTRADA",
        mensaje: "La ruta solicitada no existe.",
        campos: {},
      },
    });
  });

  // Siempre al final
  app.use(errorHandler);

  return app;
}
