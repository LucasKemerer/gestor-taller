// Exige al menos una franja (evita borrar toda la semana por accidente)
// y detecta franjas superpuestas en el mismo dia,
// permitiendo franjas pegadas tipo 08:00–12:00 + 12:00–16:00
// y horarios cortados tipo 08:00–12:00 + 15:00–19:00

import { z } from "zod";
import { HORA_REGEX, horaAMinutos } from "../lib/hora";

const franjaSchema = z
  .object({
    // Convención: 0 = domingo, 1 = lunes, ..., 6 = sábado
    diaSemana: z
      .number()
      .int("El día debe ser un entero")
      .min(0, "Día inválido (0 a 6)")
      .max(6, "Día inválido (0 a 6)"),
    horaDesde: z.string().regex(HORA_REGEX, "Usá el formato HH:mm"),
    horaHasta: z.string().regex(HORA_REGEX, "Usá el formato HH:mm"),
  })
  .superRefine((franja, ctx) => {
    if (
      !HORA_REGEX.test(franja.horaDesde) ||
      !HORA_REGEX.test(franja.horaHasta)
    ) {
      return;
    }
    if (horaAMinutos(franja.horaHasta) <= horaAMinutos(franja.horaDesde)) {
      ctx.addIssue({
        code: "custom",
        path: ["horaHasta"],
        message: "La hora de fin debe ser posterior a la hora de inicio",
      });
    }
  });

export const reemplazarHorariosSchema = z.object({
  items: z
    .array(franjaSchema)
    .min(1, "Definí al menos una franja horaria")
    .superRefine((items, ctx) => {
      const porDia = new Map<
        number,
        { index: number; desde: number; hasta: number }[]
      >();

      items.forEach((item, index) => {
        if (
          !HORA_REGEX.test(item.horaDesde) ||
          !HORA_REGEX.test(item.horaHasta)
        ) {
          return;
        }
        const desde = horaAMinutos(item.horaDesde);
        const hasta = horaAMinutos(item.horaHasta);
        if (hasta <= desde) return;

        const lista = porDia.get(item.diaSemana) ?? [];
        lista.push({ index, desde, hasta });
        porDia.set(item.diaSemana, lista);
      });

      for (const lista of porDia.values()) {
        lista.sort((a, b) => a.desde - b.desde);
        for (let i = 1; i < lista.length; i++) {
          if (lista[i].desde < lista[i - 1].hasta) {
            ctx.addIssue({
              code: "custom",
              path: [lista[i].index, "horaDesde"],
              message: "Hay franjas horarias superpuestas en el mismo día",
            });
          }
        }
      }
    }),
});

export type ReemplazarHorariosInput = z.infer<typeof reemplazarHorariosSchema>;
