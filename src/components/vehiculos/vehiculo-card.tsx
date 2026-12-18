
"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EstadoBadge } from "@/components/shared/estado-badge";
import { PlateBadge } from "@/components/shared/patente-badge";
import { formatFecha } from "@/lib/format";
import { Eye, Pencil, Trash2, CarFront } from "lucide-react";
import type { VehiculoResumen } from "@/types/vehiculo";

interface VehiculoCardProps {
  vehiculo: VehiculoResumen;
  onSelect?: (id: number) => void;
  onEdit?: (vehiculo: VehiculoResumen) => void;
  onRemove?: (vehiculo: VehiculoResumen) => void;
}

export function VehiculoCard({
  vehiculo: v,
  onSelect,
  onEdit,
  onRemove,
}: VehiculoCardProps) {
  return (
    <Card className="m-2 gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="rounded-lg bg-muted p-2">
            <CarFront className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-bold">
              {v.marca} {v.modelo}
            </p>
            <p className="text-muted-foreground text-xs capitalize">
              {v.tipoVehiculo}
            </p>
          </div>
        </div>

        <EstadoBadge
          label={v.enTaller ? "En taller" : "Fuera del taller"}
          tone={v.enTaller ? "info" : "neutral"}
        />
      </div>

      <div className="border-border bg-muted/40 flex items-center justify-between gap-2 rounded-xl border p-3">
        <div className="min-w-0">
          <PlateBadge digitos={v.patente} size="sm" />
          <p className="text-muted-foreground mt-2 truncate text-sm">
            {v.enTaller
              ? `Orden #${v.ordenEnCursoId} en curso`
              : v.ultimoEgreso
                ? `Último servicio: ${formatFecha(v.ultimoEgreso)}`
                : "Sin servicios registrados"}
          </p>
        </div>
        <CarFront className="text-muted-foreground h-5 w-5 shrink-0" />
      </div>

      {(onSelect || onEdit || onRemove) && (
        <div className="flex items-center gap-2">
          {onSelect && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onSelect(v.id)}
            >
              <Eye className="mr-1 h-4 w-4" />
              Ficha
            </Button>
          )}

          {onEdit && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onEdit(v)}
            >
              <Pencil className="mr-1 h-4 w-4" />
              Editar
            </Button>
          )}

          {onRemove && (
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 text-destructive"
              onClick={() => onRemove(v)}
              disabled={v.enTaller}
              title={
                v.enTaller
                  ? "No se puede dar de baja con una orden abierta"
                  : "Dar de baja"
              }
            >
              <Trash2 className="mr-1 h-4 w-4" />
              Baja
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
