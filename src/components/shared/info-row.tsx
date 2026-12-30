import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface InfoRowProps {
  label: string;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function InfoRow({ label, children, icon, className }: InfoRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 text-sm",
        className,
      )}
    >
      <span className="text-muted-foreground flex shrink-0 items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
        {icon}
        {label}
      </span>
      <span className="min-w-0 truncate text-right font-medium">
        {children}
      </span>
    </div>
  );
}
