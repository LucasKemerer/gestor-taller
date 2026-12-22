"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EstadoBadge } from "@/components/shared/estado-badge";
import { PlateBadge } from "@/components/shared/patente-badge";
import { formatFecha } from "@/lib/format";
import type { VehiculoResumen } from "@/types/vehiculo";

interface VehiculoCardProps {
  vehiculo: VehiculoResumen;
  onSelect?: (id: number) => void;
}

export function VehiculoCard({ vehiculo: v, onSelect }: VehiculoCardProps) {
  return (
    <Card className="gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {v.marca} {v.modelo}
          </p>
          <p className="text-muted-foreground text-xs capitalize">
            {v.tipoVehiculo}
          </p>
        </div>
        <EstadoBadge
          label={v.enTaller ? "En taller" : "Sin actividad"}
          tone={v.enTaller ? "info" : "neutral"}
        />
      </div>
      <PlateBadge digitos={v.patente} size="sm" />
      <p className="text-muted-foreground text-sm">
        {v.enTaller
          ? `OT #${v.ordenEnCursoId} en curso`
          : v.ultimoEgreso
            ? `Último servicio: ${formatFecha(v.ultimoEgreso)}`
            : "Sin servicios registrados"}
      </p>
      {onSelect && (
        <Button variant="outline" size="sm" onClick={() => onSelect(v.id)}>
          Ver historial
        </Button>
      )}
    </Card>
  );
}
