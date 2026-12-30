import { z } from "zod";
import { CATEGORIAS_SERVICIO } from "../constants/dominio";

const MAX_IMPORTE = 9_999_999_999.99; // Decimal(12, 2)
const MAX_DURACION_HS = 999_999.99; // Decimal(8, 2)

const tieneHastaDosDecimales = (valor: number): boolean =>
  /^\d+(\.\d{1,2})?$/.test(valor.toString());

const importeSchema = z
  .number()
  .finite("El importe no es válido")
  .min(0, "El importe no puede ser negativo")
  .max(MAX_IMPORTE, "El importe supera el máximo permitido")
  .refine(tieneHastaDosDecimales, "Usá hasta 2 decimales");

const duracionSemillaSchema = z
  .number()
  .finite("La duración no es válida")
  .positive("La duración debe ser mayor a 0")
  .max(MAX_DURACION_HS, "La duración supera el máximo permitido")
  .refine(tieneHastaDosDecimales, "Usá hasta 2 decimales")
  .nullish()
  .transform((valor) => valor ?? null);

const requisitoEtapaSchema = z.object({
  tipoRecursoId: z
    .number()
    .int("Debe ser un entero")
    .positive("Seleccioná un tipo de recurso"),
  cantidad: z
    .number()
    .int("Debe ser un entero")
    .positive("La cantidad debe ser al menos 1"),
});

const etapaBaseShape = {
  tipoEstadoId: z
    .number()
    .int("Debe ser un entero")
    .positive("Seleccioná un tipo de estado"),
  duracionSemillaHs: duracionSemillaSchema,
  requisitos: z.array(requisitoEtapaSchema).default([]),
};

const etapaCreateSchema = z.object(etapaBaseShape);

const etapaUpdateSchema = z.object({
  id: z
    .number()
    .int("Debe ser un entero")
    .positive("ID de etapa inválido")
    .optional(),
  ...etapaBaseShape,
});

const servicioBaseShape = {
  nombre: z
    .string()
    .trim()
    .min(1, "Ingresá el nombre")
    .max(255, "Máximo 255 caracteres"),
  categoria: z.enum(CATEGORIAS_SERVICIO, "Categoría inválida"),
  materialesSugerido: importeSchema,
  manoObraSugerido: importeSchema,
};

function validarRequisitosSinDuplicados(
  etapas: { requisitos: { tipoRecursoId: number }[] }[],
  ctx: z.RefinementCtx,
): void {
  etapas.forEach((etapa, etapaIdx) => {
    const vistos = new Set<number>();
    etapa.requisitos.forEach((req, reqIdx) => {
      if (vistos.has(req.tipoRecursoId)) {
        ctx.addIssue({
          code: "custom",
          path: ["etapas", etapaIdx, "requisitos", reqIdx, "tipoRecursoId"],
          message: "No repitas el mismo tipo de recurso en la misma etapa",
        });
      }
      vistos.add(req.tipoRecursoId);
    });
  });
}

export const crearServicioSchema = z
  .object({
    ...servicioBaseShape,
    etapas: z.array(etapaCreateSchema).min(1, "Definí al menos una etapa"),
  })
  .superRefine((data, ctx) => {
    validarRequisitosSinDuplicados(data.etapas, ctx);
  });

export const modificarServicioSchema = z
  .object({
    ...servicioBaseShape,
    etapas: z.array(etapaUpdateSchema).min(1, "Definí al menos una etapa"),
  })
  .superRefine((data, ctx) => {
    validarRequisitosSinDuplicados(data.etapas, ctx);

    const idsVistos = new Set<number>();
    data.etapas.forEach((etapa, etapaIdx) => {
      if (etapa.id === undefined) return;
      if (idsVistos.has(etapa.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["etapas", etapaIdx, "id"],
          message: "No podés repetir el mismo id de etapa",
        });
      }
      idsVistos.add(etapa.id);
    });
  });

export const listarServiciosQuerySchema = z.object({
  categoria: z.enum(CATEGORIAS_SERVICIO, "Categoría inválida").optional(),
  estado: z.enum(["activos", "inactivos", "todos"]).default("activos"),
  q: z.string().default(""),
});

export type CrearServicioBody = z.infer<typeof crearServicioSchema>;
export type ModificarServicioBody = z.infer<typeof modificarServicioSchema>;
export type ListarServiciosQuery = z.infer<typeof listarServiciosQuerySchema>;
