import { z } from "zod";

export const tipoRecursoBodySchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "Ingresá el nombre")
    .max(255, "Máximo 255 caracteres"),
  esEspacio: z.boolean(),
});

export type TipoRecursoBodyInput = z.infer<typeof tipoRecursoBodySchema>;
