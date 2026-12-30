import { CalendarClock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EstadoBadge, type EstadoTone } from "@/components/shared/estado-badge";
import { formatFechaHora } from "@/lib/format";
import type { TurnoResumen } from "@/types/turno";

// Turno.estado → color. Ajustá las claves a los valores reales de tu backend
const TONE: Record<string, EstadoTone> = {
  Pendiente: "warning",
  Confirmado: "success",
};

export function TurnoRow({ turno: t }: { turno: TurnoResumen }) {
  return (
    <Card className="flex-row items-center gap-3 p-3">
      <CalendarClock className="text-tertiary size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold capitalize">
          {formatFechaHora(t.inicioProgramado)}
        </p>
        <p className="text-muted-foreground truncate text-xs">
          {t.servicios.join(" · ")} · {t.tipoVehiculo}
        </p>
      </div>
      <EstadoBadge label={t.estado} tone={TONE[t.estado] ?? "neutral"} />
    </Card>
  );
}
