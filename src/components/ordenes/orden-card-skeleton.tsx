import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function OrdenCardSkeleton() {
  return (
    <Card className="gap-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-28 rounded-full" />
        </div>
        <Skeleton className="h-4 w-20" />
      </div>

      <Skeleton className="h-4 w-3/4" />

      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-6 w-24" />
      </div>

      <Skeleton className="h-2 w-full rounded-full" />

      <Skeleton className="h-8 w-full rounded-md" />
    </Card>
  );
}