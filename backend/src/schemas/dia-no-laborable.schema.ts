import { z } from "zod";
import { FECHA_REGEX, esFechaValida } from "../lib/hora";

const fechaIsoSchema = z
  .string()
  .regex(FECHA_REGEX, "Usá el formato YYYY-MM-DD")
  .refine(esFechaValida, "La fecha no es válida");

export const diaNoLaborableBodySchema = z
  .object({
    fechaDesde: fechaIsoSchema,
    fechaHasta: fechaIsoSchema,
    motivo: z
      .string()
      .trim()
      .max(1000, "Máximo 1000 caracteres")
      .nullish()
      .transform((valor) => (valor && valor.length > 0 ? valor : null)),
  })
  .superRefine((data, ctx) => {
    if (
      esFechaValida(data.fechaDesde) &&
      esFechaValida(data.fechaHasta) &&
      data.fechaHasta < data.fechaDesde
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["fechaHasta"],
        message: "La fecha de fin no puede ser anterior a la de inicio",
      });
    }
  });

export const listarDiasNoLaborablesQuerySchema = z
  .object({
    anio: z
      .string()
      .regex(/^\d{4}$/, "El año debe tener 4 dígitos")
      .optional(),
    desde: fechaIsoSchema.optional(),
    hasta: fechaIsoSchema.optional(),
  })
  .superRefine((query, ctx) => {
    if (query.anio && (query.desde || query.hasta)) {
      ctx.addIssue({
        code: "custom",
        path: ["anio"],
        message: "Usá anio o desde/hasta, no ambos a la vez",
      });
    }
    if (query.desde && query.hasta && query.hasta < query.desde) {
      ctx.addIssue({
        code: "custom",
        path: ["hasta"],
        message: "La fecha hasta no puede ser anterior a desde",
      });
    }
  });

export type DiaNoLaborableBodyInput = z.infer<typeof diaNoLaborableBodySchema>;
export type ListarDiasNoLaborablesQuery = z.infer<
  typeof listarDiasNoLaborablesQuerySchema
>;
