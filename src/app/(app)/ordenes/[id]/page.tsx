
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ClipboardList,
  CarFront,
  UserRound,
  CalendarDays,
  Wrench,
  Package,
  Clock,
  ClipboardCheck,
  ExternalLink,
  TriangleAlert,
  ArrowLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { PageHeader } from "@/components/shared/page-header";
import {
  EstadoBadge,
  type EstadoTone,
} from "@/components/shared/estado-badge";
import { PlateBadge } from "@/components/shared/patente-badge";

import { obtenerOrden } from "@/lib/api/ordenes";
import { formatFecha } from "@/lib/format";
import type { OrdenDetalle } from "@/types/orden";

function obtenerTono(orden: OrdenDetalle): EstadoTone {
  if (orden.fechaEgreso !== null) return "success";
  if (orden.enEspera) return "warning";
  return "info";
}

function formatImporte(importe: number) {
  return importe.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  });
}

function formatTelefono(telefono: string) {
  const numero = telefono.replace(/\D/g, "");
  const numeroSinPrefijo = numero.startsWith("549")
    ? numero.slice(3)
    : numero;

  return `+549 ${numeroSinPrefijo}`;
}

export default function OrdenDetallePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const id = Number(params.id);

  const [orden, setOrden] = useState<OrdenDetalle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!Number.isInteger(id) || id <= 0) {
      setError(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(false);

    obtenerOrden(id)
      .then((result) => {
        if (!cancelled) setOrden(result);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen p-4">
        <PageHeader title="Orden de trabajo" backHref="/ordenes" />
        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
          <div className="h-48 animate-pulse rounded-xl bg-muted" />
          <div className="h-48 animate-pulse rounded-xl bg-muted" />
        </div>
      </main>
    );
  }

  if (error || !orden) {
    return (
      <main className="min-h-screen p-4">
        <PageHeader title="Orden de trabajo" backHref="/ordenes" />
        <section className="rounded-xl border border-dashed p-8 text-center">
          <TriangleAlert className="mx-auto mb-3 h-8 w-8 text-destructive" />
          <h2 className="font-semibold">
            No pudimos cargar la orden
          </h2>
          <p className="my-2 text-sm text-muted-foreground">
            La orden no existe o ocurrió un problema al consultar sus datos.
          </p>
          <Button onClick={() => router.refresh()}>
            Reintentar
          </Button>
        </section>
      </main>
    );
  }

  const totalServicios = orden.servicios.reduce(
    (total, servicio) =>
      total + servicio.importeMateriales + servicio.importeManoObra,
    0,
  );

  const totalRepuestos = orden.repuestos.reduce(
    (total, repuesto) => total + repuesto.importe,
    0,
  );

  return (
    <main className="min-h-screen space-y-6 p-4 pb-10">
      <PageHeader
        title={`OT #${orden.id}`}
        eyebrow="Detalle de orden de trabajo"
        icon={<ClipboardList className="h-7 w-7 text-primary" />}
        backHref="/ordenes"
        actions={
          <EstadoBadge
            label={orden.estadoLabel}
            tone={obtenerTono(orden)}
          />
        }
      />

      {/* VEHÍCULO Y CLIENTE */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="gap-3 p-5">
          <div className="flex items-center gap-2 font-semibold">
            <CarFront className="h-5 w-5 text-primary" />
            Vehículo
          </div>

          <div>
            <p className="text-lg font-semibold">
              {orden.vehiculo.marca} {orden.vehiculo.modelo}
            </p>
            <PlateBadge
              digitos={orden.vehiculo.patente}
              size="sm"
            />
          </div>

          <p className="text-sm text-muted-foreground">
            ID de vehículo: {orden.vehiculo.id}
          </p>
        </Card>

        <Card className="gap-3 p-5">
          <div className="flex items-center gap-2 font-semibold">
            <UserRound className="h-5 w-5 text-primary" />
            Cliente
          </div>

          <p className="text-lg font-semibold">
            {orden.cliente.nombre} {orden.cliente.apellido}
          </p>

          <p className="text-sm text-muted-foreground">
            Teléfono: {formatTelefono(orden.cliente.telefono)}
          </p>

          <p className="text-sm text-muted-foreground">
            ID de cliente: {orden.cliente.id}
          </p>
        </Card>
      </div>

      {/* INFORMACIÓN GENERAL */}
      <Card className="gap-4 p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <CalendarDays className="h-5 w-5 text-primary" />
          Información general
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Fecha de ingreso</p>
            <p className="font-medium">{formatFecha(orden.fechaIngreso)}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Fecha de egreso</p>
            <p className="font-medium">
              {orden.fechaEgreso
                ? formatFecha(orden.fechaEgreso)
                : "Pendiente"}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Turno de origen</p>
            <p className="font-medium">#{orden.turnoId}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Estado actual</p>
            <EstadoBadge
              label={orden.estadoLabel}
              tone={obtenerTono(orden)}
            />
          </div>
        </div>
      </Card>

      {/* SERVICIOS */}
      <Card className="gap-4 p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <Wrench className="h-5 w-5 text-primary" />
          Servicios realizados / solicitados
        </h2>

        {orden.servicios.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay servicios registrados.
          </p>
        ) : (
          <div className="space-y-3">
            {orden.servicios.map((servicio) => (
              <div
                key={servicio.detalleId}
                className="rounded-lg border p-3"
              >
                <p className="font-medium">{servicio.nombre}</p>
                <div className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  <p className="text-muted-foreground">
                    Materiales: {formatImporte(servicio.importeMateriales)}
                  </p>
                  <p className="text-muted-foreground">
                    Mano de obra: {formatImporte(servicio.importeManoObra)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* REPUESTOS */}
      <Card className="gap-4 p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <Package className="h-5 w-5 text-primary" />
          Repuestos
        </h2>

        {orden.repuestos.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay repuestos registrados.
          </p>
        ) : (
          <div className="space-y-3">
            {orden.repuestos.map((repuesto) => (
              <div
                key={repuesto.detalleId}
                className="flex flex-col justify-between gap-2 rounded-lg border p-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium">{repuesto.nombre}</p>
                  <p className="text-sm text-muted-foreground">
                    Cantidad: {repuesto.cantidad} {repuesto.unidad}
                  </p>
                </div>
                <p className="font-semibold">
                  {formatImporte(repuesto.importe)}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* PRESUPUESTO */}
      <Card className="gap-4 p-5">
        <h2 className="font-semibold">Resumen de importes</h2>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Servicios</span>
            <span>{formatImporte(totalServicios)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Repuestos</span>
            <span>{formatImporte(totalRepuestos)}</span>
          </div>
          <div className="flex justify-between border-t pt-3 text-base font-bold">
            <span>Total</span>
            <span>{formatImporte(orden.total)}</span>
          </div>
        </div>

        {!orden.permiteEditarImportes && (
          <p className="text-xs text-muted-foreground">
            Los importes no se pueden modificar en el estado actual.
          </p>
        )}
      </Card>

      {/* HISTORIAL */}
      <Card className="gap-4 p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <Clock className="h-5 w-5 text-primary" />
          Historial de la orden
        </h2>

        {orden.historial.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay movimientos registrados.
          </p>
        ) : (
          <div className="space-y-4">
            {orden.historial.map((movimiento) => (
              <div
                key={movimiento.id}
                className="border-l-2 border-primary pl-4"
              >
                <p className="font-semibold">{movimiento.estado}</p>

                {movimiento.etapa && (
                  <p className="text-sm text-muted-foreground">
                    Etapa: {movimiento.etapa}
                  </p>
                )}

                <p className="text-sm text-muted-foreground">
                  Inicio: {formatFecha(movimiento.fechaInicio)}
                </p>

                {movimiento.fechaFin && (
                  <p className="text-sm text-muted-foreground">
                    Fin: {formatFecha(movimiento.fechaFin)}
                  </p>
                )}

                <p className="text-sm text-muted-foreground">
                  Usuario: {movimiento.usuario}
                </p>

                {movimiento.observacion && (
                  <p className="mt-1 text-sm">
                    {movimiento.observacion}
                  </p>
                )}

                {movimiento.esEspera && (
                  <EstadoBadge label="En espera" tone="warning" />
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* INSPECCIÓN */}
      <Card className="gap-4 p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <ClipboardCheck className="h-5 w-5 text-primary" />
          Inspección de ingreso
        </h2>

        {!orden.inspeccion ? (
          <p className="text-sm text-muted-foreground">
            No hay una inspección registrada.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <p>
              <span className="text-muted-foreground">Kilometraje: </span>
              {orden.inspeccion.kilometraje.toLocaleString("es-AR")} km
            </p>
            <p>
              <span className="text-muted-foreground">Combustible: </span>
              {orden.inspeccion.nivelCombustible}
            </p>
            <p>
              <span className="text-muted-foreground">Rueda auxiliar: </span>
              {orden.inspeccion.ruedaAuxilioPresente ? "Sí" : "No"}
            </p>
            <p>
              <span className="text-muted-foreground">Firma del cliente: </span>
              {orden.inspeccion.firmaConformidadCliente ? "Sí" : "No"}
            </p>
            <p>
              <span className="text-muted-foreground">Daños en carrocería: </span>
              {orden.inspeccion.danosCarroceria || "No especificado"}
            </p>
            <p>
              <span className="text-muted-foreground">Daños en cristales: </span>
              {orden.inspeccion.danosCristales || "No especificado"}
            </p>
            <p className="sm:col-span-2">
              <span className="text-muted-foreground">Pertenencias: </span>
              {orden.inspeccion.pertenenciasDeclaradas || "No especificadas"}
            </p>
            <p className="text-sm text-muted-foreground sm:col-span-2">
              Fecha: {formatFecha(orden.inspeccion.fechaInspeccion)}
            </p>

            {orden.inspeccion.urlFotosInspeccion.length > 0 && (
              <div className="sm:col-span-2">
                <p className="mb-2 font-medium">Fotos de inspección</p>
                <div className="flex flex-wrap gap-2">
                  {orden.inspeccion.urlFotosInspeccion.map((url, index) => (
                    <a
                      key={`${url}-${index}`}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-primary underline"
                    >
                      Foto {index + 1}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* SEGUIMIENTO */}
      <Card className="gap-3 p-5">
        <h2 className="font-semibold">Seguimiento público</h2>
        <p className="text-sm text-muted-foreground">
          Compartí este enlace para que el cliente consulte el estado de su orden.
        </p>

        <Button
          variant="outline"
          className="w-fit"
          onClick={() => {
            const url = `${window.location.origin}${orden.linkSeguimiento}`;
            window.open(url, "_blank", "noopener,noreferrer");
          }}
        >
          <ExternalLink className="mr-2 h-4 w-4" />
          Abrir seguimiento
        </Button>
      </Card>

      <Button
        variant="outline"
        className="w-full sm:w-fit"
        onClick={() => router.push("/ordenes")}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver a órdenes
      </Button>
    </main>
  );
}
