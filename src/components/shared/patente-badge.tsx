import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const plateVariants = cva(
  "inline-flex w-fit shrink-0 flex-col overflow-hidden bg-white border-zinc-900 select-none shadow-xs",
  {
    variants: {
      type: {
        mercosur: "",
        nacional: "",
      },
      size: {
        sm: "rounded border-[1.5px]",
        md: "rounded border-2",
        lg: "rounded border-2",
      },
    },
    compoundVariants: [
      // Marco blanco lateral e inferior que rodea al bloque negro en la patente de 6 dígitos
      { type: "nacional", size: "sm", className: "px-[3px] pb-[3px]" },
      { type: "nacional", size: "md", className: "px-1 pb-1" },
      { type: "nacional", size: "lg", className: "px-1 pb-1" },
    ],
    defaultVariants: {
      type: "mercosur",
      size: "md",
    },
  },
);

const headerVariants = cva(
  "flex w-full items-center justify-center font-bold leading-none uppercase",
  {
    variants: {
      type: {
        mercosur: "bg-[#003399] text-white",
        nacional: "bg-white text-sky-500",
      },
      size: {
        sm: "h-0.5",
        md: "h-2.5 px-1.5 text-[6px] tracking-[0.18em]",
        lg: "h-3.5 px-2 text-[7px] tracking-[0.16em]",
      },
    },
    defaultVariants: {
      type: "mercosur",
      size: "md",
    },
  },
);

const digitsVariants = cva(
  "text-center font-mono font-extrabold uppercase leading-none",
  {
    variants: {
      type: {
        mercosur: "text-zinc-950",
        nacional: "bg-zinc-950 text-white rounded-[2px]",
      },
      size: {
        sm: "px-2 py-0.5 text-xs tracking-wider",
        md: "px-3 py-1 text-sm tracking-widest",
        lg: "px-3.5 py-1.5 text-base tracking-widest",
      },
    },
    compoundVariants: [
      { type: "nacional", size: "sm", className: "px-1.5 py-[2px]" },
      { type: "nacional", size: "md", className: "px-2.5 py-0.5" },
      { type: "nacional", size: "lg", className: "px-3 py-1" },
    ],
    defaultVariants: {
      type: "mercosur",
      size: "md",
    },
  },
);

function parsePlate(raw: string) {
  const clean = raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

  if (clean.length === 6) {
    return {
      type: "nacional" as const,
      formatted: `${clean.slice(0, 3)} ${clean.slice(3)}`,
    };
  }

  if (clean.length === 7) {
    return {
      type: "mercosur" as const,
      formatted: `${clean.slice(0, 2)} ${clean.slice(2, 5)} ${clean.slice(5)}`,
    };
  }

  return {
    type: "mercosur" as const,
    formatted: raw.trim().toUpperCase(),
  };
}

interface PlateBadgeProps extends Omit<
  VariantProps<typeof plateVariants>,
  "type"
> {
  digitos: string;
  className?: string;
}

export function PlateBadge({
  digitos,
  size = "md",
  className,
}: PlateBadgeProps) {
  const { type, formatted } = parsePlate(digitos);

  return (
    <div
      className={cn(plateVariants({ type, size }), className)}
      aria-label={`Patente ${formatted}`}
    >
      <div className={headerVariants({ type, size })}>
        {type === "mercosur" && size === "md" && <span>ARGENTINA</span>}
        {type === "mercosur" && size === "lg" && (
          <span>MERCOSUR ARGENTINA</span>
        )}
        {type === "nacional" && (size === "md" || size === "lg") && (
          <span>ARGENTINA</span>
        )}
        {type === "nacional" && size === "sm" && (
          <div className="h-px w-8 bg-sky-400"></div>
        )}
      </div>
      <span className={digitsVariants({ type, size })}>{formatted}</span>
    </div>
  );
}
