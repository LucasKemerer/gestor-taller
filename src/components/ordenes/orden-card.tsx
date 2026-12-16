"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EstadoBadge, type EstadoTone } from "@/components/shared/estado-badge";
import { PlateBadge } from "@/components/shared/patente-badge";
import { StepProgress } from "@/components/shared/step-progress";
import { formatFecha } from "@/lib/format";
import type { OrdenResumen } from "@/types/orden";

interface OrdenCardProps {
  orden: OrdenResumen;
  onSelect?: (id: number) => void;
}

export function OrdenCard({ orden: o, onSelect }: OrdenCardProps) {
  const tone: EstadoTone = o.fechaEgreso
    ? "neutral"
    : o.enEspera
      ? "warning"
      : "info";

  return (
    <Card className="gap-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold">OT #{o.id}</span>
          <EstadoBadge label={o.estadoLabel} tone={tone} />
        </div>
        <span className="text-muted-foreground text-xs">
          {formatFecha(o.fechaIngreso)}
        </span>
      </div>
      <p className="line-clamp-2 text-sm font-medium">
        {o.servicios.join(" · ")}
      </p>
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        <span className="truncate">
          {o.vehiculo.marca} {o.vehiculo.modelo}
        </span>
        <PlateBadge digitos={o.vehiculo.patente} size="sm" />
      </div>
      {o.progreso && (
        <StepProgress
          current={o.progreso.etapaActual}
          total={o.progreso.totalEtapas}
        />
      )}
      {onSelect && (
        <Button variant="outline" size="sm" onClick={() => onSelect(o.id)}>
          Ver orden
        </Button>
      )}
    </Card>
  );
}
