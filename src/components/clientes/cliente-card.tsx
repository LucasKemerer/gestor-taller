"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MessageSquare, ChevronRight, Car } from "lucide-react";
import type { ClienteResumen } from "@/types/cliente";
import { InitialsAvatar } from "../shared/initials-avatar";
import { PlateBadge } from "../shared/patente-badge";
import { EstadoBadge, type EstadoTone } from "@/components/shared/estado-badge";

interface ClienteCardProps {
  cliente: ClienteResumen;
  onSelect?: (id: number) => void;
}

// Un solo lugar que decide el color según el estado
function getEstadoTone(
  resumen: ClienteResumen["resumenActividad"],
): EstadoTone {
  switch (resumen.situacion) {
    case "ot_en_curso":
      return resumen.enEspera ? "warning" : "info";
    case "turno_programado":
      return "success";
    case "sin_actividad":
      return "neutral";
  }
}

// Esto es puramente copy de UI (qué dice el botón), no dato de negocio —
// por eso se resuelve acá y no viaja como campo del backend.
function getEtiquetaAccion(cliente: ClienteResumen) {
  if (cliente.resumenActividad.situacion === "sin_actividad")
    return "Historial";
  return "Ficha";
}

export function ClienteCard({ cliente, onSelect }: ClienteCardProps) {
  const { resumenActividad: resumen } = cliente;

  return (
    <Card className="m-2 gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <InitialsAvatar nombre={cliente.nombre} apellido={cliente.apellido} />
          <p className="line-clamp-1 font-bold">
            {cliente.nombre} {cliente.apellido}
          </p>
        </div>

        <EstadoBadge
          label={resumen.estadoLabel}
          tone={getEstadoTone(resumen)}
        />
      </div>

      {/* Sub-card: siempre vehículo + descripción, nunca un formato distinto según el caso */}
      <div className="border-border bg-muted/40 flex items-center justify-between gap-2 rounded-xl border p-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {resumen.vehiculoModelo && (
              <span className="truncate text-sm font-medium">
                {resumen.vehiculoModelo}
              </span>
            )}
            {resumen.vehiculoPatente && (
              <PlateBadge digitos={resumen.vehiculoPatente} size="sm" />
            )}
          </div>
          <p className="text-muted-foreground truncate text-sm">
            {resumen.descripcion}
          </p>
        </div>
        <Car className="text-muted-foreground h-5 w-5 shrink-0" />
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" className="shrink-0">
          <Phone className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" className="shrink-0">
          <MessageSquare className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          className="flex-1 justify-between"
          onClick={() => onSelect?.(cliente.id)}
        >
          {getEtiquetaAccion(cliente)}
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
