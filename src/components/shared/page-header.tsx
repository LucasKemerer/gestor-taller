import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  icon?: ReactNode;
  backHref?: string;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  eyebrow,
  icon,
  backHref,
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-6 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {backHref && (
          <Button asChild variant="outline" size="icon" className="shrink-0">
            <Link href={backHref} aria-label="Volver">
              <ArrowLeft />
            </Link>
          </Button>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-muted-foreground pb-1 text-sm font-semibold tracking-wider uppercase">
              {eyebrow}
            </p>
          )}
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <span className="truncate">{title}</span>
            {icon}
          </h1>
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
