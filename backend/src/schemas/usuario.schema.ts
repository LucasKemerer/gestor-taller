// La contraseña no se recorta (.trim()), para respetar espacios intencionales.

import { z } from "zod";

const nombreSchema = z
  .string()
  .trim()
  .min(1, "Ingresá el nombre")
  .max(255, "Máximo 255 caracteres");

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Ingresá el email")
  .max(255, "Máximo 255 caracteres")
  .pipe(z.email("Ingresá un email válido"));

const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(128, "Máximo 128 caracteres");

export const crearUsuarioSchema = z.object({
  nombre: nombreSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const modificarUsuarioSchema = z.object({
  nombre: nombreSchema,
  email: emailSchema,
});

export const cambiarPasswordSchema = z.object({
  password: passwordSchema,
});

export const listarUsuariosQuerySchema = z.object({
  estado: z.enum(["activos", "inactivos", "todos"]).default("activos"),
  q: z.string().default(""),
});

export type CrearUsuarioBody = z.infer<typeof crearUsuarioSchema>;
export type ModificarUsuarioBody = z.infer<typeof modificarUsuarioSchema>;
export type CambiarPasswordBody = z.infer<typeof cambiarPasswordSchema>;
export type ListarUsuariosQuery = z.infer<typeof listarUsuariosQuerySchema>;
