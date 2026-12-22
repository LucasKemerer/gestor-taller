import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SectionProps {
  title: string;
  count?: number;
  action?: ReactNode;
  // Si isEmpty es true se muestra `empty` en lugar de los hijos
  isEmpty?: boolean;
  empty?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Section({
  title,
  count,
  action,
  isEmpty,
  empty,
  className,
  children,
}: SectionProps) {
  return (
    <section aria-label={title} className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold">{title}</h2>
          {count !== undefined && <Badge variant="secondary">{count}</Badge>}
        </div>
        {action}
      </div>
      {isEmpty ? empty : children}
    </section>
  );
}
