
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CarFront,
  Search,
  Plus,
  LayoutGrid,
  Wrench,
  CircleOff,
  TriangleAlert,
  SearchX,
} from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { PageHeader } from "@/components/shared/page-header";
import { FilterTabs } from "@/components/shared/filter-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { Fab } from "@/components/shared/fab";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

import { VehiculoCard } from "@/components/vehiculos/vehiculo-card";
import { VehiculoCardSkeleton } from "@/components/vehiculos/vehiculo-card-skeleton";
import { VehiculoFormDialog } from "@/components/vehiculos/vehiculo-form-dialog";
import { VehiculoDetailDialog } from "@/components/vehiculos/vehiculo-detail-dialog";

import {
  darDeBajaVehiculo,
  listarVehiculos,
  type FiltroVehiculos,
} from "@/lib/api/vehiculos";

import type { VehiculoResumen } from "@/types/vehiculo";

export default function VehiculosPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState<FiltroVehiculos>("todos");
  const [refresh, setRefresh] = useState(0);

  const [items, setItems] = useState<VehiculoResumen[]>([]);
  const [counts, setCounts] = useState({
    todos: 0,
    taller: 0,
    sinActividad: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<VehiculoResumen | null>(null);

  const [detailId, setDetailId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const [vehicleToRemove, setVehicleToRemove] =
    useState<VehiculoResumen | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      300
    );

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(false);

    listarVehiculos(filter, debouncedSearch)
      .then((result) => {
        if (!cancelled) {
          setItems(result.items);
          setCounts(result.conteos);
        }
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
  }, [filter, debouncedSearch, refresh]);

  const filters = useMemo(
    () => [
      {
        value: "todos" as FiltroVehiculos,
        label: "Todos",
        count: counts.todos,
        icon: <LayoutGrid className="h-4 w-4" />,
      },
      {
        value: "taller" as FiltroVehiculos,
        label: "En taller",
        count: counts.taller,
        icon: <Wrench className="h-4 w-4" />,
      },
      {
        value: "sinActividad" as FiltroVehiculos,
        label: "Sin actividad",
        count: counts.sinActividad,
        icon: <CircleOff className="h-4 w-4" />,
      },
    ],
    [counts]
  );

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(vehicle: VehiculoResumen) {
    setEditing(vehicle);
    setFormOpen(true);
  }

  function saved() {
    setRefresh((value) => value + 1);
  }

  function remove(vehicle: VehiculoResumen) {
    setVehicleToRemove(vehicle);
  }

  async function confirmRemove() {
    if (!vehicleToRemove) return;

    try {
      await darDeBajaVehiculo(vehicleToRemove.id);
      toast.success("Vehículo dado de baja.");
      saved();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "No se pudo dar de baja el vehículo."
      );
      throw err;
    }
  }

  const noResults = debouncedSearch.length > 0;

  return (
    <main className="min-h-screen p-4 pb-28">
      <PageHeader
        title="Vehículos"
        eyebrow="Directorio del taller"
        icon={<CarFront className="h-7 w-7 text-primary" />}
        actions={
          <span className="rounded-full border bg-card px-3 py-1 text-sm">
            {counts.todos} vehículos
          </span>
        }
      />

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por patente, marca o modelo..."
          className="bg-card py-6 pl-10 shadow-sm"
        />
      </div>

      <div className="my-6">
        <FilterTabs
          options={filters}
          activeFilter={filter}
          onFilterChange={(value) =>
            setFilter(value as FiltroVehiculos)
          }
          ariaLabel="Filtrar vehículos"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <VehiculoCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <section className="rounded-xl border border-dashed p-8 text-center">
          <TriangleAlert className="mx-auto mb-3 h-8 w-8 text-destructive" />
          <h2 className="font-semibold">
            No pudimos cargar los vehículos
          </h2>
          <p className="my-2 text-sm text-muted-foreground">
            Revisá tu conexión e intentá nuevamente.
          </p>
          <Button onClick={saved}>Reintentar</Button>
        </section>
      ) : items.length === 0 ? (
        <EmptyState
          icon={noResults ? <SearchX /> : <CarFront />}
          title={
            noResults
              ? "Sin resultados"
              : "Todavía no hay vehículos"
          }
          description={
            noResults
              ? `No encontramos vehículos que coincidan con "${debouncedSearch}".`
              : "Registrá el primer vehículo para comenzar a llevar su historial."
          }
          action={
            noResults ? (
              <Button
                variant="outline"
                onClick={() => setSearch("")}
              >
                Limpiar búsqueda
              </Button>
            ) : (
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Nuevo vehículo
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {items.map((vehicle) => (
            <VehiculoCard
              key={vehicle.id}
              vehiculo={vehicle}
              onSelect={(id) => {
                setDetailId(id);
                setDetailOpen(true);
              }}
              onEdit={openEdit}
              onRemove={remove}
            />
          ))}
        </div>
      )}

      <Fab
        label="Nuevo vehículo"
        icon={<Plus className="mr-2 h-4 w-4" />}
        onClick={openCreate}
      />

      <VehiculoFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        vehiculo={editing}
        onSaved={saved}
      />

      <ConfirmDialog
        open={vehicleToRemove !== null}
        onOpenChange={(open) => {
          if (!open) setVehicleToRemove(null);
        }}
        title="Dar de baja vehículo"
        description={
          vehicleToRemove
            ? `¿Estás seguro de que querés dar de baja el vehículo ${vehicleToRemove.patente}? Esta acción lo quitará del listado activo.`
            : ""
        }
        confirmLabel="Dar de baja"
        onConfirm={confirmRemove}
      />

      <VehiculoDetailDialog
        id={detailId}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </main>
  );
}
