import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type EstadoTone = "info" | "warning" | "success" | "danger" | "neutral";

// Único lugar que traduce "tono" → colores del diseño
const TONE_CLASSES: Record<EstadoTone, string> = {
  info: "bg-tertiary/10 text-tertiary-strong",
  warning: "bg-warning-bg text-warning",
  success: "bg-success-bg text-success-text",
  danger: "bg-danger-bg text-danger-text",
  neutral: "bg-muted text-muted-foreground",
};

interface EstadoBadgeProps {
  label: string;
  tone: EstadoTone;
  className?: string;
}

export function EstadoBadge({ label, tone, className }: EstadoBadgeProps) {
  return (
    <Badge className={cn("shrink-0", TONE_CLASSES[tone], className)}>
      {label}
    </Badge>
  );
}
