import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { errorHandler } from "./middlewares/error-handler";
import { requireAuth } from "./middlewares/auth";
import { clienteRouter } from "./routes/cliente.routes";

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
