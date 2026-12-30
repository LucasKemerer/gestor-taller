import { z } from "zod";

const tipoRecursoIdQuery = z
  .string()
  .regex(/^\d+$/, "tipoRecursoId debe ser un entero positivo")
  .transform(Number)
  .refine(
    (n) => Number.isSafeInteger(n) && n > 0,
    "tipoRecursoId debe ser un entero positivo",
  );

export const recursoBodySchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "Ingresá el nombre")
    .max(255, "Máximo 255 caracteres"),
  tipoRecursoId: z
    .number()
    .int("Debe ser un entero")
    .positive("Seleccioná un tipo de recurso"),
});

export const listarRecursosQuerySchema = z.object({
  tipoRecursoId: tipoRecursoIdQuery.optional(),
  estado: z.enum(["activos", "inactivos", "todos"]).default("activos"),
});

export type RecursoBodyInput = z.infer<typeof recursoBodySchema>;
export type ListarRecursosQuery = z.infer<typeof listarRecursosQuerySchema>;
