import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Ingresá tu email")
    .max(255, "Máximo 255 caracteres")
    .pipe(z.email("Ingresá un email válido")),
  password: z
    .string()
    .min(1, "Ingresá tu contraseña")
    .max(128, "Máximo 128 caracteres"),
});

export type LoginBody = z.infer<typeof loginSchema>;
