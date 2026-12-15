"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CarFront, Search, Plus, Pencil, Trash2, Eye,
  LayoutGrid, Wrench, CircleOff, TriangleAlert, SearchX,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { VehiculoFormDialog } from "@/components/vehiculos/vehiculo-form-dialog";
import { VehiculoDetailDialog } from "@/components/vehiculos/vehiculo-detail-dialog";
import { darDeBajaVehiculo, listarVehiculos, type FiltroVehiculos } from "@/lib/api/vehiculos";
import type { VehiculoResumen } from "@/types/vehiculo";

export default function VehiculosPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState<FiltroVehiculos>("todos");
  const [refresh, setRefresh] = useState(0);
  const [items, setItems] = useState<VehiculoResumen[]>([]);
  const [counts, setCounts] = useState({ todos: 0, taller: 0, sinActividad: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<VehiculoResumen | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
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
      { value: "todos" as FiltroVehiculos, label: "Todos", count: counts.todos, icon: <LayoutGrid className="h-4 w-4" /> },
      { value: "taller" as FiltroVehiculos, label: "En taller", count: counts.taller, icon: <Wrench className="h-4 w-4" /> },
      { value: "sinActividad" as FiltroVehiculos, label: "Sin actividad", count: counts.sinActividad, icon: <CircleOff className="h-4 w-4" /> },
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

  async function remove(vehicle: VehiculoResumen) {
    const accepted = window.confirm(
      `¿Dar de baja el vehículo ${vehicle.patente}? Esta acción lo quitará del listado activo.`
    );
    if (!accepted) return;

    try {
      await darDeBajaVehiculo(vehicle.id);
      toast.success("Vehículo dado de baja.");
      saved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo dar de baja el vehículo.");
    }
  }

  const noResults = debouncedSearch.length > 0;

  return (
    <main className="min-h-screen p-4 pb-28">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary p-2 text-primary-foreground">
            <CarFront className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Directorio del taller
            </p>
            <h1 className="text-2xl font-bold tracking-tight">Vehículos</h1>
          </div>
        </div>
        <span className="rounded-full border bg-card px-3 py-1 text-sm">
          {counts.todos} vehículos
        </span>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por patente, marca o modelo..."
          className="bg-card py-6 pl-10 shadow-sm"
        />
      </div>

      <div className="my-6 flex flex-wrap gap-2">
        {filters.map((item) => {
          const active = filter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={active}
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-muted"
              }`}
            >
              {item.icon}
              {item.label}
              <span className="opacity-75">({item.count})</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : error ? (
        <section className="rounded-xl border border-dashed p-8 text-center">
          <TriangleAlert className="mx-auto mb-3 h-8 w-8 text-destructive" />
          <h2 className="font-semibold">No pudimos cargar los vehículos</h2>
          <p className="my-2 text-sm text-muted-foreground">Revisá tu conexión e intentá nuevamente.</p>
          <Button onClick={saved}>Reintentar</Button>
        </section>
      ) : items.length === 0 ? (
        <section className="rounded-xl border border-dashed bg-card p-8 text-center">
          {noResults ? (
            <SearchX className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          ) : (
            <CarFront className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          )}
          <h2 className="font-semibold">{noResults ? "Sin resultados" : "Todavía no hay vehículos"}</h2>
          <p className="my-2 text-sm text-muted-foreground">
            {noResults
              ? `No encontramos vehículos que coincidan con “${debouncedSearch}”.`
              : "Registrá el primer vehículo para comenzar a llevar su historial."}
          </p>
          {noResults ? (
            <Button variant="outline" onClick={() => setSearch("")}>Limpiar búsqueda</Button>
          ) : (
            <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Nuevo vehículo</Button>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {items.map((vehicle) => (
            <article key={vehicle.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate font-semibold">{vehicle.marca} {vehicle.modelo}</h2>
                  <p className="text-xs capitalize text-muted-foreground">{vehicle.tipoVehiculo}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  vehicle.enTaller ? "bg-sky-100 text-sky-800" : "bg-muted text-muted-foreground"
                }`}>
                  {vehicle.enTaller ? "En taller" : "Fuera del taller"}
                </span>
              </div>

              <div className="inline-flex w-fit items-center rounded-md border-2 border-slate-700 bg-white px-3 py-1 font-mono font-bold tracking-widest text-slate-900">
                {vehicle.patente}
              </div>

              <p className="text-sm text-muted-foreground">
                {vehicle.enTaller
                  ? `Orden #${vehicle.ordenEnCursoId} en curso`
                  : vehicle.ultimoEgreso
                    ? `Último servicio: ${new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(vehicle.ultimoEgreso))}`
                    : "Sin servicios registrados"}
              </p>

              <div className="mt-auto flex flex-wrap gap-2 border-t pt-3">
                <Button size="sm" variant="outline" onClick={() => { setDetailId(vehicle.id); setDetailOpen(true); }}>
                  <Eye className="mr-1 h-4 w-4" />Ficha
                </Button>
                <Button size="sm" variant="outline" onClick={() => openEdit(vehicle)}>
                  <Pencil className="mr-1 h-4 w-4" />Editar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => remove(vehicle)}
                  disabled={vehicle.enTaller}
                  title={vehicle.enTaller ? "No se puede dar de baja con una orden abierta" : "Dar de baja"}
                >
                  <Trash2 className="mr-1 h-4 w-4" />Baja
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="fixed bottom-20 right-5 z-30">
        <Button onClick={openCreate} className="rounded-full px-5 shadow-lg">
          <Plus className="mr-2 h-4 w-4" />Nuevo vehículo
        </Button>
      </div>

      <VehiculoFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        vehiculo={editing}
        onSaved={saved}
      />
      <VehiculoDetailDialog id={detailId} open={detailOpen} onOpenChange={setDetailOpen} />
    </main>
  );
}
