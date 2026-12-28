import { z } from "zod";

export const repuestoBodySchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "Ingresá el nombre")
    .max(255, "Máximo 255 caracteres"),
  unidad: z
    .string()
    .trim()
    .min(1, "Ingresá la unidad")
    .max(255, "Máximo 255 caracteres"),
});

export const listarRepuestosQuerySchema = z.object({
  estado: z.enum(["activos", "inactivos", "todos"]).default("activos"),
  q: z.string().default(""),
});

export type RepuestoBodyInput = z.infer<typeof repuestoBodySchema>;
export type ListarRepuestosQuery = z.infer<typeof listarRepuestosQuerySchema>;
