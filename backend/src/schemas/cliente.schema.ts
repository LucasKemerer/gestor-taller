// Valida el cuerpo de alta/edición (no acepta telegramChatId, que lo toca únicamente el bot
// ) y los query params del listado. La validación real del teléfono la hace normalizarTelefono
// en el servicio para que web y bot compartan exactamente la misma regla.

import { z } from "zod";

export const clienteBodySchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "Ingresá el nombre")
    .max(255, "Máximo 255 caracteres"),
  apellido: z
    .string()
    .trim()
    .min(1, "Ingresá el apellido")
    .max(255, "Máximo 255 caracteres"),
  telefono: z
    .string()
    .trim()
    .min(1, "Ingresá un teléfono")
    .max(40, "Teléfono inválido"),
});

export const listarClientesQuerySchema = z.object({
  filtro: z.enum(["todos", "taller", "turno"]).default("todos"),
  q: z.string().default(""),
});

export type ClienteBodyInput = z.infer<typeof clienteBodySchema>;
export type ListarClientesQuery = z.infer<typeof listarClientesQuerySchema>;
