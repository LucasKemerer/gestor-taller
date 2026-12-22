"use client";

import { useEffect, useState } from "react";
import { CalendarDays, ClipboardList, CarFront } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { obtenerVehiculo, type VehiculoDetalle } from "@/lib/api/vehiculos";

interface Props {
  id: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatDate(value: string | Date) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(date);
}

export function VehiculoDetailDialog({ id, open, onOpenChange }: Props) {
  const [vehiculo, setVehiculo] = useState<VehiculoDetalle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || id === null) return;

    let cancelled = false;
    setLoading(true);
    setError("");
    setVehiculo(null);

    obtenerVehiculo(id)
      .then((data) => {
        if (!cancelled) setVehiculo(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "No se pudo cargar la ficha.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Ficha del vehículo</DialogTitle>
          <DialogDescription>Datos e historial de órdenes de trabajo.</DialogDescription>
        </DialogHeader>

        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Cargando ficha...</p>
        ) : error ? (
          <p role="alert" className="py-8 text-center text-sm text-destructive">{error}</p>
        ) : vehiculo ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/50 p-4">
              <div className="flex items-center gap-3">
                <CarFront className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-semibold">{vehiculo.marca} {vehiculo.modelo}</p>
                  <p className="text-sm capitalize text-muted-foreground">{vehiculo.tipoVehiculo}</p>
                </div>
              </div>
              <span className="rounded-md border-2 border-slate-700 bg-white px-3 py-1 font-mono font-bold tracking-widest text-slate-900">
                {vehiculo.patente}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">Situación actual</span>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                vehiculo.enTaller ? "bg-sky-100 text-sky-800" : "bg-muted text-muted-foreground"
              }`}>
                {vehiculo.enTaller ? "En taller" : "Fuera del taller"}
              </span>
            </div>

            {vehiculo.enTaller && (
              <p className="text-sm">Orden abierta: <strong>#{vehiculo.ordenEnCursoId}</strong></p>
            )}

            <div className="space-y-3">
              <h3 className="flex items-center gap-2 font-semibold">
                <ClipboardList className="h-4 w-4" />
                Historial de órdenes ({vehiculo.historial.length})
              </h3>

              {vehiculo.historial.length === 0 ? (
                <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                  Este vehículo todavía no tiene órdenes registradas.
                </p>
              ) : (
                vehiculo.historial.map((orden) => (
                  <div key={orden.id} className="space-y-2 rounded-lg border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">Orden #{orden.id}</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs ${
                        orden.fechaEgreso ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800"
                      }`}>
                        {orden.estado}
                      </span>
                    </div>
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CalendarDays className="h-4 w-4" />
                      Ingreso: {formatDate(orden.fechaIngreso)}
                      {orden.fechaEgreso ? ` · Egreso: ${formatDate(orden.fechaEgreso)}` : " · Sin egreso"}
                    </p>
                    <p className="text-sm">
                      Servicios: {orden.servicios.join(", ") || "Sin servicios detallados"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
