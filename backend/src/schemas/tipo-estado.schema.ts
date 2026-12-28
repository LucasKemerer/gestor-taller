import { z } from "zod";

export const tipoEstadoBodySchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "Ingresá el nombre")
    .max(255, "Máximo 255 caracteres"),
  esEspera: z.boolean(),
  permiteEditarImportes: z.boolean(),
});

export type TipoEstadoBodyInput = z.infer<typeof tipoEstadoBodySchema>;
