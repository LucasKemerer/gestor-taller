import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatoria"),
  CORS_ORIGIN: z.string().min(1, "CORS_ORIGIN es obligatoria"),
  AUTH_SECRET: z
    .string()
    .min(32, "AUTH_SECRET debe tener al menos 32 caracteres"),
  SESSION_TTL_HOURS: z.coerce.number().int().positive().max(720).default(12),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const errores = parsed.error.issues.map((issue) => ({
    campo: issue.path.join("."),
    mensaje: issue.message,
  }));
  console.error("Variables de entorno inválidas:", errores);
  process.exit(1);
}

export const env = parsed.data;
