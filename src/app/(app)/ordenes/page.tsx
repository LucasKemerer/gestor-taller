
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Search,
  LayoutGrid,
  Wrench,
  CheckCircle2,
  TriangleAlert,
  SearchX,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { PageHeader } from "@/components/shared/page-header";
import { FilterTabs } from "@/components/shared/filter-tabs";
import { EmptyState } from "@/components/shared/empty-state";

import { OrdenCard } from "@/components/ordenes/orden-card";
import { OrdenCardSkeleton } from "@/components/ordenes/orden-card-skeleton";

import { listarOrdenes } from "@/lib/api/ordenes";
import type { FiltroOrdenes, OrdenResumen } from "@/types/orden";

import { useRouter } from "next/navigation";

export default function OrdenesPage() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filter, setFilter] = useState<FiltroOrdenes>("enTaller");
  const [refresh, setRefresh] = useState(0);

  const [items, setItems] = useState<OrdenResumen[]>([]);
  const [counts, setCounts] = useState({
    todos: 0,
    enTaller: 0,
    cerradas: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Debounce del buscador
  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      300,
    );

    return () => window.clearTimeout(timer);
  }, [search]);

  // Carga de órdenes
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(false);

    listarOrdenes(filter, debouncedSearch)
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

  // Configuración de filtros
  const filters = useMemo(
    () => [
      {
        value: "todos" as FiltroOrdenes,
        label: "Todos",
        count: counts.todos,
        icon: <LayoutGrid className="h-4 w-4" />,
      },
      {
        value: "enTaller" as FiltroOrdenes,
        label: "En taller",
        count: counts.enTaller,
        icon: <Wrench className="h-4 w-4" />,
      },
      {
        value: "cerradas" as FiltroOrdenes,
        label: "Cerradas",
        count: counts.cerradas,
        icon: <CheckCircle2 className="h-4 w-4" />,
      },
    ],
    [counts],
  );

  function retry() {
    setRefresh((value) => value + 1);
  }

  const noResults = debouncedSearch.length > 0;

  function getEmptyContent() {
    if (noResults) {
      return {
        icon: <SearchX />,
        title: "Sin resultados",
        description: `No encontramos órdenes que coincidan con "${debouncedSearch}".`,
        action: (
          <Button variant="outline" onClick={() => setSearch("")}>
            Limpiar búsqueda
          </Button>
        ),
      };
    }

    if (filter === "enTaller") {
      return {
        icon: <Wrench />,
        title: "No hay órdenes en taller",
        description:
          "Cuando ingresen vehículos al taller, sus órdenes aparecerán acá.",
        action: (
          <Button variant="outline" onClick={() => setFilter("todos")}>
            Ver todas
          </Button>
        ),
      };
    }

    if (filter === "cerradas") {
      return {
        icon: <CheckCircle2 />,
        title: "No hay órdenes cerradas",
        description:
          "Las órdenes que tengan fecha de egreso aparecerán en esta sección.",
        action: (
          <Button variant="outline" onClick={() => setFilter("todos")}>
            Ver todas
          </Button>
        ),
      };
    }

    return {
      icon: <ClipboardList />,
      title: "Todavía no hay órdenes",
      description:
        "Las órdenes de trabajo aparecerán acá cuando se registren ingresos de vehículos.",
    };
  }

  return (
    <main className="min-h-screen p-4 pb-28">
      <PageHeader
        title="Órdenes"
        eyebrow="Gestión del taller"
        icon={<ClipboardList className="h-7 w-7 text-primary" />}
        actions={
          <span className="rounded-full border bg-card px-3 py-1 text-sm">
            {counts.todos} órdenes
          </span>
        }
      />

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por OT, patente, marca o modelo..."
          className="bg-card py-6 pl-10 shadow-sm"
        />
      </div>

      <div className="my-6">
        <FilterTabs
          options={filters}
          activeFilter={filter}
          onFilterChange={(value) => setFilter(value as FiltroOrdenes)}
          ariaLabel="Filtrar órdenes"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <OrdenCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<TriangleAlert />}
          title="No pudimos cargar las órdenes"
          description="Revisá tu conexión e intentá nuevamente."
          action={<Button onClick={retry}>Reintentar</Button>}
        />
      ) : items.length === 0 ? (
        <EmptyState {...getEmptyContent()} />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {items.map((orden) => (
            <OrdenCard
              key={orden.id}
              orden={orden}
              onSelect={(id) => router.push(`/ordenes/${id}`)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
