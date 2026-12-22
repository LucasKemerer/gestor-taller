import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: { root: "size-8", text: "text-xs" },
  md: { root: "size-10", text: "text-sm" },
  lg: { root: "size-16", text: "text-xl" },
} as const;

interface InitialsAvatarProps {
  nombre: string;
  apellido?: string;
  size?: keyof typeof SIZES;
  className?: string;
}

function getIniciales(nombre: string, apellido?: string) {
  const n = nombre.trim();
  const a = apellido?.trim() ?? "";
  // Con apellido: inicial de cada uno ("Carlos Méndez" → "CM"). Sin apellido: 2 primeras letras
  const iniciales = a ? `${n[0] ?? ""}${a[0]}` : n.slice(0, 2);
  return iniciales.toUpperCase() || "?";
}

export function InitialsAvatar({
  nombre,
  apellido,
  size = "md",
  className,
}: InitialsAvatarProps) {
  const s = SIZES[size];
  return (
    <Avatar className={cn(s.root, className)}>
      <AvatarFallback className={cn("font-semibold", s.text)}>
        {getIniciales(nombre, apellido)}
      </AvatarFallback>
    </Avatar>
  );
}
