"use client";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClienteCardSkeleton } from "@/components/clientes/cliente-card-skeleton";
import {
  User,
  Users,
  Search,
  ScanLine,
  LayoutGrid,
  Wrench,
  UserRoundPlus,
  Clock,
  TriangleAlert,
  SearchX,
} from "lucide-react";

import { FilterTabs, FilterOption } from "@/components/shared/filter-tabs";
import { useState, useEffect } from "react";

import { ClienteCard } from "@/components/clientes/cliente-card";

import { toast } from "sonner";
import { ClienteFormDialog } from "@/components/clientes/cliente-form-dialog";
import type { ClienteCreado, ListadoClientesResponse } from "@/types/cliente";
import { listarClientes } from "@/lib/api/clientes";
import { useDebounce } from "@/hooks/use-debounce";
import { EmptyState } from "@/components/shared/empty-state";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Fab } from "@/components/shared/fab";

export default function ClientesPage() {
  // BUSCADOR //////////////////
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim(), 300);

  // FILTROS //////////////////

  const [activeFilter, setActiveFilter] = useState("todos");
  const [refreshKey, setRefreshKey] = useState(0);

  type Resultado =
    | { key: string; status: "ok"; data: ListadoClientesResponse }
    | { key: string; status: "error" };

  const [resultado, setResultado] = useState<Resultado | null>(null);

  // Identifica el pedido actual: cambia si cambia el filtro o si se pide refrescar
  const requestKey = `${activeFilter}:${debouncedSearch}:${refreshKey}`;
  // Si lo que tengo guardado no es de este pedido, estoy cargando (se calcula, no se guarda)
  const isLoading = resultado?.key !== requestKey;
  const hasError = !isLoading && resultado?.status === "error";
  const clientes = resultado?.status === "ok" ? resultado.data.items : [];
  const conteos = resultado?.status === "ok" ? resultado.data.conteos : null;

  useEffect(() => {
    let ignore = false;

    listarClientes(activeFilter, debouncedSearch)
      .then((data) => {
        if (!ignore) setResultado({ key: requestKey, status: "ok", data });
      })
      .catch(() => {
        if (!ignore) setResultado({ key: requestKey, status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [activeFilter, debouncedSearch, refreshKey, requestKey]);

  // valores para los filtros
  const configFilters: FilterOption[] = [
    {
      value: "todos",
      label: "Todos",
      count: conteos?.todos ?? 0, // a futuro este numero deberia venir del fetch anterior
      icon: (
        <LayoutGrid className="text-muted-foreground h-4 w-4 group-aria-pressed:text-white" />
      ),
    },
    {
      value: "taller",
      label: "En taller",
      count: conteos?.taller ?? 0,
      icon: (
        <Wrench className="text-muted-foreground h-4 w-4 group-aria-pressed:text-white" />
      ),
    },
    {
      value: "turno",
      label: "Turno pendiente",
      count: conteos?.turno ?? 0,
      icon: (
        <Clock className="text-muted-foreground h-4 w-4 group-aria-pressed:text-white" />
      ),
    },
  ];
  // FIN DE LOS FILTROS //////////////////////////////////

  function handleRetry() {
    setRefreshKey((k) => k + 1);
  }

  const router = useRouter();

  // DIALOG ALTA CLIENTE
  const [dialogOpen, setDialogOpen] = useState(false);

  function handleCreated(cliente: ClienteCreado) {
    console.log("Cliente creado:", cliente);
    toast.success(`${cliente.nombre} ${cliente.apellido} guardado`);
    setRefreshKey((k) => k + 1); // vuelve a correr el efecto de arriba
  }

  function getEmptyContent() {
    // Usa debouncedSearch (no search) para que el mensaje coincida con la lista que se ve
    if (debouncedSearch) {
      return {
        icon: <SearchX />,
        title: "Sin resultados",
        description: `No encontramos clientes que coincidan con "${debouncedSearch}".`,
        action: <Button onClick={() => setSearch("")}>Limpiar búsqueda</Button>,
        iconClassName: "text-tertiary h-6 w-6",
      };
    }

    if (activeFilter !== "todos") {
      const textos: Record<string, { title: string; description: string }> = {
        taller: {
          title: "No hay clientes en taller",
          description:
            "Cuando ingrese un vehículo con una orden abierta, aparece acá.",
        },
        turno: {
          title: "No hay clientes con turno pendiente",
          description: "Los turnos que se soliciten o se carguen aparecen acá.",
        },
      };
      const texto = textos[activeFilter] ?? {
        title: "Sin clientes en esta vista",
      };

      return {
        icon: <Users />,
        ...texto,
        action: (
          <Button onClick={() => setActiveFilter("todos")}>Ver todos</Button>
        ),
      };
    }

    // Sin filtro ni búsqueda: no hay ningún cliente cargado
    return {
      icon: <Users />,
      title: "Todavía no hay clientes",
      description:
        "Cargá el primero para empezar a registrar turnos y órdenes.",
      action: (
        <Button onClick={() => setDialogOpen(true)}>
          <UserRoundPlus /> Nuevo cliente
        </Button>
      ),
    };
  }

  return (
    <div className="p-4">
      <PageHeader
        eyebrow="Directorio activo"
        title="Clientes"
        icon={<Users className="stroke-3" />}
        actions={
          <Badge variant="outline" className="items-center">
            <User className="text-tertiary" />
            {conteos?.todos ?? 0} clientes
          </Badge>
        }
      />

      <div className="relative">
        <Search className="text-tertiary absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, patente, teléfono..."
          className="bg-card border-slate-300 p-6 pl-10 shadow-sm"
        />
        <button className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full lg:hidden">
          <ScanLine className="h-6 w-6 text-slate-600" />
        </button>
      </div>
      <div className="mt-6 mb-4">
        <FilterTabs
          options={configFilters}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          ariaLabel="Filtrar clientes"
        />
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <ClienteCardSkeleton key={i} />
          ))}
        </div>
      ) : hasError ? (
        <EmptyState
          icon={<TriangleAlert />}
          title="No pudimos cargar los clientes"
          description="Revisá tu conexión e intentá de nuevo."
          action={<Button onClick={handleRetry}>Reintentar</Button>}
          iconClassName="text-tertiary h-6 w-6"
        />
      ) : clientes.length === 0 ? (
        <EmptyState {...getEmptyContent()} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {clientes.map((cliente) => (
            <ClienteCard
              key={cliente.id}
              cliente={cliente}
              onSelect={(id) => router.push(`/clientes/${id}`)}
            />
          ))}
        </div>
      )}
      <Fab
        label="Nuevo Cliente"
        icon={<UserRoundPlus className="stroke-3" />}
        onClick={() => setDialogOpen(true)}
      />

      <ClienteFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreated={handleCreated}
      />
    </div>
  );
}
