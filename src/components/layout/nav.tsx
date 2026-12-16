"use client";
import {
  House,
  Contact,
  CarFront,
  Wrench,
  ChartNoAxesColumn,
} from "lucide-react";
import { NavButton } from "@/components/layout/nav-button";
function Nav() {
  return (
    <nav
      aria-label="Navegación principal"
      className="group border-border/60 bg-background/85 text-muted-foreground fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-row items-center gap-1 rounded-full border p-1.5 shadow-lg backdrop-blur-lg transition-all duration-300 lg:top-1/2 lg:bottom-auto lg:left-4 lg:translate-x-0 lg:-translate-y-1/2 lg:flex-col lg:items-stretch lg:gap-1.5 lg:rounded-3xl lg:p-2"
    >
      <NavButton href="/inicio" icon={House} label="Inicio" />
      <NavButton href="/clientes" icon={Contact} label="Clientes" />
      <NavButton href="/vehiculos" icon={CarFront} label="Vehículos" />
      <NavButton href="/ordenes" icon={Wrench} label="Órdenes" />
      <NavButton href="/reportes" icon={ChartNoAxesColumn} label="Reportes" />
    </nav>
  );
}

export { Nav };
