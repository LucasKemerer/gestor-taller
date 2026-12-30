"use client";

import { EllipsisVertical, Pencil, Phone, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InitialsAvatar } from "@/components/shared/initials-avatar";
import { EstadoBadge } from "@/components/shared/estado-badge";
import type { ClienteDetalle } from "@/types/cliente";

interface ClienteHeroProps {
  cliente: ClienteDetalle;
  onEdit: () => void;
  onDelete: () => void;
}

export function ClienteHero({
  cliente: c,
  onEdit,
  onDelete,
}: ClienteHeroProps) {
  return (
    <Card className="gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4">
        <InitialsAvatar nombre={c.nombre} apellido={c.apellido} size="lg" />
        <div className="min-w-0 space-y-1.5">
          <h2 className="truncate text-xl font-bold">
            {c.nombre} {c.apellido}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {!c.activo && <EstadoBadge label="De baja" tone="danger" />}
            <EstadoBadge
              label={
                c.telegramVinculado ? "Telegram vinculado" : "Sin Telegram"
              }
              tone={c.telegramVinculado ? "info" : "neutral"}
            />
          </div>
          <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
            <Phone className="size-4 shrink-0" />
            {c.telefono}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button asChild className="flex-1 lg:flex-none">
          <a href={`tel:${c.telefono}`}>
            <Phone /> Llamar
          </a>
        </Button>
        <Button
          variant="outline"
          className="flex-1 lg:flex-none"
          onClick={(e) => {
            e.currentTarget.blur();
            onEdit();
          }}
        >
          <Pencil /> Editar
        </Button>

        {c.activo && (
          // modal={false}: evita que el menú y el diálogo de confirmación se
          // peleen por el foco y la página quede sin poder clickearse
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Más acciones">
                <EllipsisVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-danger-text focus:bg-danger-bg focus:text-danger-text"
                onSelect={onDelete}
              >
                <Trash2 className="text-danger-text" /> Dar de baja
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </Card>
  );
}
