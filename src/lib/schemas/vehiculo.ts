
import { z } from "zod";

export const vehiculoSchema = z.object({
  patente: z
    .string()
    .trim()
    .min(1, "Ingresá una patente")
    .refine(
      (valor) => /^[A-Z0-9]{6,7}$/.test(valor.replace(/\s+/g, "").toUpperCase()),
      "Ingresá una patente válida de 6 o 7 caracteres",
    ),
  marca: z.string().trim().min(1, "Ingresá la marca"),
  modelo: z.string().trim().min(1, "Ingresá el modelo"),
  tipoVehiculo: z.string().trim().min(1, "Seleccioná el tipo de vehículo"),
});

export type VehiculoFormValues = z.infer<typeof vehiculoSchema>;
