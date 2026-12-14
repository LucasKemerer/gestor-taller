"use client";

import { useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Car, ClipboardList, Plus, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { EmptyState } from "@/components/shared/empty-state";
import { Fab } from "@/components/shared/fab";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ClienteHero } from "@/components/clientes/cliente-hero";
import { ClienteEditDialog } from "@/components/clientes/cliente-edit-dialog";
import { VehiculoCard } from "@/components/vehiculos/vehiculo-card";
import { OrdenCard } from "@/components/ordenes/orden-card";
import { TurnoRow } from "@/components/turnos/turno-row";

import { useRemoteData } from "@/hooks/use-remote-data";
import { parseId } from "@/lib/params";
import { obtenerCliente, darDeBajaCliente } from "@/lib/api/clientes";
import { ApiError } from "@/lib/api/api-error";

export default function ClienteDetallePage() {
  const router = useRouter();
  const id = parseId(useParams<{ id: string }>().id);
  if (id === null) notFound(); // /clientes/abc → 404

  const {
    data: cliente,
    isLoading,
    error,
    reload,
  } = useRemoteData(`cliente:${id}`, () => obtenerCliente(id));
  const [editOpen, setEditOpen] = useState(false);
  const [bajaOpen, setBajaOpen] = useState(false);

  if (error instanceof ApiError && error.status === 404) notFound();

  const handleBaja = async () => {
    try {
      await darDeBajaCliente(id);
      toast.success("Cliente dado de baja");
      router.push("/clientes");
    } catch (e) {
      toast.error(
        e instanceof ApiError && e.status === 409
          ? "No se puede dar de baja: tiene una orden o turno pendiente"
          : "No se pudo dar de baja",
      );
      throw e; // para que ConfirmDialog quede abierto
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <div className="bg-muted h-40 animate-pulse rounded-xl" />
        <div className="bg-muted h-32 animate-pulse rounded-xl" />
        <div className="bg-muted h-32 animate-pulse rounded-xl" />
      </div>
    );
  }

  if (error || !cliente) {
    return (
      <div className="p-4">
        <PageHeader title="Ficha de cliente" backHref="/clientes" />
        <EmptyState
          icon={<TriangleAlert />}
          title="No pudimos cargar el cliente"
          description="Revisá tu conexión e intentá de nuevo."
          action={
            <Button variant="outline" onClick={reload}>
              Reintentar
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="p-4">
      <PageHeader title="Ficha de cliente" backHref="/clientes" />
      <div className="space-y-6">
        <ClienteHero
          cliente={cliente}
          onEdit={() => setEditOpen(true)}
          onDelete={() => setBajaOpen(true)}
        />

        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="space-y-6">
            {cliente.turnosProximos.length > 0 && (
              <Section
                title="Turnos próximos"
                count={cliente.turnosProximos.length}
              >
                <div className="space-y-2">
                  {cliente.turnosProximos.map((t) => (
                    <TurnoRow key={t.id} turno={t} />
                  ))}
                </div>
              </Section>
            )}
            <Section
              title="Vehículos atendidos"
              count={cliente.vehiculos.length}
              isEmpty={cliente.vehiculos.length === 0}
              empty={
                <EmptyState
                  className="py-8"
                  icon={<Car />}
                  title="Sin vehículos atendidos"
                  description="Aparecen acá cuando el cliente tenga una orden de trabajo."
                />
              }
            >
              <div className="grid gap-3">
                {cliente.vehiculos.map((v) => (
                  <VehiculoCard key={v.id} vehiculo={v} />
                ))}
              </div>
            </Section>
          </div>

          <Section
            className="lg:col-span-2"
            title="Órdenes de trabajo"
            count={cliente.ordenes.length}
            isEmpty={cliente.ordenes.length === 0}
            empty={
              <EmptyState
                className="py-8"
                icon={<ClipboardList />}
                title="Sin órdenes de trabajo"
                description="Las órdenes de este cliente aparecen acá."
              />
            }
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {cliente.ordenes.map((o) => (
                <OrdenCard key={o.id} orden={o} />
              ))}
            </div>
          </Section>
        </div>
      </div>
      <Fab
        label="Nueva orden"
        icon={<Plus className="stroke-3" />}
        onClick={() => toast.info("Disponible cuando armemos Órdenes")}
      />

      <ClienteEditDialog
        cliente={cliente}
        open={editOpen}
        onOpenChange={setEditOpen}
        onUpdated={reload}
      />
      <ConfirmDialog
        open={bajaOpen}
        onOpenChange={setBajaOpen}
        title="¿Dar de baja al cliente?"
        description="Dejará de aparecer en el listado. Sus órdenes y su historial se conservan."
        confirmLabel="Dar de baja"
        onConfirm={handleBaja}
      />
    </div>
  );
}
