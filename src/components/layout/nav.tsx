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
    <nav className="fixed flex bottom-0 left-0 z-50 bg-foreground w-full justify-center gap-2 items-center h-16 text-muted-foreground">
      <NavButton href="/inicio">
        <House />
        Inicio
      </NavButton>

      <NavButton href="/clientes">
        <Contact />
        Clientes
      </NavButton>

      <NavButton href="/vehiculos">
        <CarFront />
        Vehículos
      </NavButton>

      <NavButton href="/ordenes">
        <Wrench />
        Órdenes
      </NavButton>

      <NavButton href="/reportes">
        <ChartNoAxesColumn />
        Reportes
      </NavButton>
    </nav>
  );
}

export { Nav };
