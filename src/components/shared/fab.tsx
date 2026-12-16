import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const FAB_CLASSES =
  "fixed md:bottom-4 bottom-24 right-4 z-50 rounded-full px-4 py-6 font-semibold bg-primary shadow-md shadow-primary/40 transition-transform hover:bg-primary-strong hover:shadow-primary-strong/40 hover:scale-105 active:scale-95";

interface FabProps {
  label: string;
  icon: ReactNode;
  onClick?: () => void; // abre un diálogo
  href?: string; // navega a otra ruta
}

export function Fab({ label, icon, onClick, href }: FabProps) {
  if (href) {
    return (
      <Button asChild className={FAB_CLASSES}>
        <Link href={href}>
          {icon}
          {label}
        </Link>
      </Button>
    );
  }
  return (
    <Button
      onClick={(e) => {
        e.currentTarget.blur();
        onClick?.();
      }}
      className={FAB_CLASSES}
    >
      {icon}
      {label}
    </Button>
  );
}
