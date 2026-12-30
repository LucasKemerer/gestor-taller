
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  CarFront,
  CheckCircle2,
  ClipboardList,
  Clock,
  Wrench,
} from "lucide-react";

import { obtenerSeguimiento } from "@/lib/api/ordenes";
import type { SeguimientoPublico } from "@/types/orden";
import { PlateBadge } from "@/components/shared/patente-badge";
import { formatFecha } from "@/lib/format";

export default function SeguimientoPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;

  const [seguimiento, setSeguimiento] =
    useState<SeguimientoPublico | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let activo = true;

    async function cargarSeguimiento() {
      try {
        setCargando(true);
        setError(false);

        const resultado = await obtenerSeguimiento(token);

        if (activo) {
          setSeguimiento(resultado);
        }
      } catch {
        if (activo) {
          setError(true);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarSeguimiento();

    return () => {
      activo = false;
    };
  }, [token]);

  if (cargando) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <p className="text-muted-foreground">
          Cargando seguimiento...
        </p>
      </main>
    );
  }

  if (error || !seguimiento) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center p-6">
        <div className="w-full rounded-2xl border bg-card p-8 text-center">
          <AlertCircle className="mx-auto mb-3 h-10 w-10 text-destructive" />

          <h1 className="text-xl font-bold">
            Seguimiento no disponible
          </h1>

          <p className="mt-2 text-muted-foreground">
            El enlace no existe o ya no está disponible.
            Verificá que hayas ingresado correctamente.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">

        {/* Encabezado */}
        <header className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Gestor de Taller
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Seguimiento de reparación
          </h1>

          <p className="mt-2 text-muted-foreground">
            Consultá el estado de tu vehículo.
          </p>
        </header>

        {/* Datos principales */}
        <section className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">
                Orden de trabajo
              </p>

              <h2 className="text-2xl font-bold">
                OT #{seguimiento.id}
              </h2>
            </div>

            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              {seguimiento.estadoLabel}
            </span>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <CarFront className="h-6 w-6 text-primary" />

            <div>
              <p className="font-semibold">
                {seguimiento.vehiculo.marca}{" "}
                {seguimiento.vehiculo.modelo}
              </p>

              <PlateBadge
                digitos={seguimiento.vehiculo.patente}
                size="sm"
              />
            </div>
          </div>

          {seguimiento.enEspera && (
            <div className="mt-5 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />

              <p>
                La reparación está momentáneamente en espera.
              </p>
            </div>
          )}
        </section>

        {/* Servicios */}
        <section className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <Wrench className="h-5 w-5 text-primary" />

            <h2 className="font-bold">
              Servicios de tu vehículo
            </h2>
          </div>

          <ul className="space-y-3">
            {seguimiento.servicios.map((servicio, index) => (
              <li
                key={`${servicio}-${index}`}
                className="flex items-center gap-2 rounded-lg bg-muted/50 p-3"
              >
                <CheckCircle2 className="h-4 w-4 text-primary" />

                {servicio}
              </li>
            ))}
          </ul>
        </section>

        {/* Progreso */}
        {seguimiento.progreso && (
          <section className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />

              <h2 className="font-bold">
                Progreso de reparación
              </h2>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Etapa {seguimiento.progreso.etapaActual} de{" "}
                {seguimiento.progreso.totalEtapas}
              </span>

              <span className="font-semibold">
                {Math.round(
                  (seguimiento.progreso.etapaActual /
                    seguimiento.progreso.totalEtapas) *
                    100,
                )}
                %
              </span>
            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${
                    (seguimiento.progreso.etapaActual /
                      seguimiento.progreso.totalEtapas) *
                    100
                  }%`,
                }}
              />
            </div>
          </section>
        )}

        {/* Historial */}
        <section className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />

            <h2 className="font-bold">
              Historial de la reparación
            </h2>
          </div>

          <div className="space-y-5">
            {seguimiento.historial.map((evento, index) => (
              <div
                key={`${evento.estado}-${index}`}
                className="flex gap-3"
              >
                <div className="flex flex-col items-center">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>

                  {index !== seguimiento.historial.length - 1 && (
                    <div className="mt-1 h-full min-h-8 w-px bg-border" />
                  )}
                </div>

                <div className="pb-2">
                  <p className="font-semibold">
                    {evento.estado}
                  </p>

                  {evento.etapa && (
                    <p className="text-sm text-muted-foreground">
                      Etapa: {evento.etapa}
                    </p>
                  )}

                  <p className="mt-1 text-sm text-muted-foreground">
                    Inicio: {formatFecha(evento.fechaInicio)}
                  </p>

                  {evento.fechaFin && (
                    <p className="text-sm text-muted-foreground">
                      Finalización: {formatFecha(evento.fechaFin)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pie */}
        <footer className="pb-4 text-center text-sm text-muted-foreground">
          Información de seguimiento proporcionada por el taller.
        </footer>

      </div>
    </main>
  );
}
