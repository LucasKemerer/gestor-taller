
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function VehiculoCardSkeleton() {
  return (
    <Card className="m-2 gap-3 p-4">
      {/* Fila superior: vehículo y estado */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Skeleton className="h-5 w-20 shrink-0 rounded-full" />
      </div>

      {/* Panel de patente y situación */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 p-3">
        <div className="flex w-full flex-col gap-2">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-3 w-40" />
        </div>
        <Skeleton className="h-5 w-5 shrink-0 rounded" />
      </div>

      {/* Fila de acciones */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 flex-1 rounded-md" />
        <Skeleton className="h-9 w-9 shrink-0 rounded-md" />
        <Skeleton className="h-9 w-9 shrink-0 rounded-md" />
      </div>
    </Card>
  );
}
